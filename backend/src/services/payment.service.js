import crypto from 'node:crypto';
import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { INTERNAL_ROLES } from '../utils/constants.js';
import { roundCurrency } from '../utils/formatters.js';
import { recordAuditLog } from './audit.service.js';
import { createNotification } from './notification.service.js';

const getRazorpayKeys = () => ({
  keyId: process.env.RAZORPAY_KEY_ID || env.RAZORPAY_KEY_ID,
  keySecret: process.env.RAZORPAY_KEY_SECRET || env.RAZORPAY_KEY_SECRET,
});

export const isRazorpayConfigured = () => {
  const { keyId, keySecret } = getRazorpayKeys();
  return Boolean(keyId && keySecret);
};

export const createRazorpayOrder = async (orderId, user) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: true },
  });

  if (!order) {
    throw new ApiError(404, 'Order not found', { code: 'ORDER_NOT_FOUND' });
  }
  if (order.userId !== user.id && !INTERNAL_ROLES.includes(user.role)) {
    throw new ApiError(403, 'You do not have permission to pay for this order', {
      code: 'FORBIDDEN',
    });
  }
  if (order.paymentStatus === 'Paid') {
    throw new ApiError(409, 'Order is already paid', { code: 'ORDER_ALREADY_PAID' });
  }
  if (order.orderStatus === 'Cancelled') {
    throw new ApiError(400, 'Cannot initiate payment for a cancelled order', {
      code: 'ORDER_CANCELLED',
    });
  }

  const { keyId, keySecret } = getRazorpayKeys();
  if (!keyId || !keySecret) {
    throw new ApiError(
      503,
      'Razorpay credentials are not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.',
      { code: 'RAZORPAY_NOT_CONFIGURED' }
    );
  }

  const amountPaise = Math.round(Number(order.totalAmount) * 100);
  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: order.orderNumber,
      notes: { orderId: order.id },
    }),
  });

  const data = await response.json();
  if (!response.ok || !data?.id) {
    throw new ApiError(
      502,
      data?.error?.description || 'Failed to create Razorpay gateway order',
      { code: 'RAZORPAY_ORDER_FAILED' }
    );
  }

  const payment = await prisma.payment.create({
    data: {
      orderId: order.id,
      gateway: 'razorpay',
      gatewayOrderId: data.id,
      amount: order.totalAmount,
      currency: 'INR',
      status: 'Created',
      rawPayload: data,
    },
  });

  return {
    paymentId: payment.id,
    gatewayOrderId: data.id,
    amount: amountPaise,
    currency: 'INR',
    keyId,
    orderNumber: order.orderNumber,
  };
};

export const verifyRazorpayPayment = async (
  { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature },
  user
) => {
  const { keySecret } = getRazorpayKeys();
  if (!keySecret) {
    throw new ApiError(503, 'Razorpay secret is not configured', {
      code: 'RAZORPAY_NOT_CONFIGURED',
    });
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new ApiError(404, 'Order not found', { code: 'ORDER_NOT_FOUND' });
  }
  if (order.userId !== user.id && !INTERNAL_ROLES.includes(user.role)) {
    throw new ApiError(403, 'Forbidden payment verification', { code: 'FORBIDDEN' });
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(razorpaySignature || ''));
  const expectedBuf = Buffer.from(expectedSignature);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new ApiError(400, 'Invalid Razorpay payment signature', {
      code: 'INVALID_PAYMENT_SIGNATURE',
    });
  }

  // Prevent cross-order payment replay
  const existingPaymentId = await prisma.payment.findUnique({
    where: { gatewayPaymentId: razorpayPaymentId },
  });
  if (existingPaymentId && existingPaymentId.orderId !== order.id) {
    throw new ApiError(409, 'Payment ID has already been used for another order', {
      code: 'DUPLICATE_PAYMENT_ID',
    });
  }

  if (order.paymentStatus === 'Paid' && existingPaymentId?.status === 'Captured') {
    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentStatus: 'Paid',
      alreadyVerified: true,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.upsert({
      where: { gatewayOrderId: razorpayOrderId },
      update: {
        gatewayPaymentId: razorpayPaymentId,
        gatewaySignature: razorpaySignature,
        status: 'Captured',
        webhookVerified: true,
      },
      create: {
        orderId: order.id,
        gateway: 'razorpay',
        gatewayOrderId: razorpayOrderId,
        gatewayPaymentId: razorpayPaymentId,
        gatewaySignature: razorpaySignature,
        amount: order.totalAmount,
        currency: 'INR',
        status: 'Captured',
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'Paid',
        orderStatus: order.orderStatus === 'Pending' ? 'Confirmed' : order.orderStatus,
      },
    });

    await tx.orderTimeline.create({
      data: {
        orderId: order.id,
        statusLabel: 'Payment Verified & Order Confirmed',
        note: `Gateway Payment ID: ${razorpayPaymentId}`,
        completed: true,
      },
    });

    if (order.userId) {
      await createNotification(
        {
          userId: order.userId,
          title: `Payment Received for #${order.orderNumber}`,
          message: `₹${Number(order.totalAmount)} payment confirmed.`,
          type: 'order',
        },
        tx
      );
    }
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    paymentStatus: 'Paid',
    alreadyVerified: false,
  };
};

export const handleRazorpayWebhook = async (rawBody, signatureHeader) => {
  const { keySecret } = getRazorpayKeys();
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || keySecret;
  if (!webhookSecret) {
    throw new ApiError(503, 'Razorpay webhook secret is not configured', {
      code: 'RAZORPAY_NOT_CONFIGURED',
    });
  }

  const payloadString = typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody);
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(payloadString)
    .digest('hex');

  const sigBuf = Buffer.from(String(signatureHeader || ''));
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    throw new ApiError(400, 'Invalid webhook signature', {
      code: 'INVALID_WEBHOOK_SIGNATURE',
    });
  }

  const event = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
  const eventType = event?.event;
  const entity = event?.payload?.payment?.entity;

  if (!entity?.order_id) {
    return { processed: false, reason: 'NO_GATEWAY_ORDER_ID' };
  }

  const paymentRecord = await prisma.payment.findUnique({
    where: { gatewayOrderId: entity.order_id },
    include: { order: true },
  });

  if (!paymentRecord) {
    return { processed: false, reason: 'PAYMENT_NOT_FOUND' };
  }

  if (eventType === 'payment.captured') {
    if (paymentRecord.status === 'Captured') {
      return { processed: true, idempotentDuplicate: true };
    }

    const paidRupees = roundCurrency((Number(entity.amount) || 0) / 100);
    if (paidRupees < Number(paymentRecord.order.totalAmount)) {
      throw new ApiError(400, 'Captured amount does not match order total', {
        code: 'AMOUNT_MISMATCH',
      });
    }

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: paymentRecord.id },
        data: {
          gatewayPaymentId: entity.id || paymentRecord.gatewayPaymentId,
          status: 'Captured',
          webhookVerified: true,
          rawPayload: event,
        },
      }),
      prisma.order.update({
        where: { id: paymentRecord.orderId },
        data: {
          paymentStatus: 'Paid',
          orderStatus:
            paymentRecord.order.orderStatus === 'Pending'
              ? 'Confirmed'
              : paymentRecord.order.orderStatus,
        },
      }),
    ]);

    return { processed: true, event: 'payment.captured' };
  }

  if (eventType === 'payment.failed') {
    if (paymentRecord.status === 'Failed') {
      return { processed: true, idempotentDuplicate: true };
    }

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: paymentRecord.id },
        data: { status: 'Failed', webhookVerified: true, rawPayload: event },
      }),
      prisma.order.update({
        where: { id: paymentRecord.orderId },
        data: { paymentStatus: 'Failed' },
      }),
    ]);

    return { processed: true, event: 'payment.failed' };
  }

  return { processed: false, event: eventType };
};

export const getOrderPayments = async (orderId, user) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: { orderBy: { createdAt: 'desc' } }, refunds: true },
  });
  if (!order) {
    throw new ApiError(404, 'Order not found', { code: 'ORDER_NOT_FOUND' });
  }
  if (!INTERNAL_ROLES.includes(user.role) && order.userId !== user.id) {
    throw new ApiError(403, 'Forbidden', { code: 'FORBIDDEN' });
  }

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    paymentStatus: order.paymentStatus,
    payments: order.payments.map((p) => ({ ...p, amount: Number(p.amount) })),
    refunds: order.refunds.map((r) => ({ ...r, amount: Number(r.amount) })),
  };
};

const generateRefundReference = () =>
  `RFND-${Date.now().toString().slice(-6)}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

export const createOrderRefund = async (
  orderId,
  { amount, reason, channel, gatewayRefundId = null },
  actorUser
) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      payments: { where: { status: 'Captured' }, take: 1 },
      refunds: { where: { status: { not: 'Failed' } } },
    },
  });

  if (!order) {
    throw new ApiError(404, 'Order not found', { code: 'ORDER_NOT_FOUND' });
  }

  const captured = order.payments[0];
  if (!captured && order.paymentStatus !== 'Paid') {
    throw new ApiError(400, 'No captured payment eligible for refund on this order', {
      code: 'NO_CAPTURED_PAYMENT',
    });
  }

  const alreadyRefunded = order.refunds.reduce((sum, r) => sum + Number(r.amount), 0);
  const maxRefundable = roundCurrency(Number(order.totalAmount) - alreadyRefunded);
  const refundAmount = amount !== undefined ? roundCurrency(amount) : maxRefundable;

  if (refundAmount <= 0 || refundAmount > maxRefundable) {
    throw new ApiError(
      400,
      `Refund amount ₹${refundAmount} exceeds remaining refundable balance ₹${maxRefundable}`,
      { code: 'INVALID_REFUND_AMOUNT' }
    );
  }

  const isExternalGateway =
    captured && ['razorpay', 'stripe', 'upi_direct'].includes(captured.gateway);
  const isConfirmed = !isExternalGateway || Boolean(gatewayRefundId);

  const refund = await prisma.$transaction(async (tx) => {
    const created = await tx.refund.create({
      data: {
        orderId: order.id,
        paymentId: captured?.id || null,
        refundReference: generateRefundReference(),
        gatewayRefundId: gatewayRefundId || null,
        amount: refundAmount,
        channel: channel || order.paymentMethod || 'Source Payment',
        reason: reason || 'Admin initiated refund',
        status: isConfirmed ? 'Processed' : 'Initiated',
        processedAt: isConfirmed ? new Date() : null,
      },
    });

    if (alreadyRefunded + refundAmount >= Number(order.totalAmount)) {
      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: isConfirmed ? 'Refund_Processed' : 'Refunded' },
      });
    }

    await recordAuditLog(
      {
        actorUserId: actorUser.id,
        action: isConfirmed ? 'REFUND_PROCESSED' : 'REFUND_INITIATED',
        entityType: 'Refund',
        entityId: created.id,
        summary: `${isConfirmed ? 'Processed' : 'Initiated'} ₹${refundAmount} refund for order #${order.orderNumber}`,
      },
      tx
    );

    return created;
  });

  return { ...refund, amount: Number(refund.amount) };
};
