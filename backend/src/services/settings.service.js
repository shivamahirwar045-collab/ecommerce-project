import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';
import { recordAuditLog } from './audit.service.js';

const getOrCreateStoreSettings = async () => {
  let row = await prisma.storeSettings.findFirst();
  if (!row) {
    row = await prisma.storeSettings.create({
      data: {
        storeName: 'La Primorà',
        storeTagline: 'Style That Speaks Louder',
        storeUrl: 'https://laprimora.com',
        supportEmail: 'concierge@laprimora.com',
        supportPhone: '+91 98765 43210',
        supportHours: 'Mon - Sat: 10:00 AM - 8:00 PM IST',
        address: 'Kala Ghoda Atelier, Fort, Mumbai 400001',
        currency: 'INR',
        timezone: 'Asia/Kolkata',
        returnWindow: '7 Days Instant Exchange',
        freeShippingThreshold: 999.0,
        storeStatus: 'Online',
      },
    });
  }
  return row;
};

const getOrCreatePaymentSettings = async () => {
  let row = await prisma.paymentSettings.findFirst();
  if (!row) {
    row = await prisma.paymentSettings.create({
      data: {
        upiEnabled: true,
        upiVpa: 'laprimora@okhdfcbank',
        razorpayEnabled: true,
        razorpayTestMode: true,
        stripeEnabled: false,
        codEnabled: true,
        codExtraFee: 0,
        codMinOrder: 0,
        codMaxOrder: 10000,
      },
    });
  }
  return row;
};

const getOrCreateShippingSettings = async () => {
  let row = await prisma.shippingSettings.findFirst();
  if (!row) {
    row = await prisma.shippingSettings.create({
      data: {
        freeShippingThreshold: 999.0,
        standardRate: 50.0,
        expressRate: 120.0,
        estimatedDays: '2 - 4 Business Days',
      },
    });
  }
  return row;
};

export const getPublicSettings = async () => {
  const [store, payment, shipping] = await Promise.all([
    getOrCreateStoreSettings(),
    getOrCreatePaymentSettings(),
    getOrCreateShippingSettings(),
  ]);

  return {
    storeName: store.storeName,
    storeTagline: store.storeTagline,
    storeUrl: store.storeUrl,
    logoUrl: store.logoUrl,
    supportEmail: store.supportEmail,
    supportPhone: store.supportPhone,
    supportHours: store.supportHours,
    address: store.address,
    currency: store.currency,
    timezone: store.timezone,
    returnWindow: store.returnWindow,
    freeShippingThreshold: Number(shipping.freeShippingThreshold),
    standardShippingRate: Number(shipping.standardRate),
    expressShippingRate: Number(shipping.expressRate),
    estimatedDeliveryDays: shipping.estimatedDays,
    storeStatus: store.storeStatus,
    socials: store.socials || {},
    paymentMethods: {
      upiEnabled: payment.upiEnabled,
      razorpayEnabled: payment.razorpayEnabled,
      razorpayKeyId: payment.razorpayKeyId || null,
      codEnabled: payment.codEnabled,
      codMaxOrder: Number(payment.codMaxOrder),
      codMinOrder: Number(payment.codMinOrder),
      codExtraFee: Number(payment.codExtraFee),
    },
  };
};

export const getStoreSettings = async () => {
  const s = await getOrCreateStoreSettings();
  return {
    ...s,
    freeShippingThreshold: Number(s.freeShippingThreshold),
  };
};

export const updateStoreSettings = async (input, actorUser) => {
  const existing = await getOrCreateStoreSettings();

  if (input.logoUrl && String(input.logoUrl).startsWith('data:')) {
    throw new ApiError(
      422,
      'Store logo must be an uploaded URL or /uploads path (not Base64)',
      { code: 'INVALID_LOGO_URL' }
    );
  }

  const updated = await prisma.storeSettings.update({
    where: { id: existing.id },
    data: {
      ...(input.storeName !== undefined ? { storeName: input.storeName } : {}),
      ...(input.storeTagline !== undefined ? { storeTagline: input.storeTagline } : {}),
      ...(input.storeUrl !== undefined ? { storeUrl: input.storeUrl } : {}),
      ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl } : {}),
      ...(input.supportEmail !== undefined ? { supportEmail: input.supportEmail } : {}),
      ...(input.supportPhone !== undefined ? { supportPhone: input.supportPhone } : {}),
      ...(input.supportHours !== undefined ? { supportHours: input.supportHours } : {}),
      ...(input.address !== undefined ? { address: input.address } : {}),
      ...(input.currency !== undefined ? { currency: input.currency } : {}),
      ...(input.timezone !== undefined ? { timezone: input.timezone } : {}),
      ...(input.gstin !== undefined ? { gstin: input.gstin } : {}),
      ...(input.pan !== undefined ? { pan: input.pan } : {}),
      ...(input.returnWindow !== undefined ? { returnWindow: input.returnWindow } : {}),
      ...(input.freeShippingThreshold !== undefined
        ? { freeShippingThreshold: Number(input.freeShippingThreshold) }
        : {}),
      ...(input.storeStatus !== undefined ? { storeStatus: input.storeStatus } : {}),
      ...(input.maintenanceMode !== undefined
        ? { storeStatus: input.maintenanceMode ? 'Maintenance' : 'Online' }
        : {}),
      ...(input.socials !== undefined ? { socials: input.socials } : {}),
    },
  });

  await recordAuditLog({
    actorUserId: actorUser.id,
    action: 'STORE_SETTINGS_UPDATED',
    entityType: 'StoreSettings',
    entityId: updated.id,
    summary: `Updated store settings for "${updated.storeName}"`,
  });

  return {
    ...updated,
    freeShippingThreshold: Number(updated.freeShippingThreshold),
  };
};

const formatPaymentSettings = (p) => {
  const secretConfigured = Boolean(process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_ID);
  return {
    id: p.id,
    upiEnabled: p.upiEnabled,
    upiVpa: p.upiVpa || '',
    razorpayEnabled: p.razorpayEnabled,
    razorpayKeyId: p.razorpayKeyId || '',
    razorpayTestMode: p.razorpayTestMode,
    stripeEnabled: p.stripeEnabled,
    stripePublishableKey: p.stripePublishableKey || '',
    codEnabled: p.codEnabled,
    codExtraFee: Number(p.codExtraFee),
    codMinOrder: Number(p.codMinOrder),
    codMaxOrder: Number(p.codMaxOrder),
    updatedAt: p.updatedAt,
    razorpay: {
      enabled: p.razorpayEnabled,
      mode: p.razorpayTestMode ? 'test' : 'live',
      keyId: p.razorpayKeyId || '',
      secretConfigured,
    },
    stripe: {
      enabled: p.stripeEnabled,
      mode: 'test',
      publicKey: p.stripePublishableKey || '',
    },
    cod: {
      enabled: p.codEnabled,
      minOrderAmount: Number(p.codMinOrder),
      maxOrderAmount: Number(p.codMaxOrder),
      extraFee: Number(p.codExtraFee),
    },
    upiDirect: {
      enabled: p.upiEnabled,
      vpa: p.upiVpa || '',
    },
  };
};

export const getPaymentSettings = async () => {
  const p = await getOrCreatePaymentSettings();
  return formatPaymentSettings(p);
};

export const updatePaymentSettings = async (input, actorUser) => {
  const existing = await getOrCreatePaymentSettings();

  const resolvedUpiEnabled = input.upiDirect?.enabled ?? input.upiEnabled;
  const resolvedUpiVpa = input.upiDirect?.vpa ?? input.upiVpa;
  const resolvedRzEnabled = input.razorpay?.enabled ?? input.razorpayEnabled;
  const resolvedRzKeyId = input.razorpay?.keyId ?? input.razorpayKeyId;
  const resolvedRzTestMode =
    input.razorpay?.mode !== undefined
      ? input.razorpay.mode === 'test'
      : input.razorpayTestMode;
  const resolvedStripeEnabled = input.stripe?.enabled ?? input.stripeEnabled;
  const resolvedStripeKey = input.stripe?.publicKey ?? input.stripePublishableKey;
  const resolvedCodEnabled = input.cod?.enabled ?? input.codEnabled;
  const resolvedCodExtraFee = input.cod?.extraFee ?? input.codExtraFee;
  const resolvedCodMinOrder = input.cod?.minOrderAmount ?? input.codMinOrder;
  const resolvedCodMaxOrder =
    input.cod?.maxOrderAmount ?? input.codMaxOrder ?? input.codMaxAmount;

  const updated = await prisma.paymentSettings.update({
    where: { id: existing.id },
    data: {
      ...(resolvedUpiEnabled !== undefined ? { upiEnabled: Boolean(resolvedUpiEnabled) } : {}),
      ...(resolvedUpiVpa !== undefined ? { upiVpa: resolvedUpiVpa } : {}),
      ...(resolvedRzEnabled !== undefined ? { razorpayEnabled: Boolean(resolvedRzEnabled) } : {}),
      ...(resolvedRzKeyId !== undefined ? { razorpayKeyId: resolvedRzKeyId } : {}),
      ...(resolvedRzTestMode !== undefined ? { razorpayTestMode: Boolean(resolvedRzTestMode) } : {}),
      ...(resolvedStripeEnabled !== undefined ? { stripeEnabled: Boolean(resolvedStripeEnabled) } : {}),
      ...(resolvedStripeKey !== undefined ? { stripePublishableKey: resolvedStripeKey } : {}),
      ...(resolvedCodEnabled !== undefined ? { codEnabled: Boolean(resolvedCodEnabled) } : {}),
      ...(resolvedCodExtraFee !== undefined ? { codExtraFee: Number(resolvedCodExtraFee) } : {}),
      ...(resolvedCodMinOrder !== undefined ? { codMinOrder: Number(resolvedCodMinOrder) } : {}),
      ...(resolvedCodMaxOrder !== undefined ? { codMaxOrder: Number(resolvedCodMaxOrder) } : {}),
    },
  });

  await recordAuditLog({
    actorUserId: actorUser.id,
    action: 'PAYMENT_SETTINGS_UPDATED',
    entityType: 'PaymentSettings',
    entityId: updated.id,
    summary: 'Updated payment gateway configuration',
  });

  return formatPaymentSettings(updated);
};

export const getShippingSettings = async () => {
  const [settings, couriers] = await Promise.all([
    getOrCreateShippingSettings(),
    prisma.courier.findMany({ orderBy: { name: 'asc' } }),
  ]);

  const partners = couriers.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    serviceType: c.serviceType,
    trackingBaseUrl: c.trackingBaseUrl,
    trackingPrefix: `${c.code}-`,
    active: c.isActive,
    isActive: c.isActive,
  }));

  return {
    ...settings,
    freeShippingThreshold: Number(settings.freeShippingThreshold),
    standardRate: Number(settings.standardRate),
    defaultShippingCharge: Number(settings.standardRate),
    expressRate: Number(settings.expressRate),
    expressShippingCharge: Number(settings.expressRate),
    estimatedDays: settings.estimatedDays,
    estimatedDeliveryDays: settings.estimatedDays,
    couriers,
    partners,
  };
};

export const updateShippingSettings = async (input, actorUser) => {
  const existing = await getOrCreateShippingSettings();
  const nextStandardRate =
    input.standardRate ?? input.defaultShippingCharge ?? input.flatShippingFee;
  const nextExpressRate = input.expressRate ?? input.expressShippingCharge;
  const rawEstimated = input.estimatedDays ?? input.estimatedDeliveryDays;
  const nextEstimatedDays =
    rawEstimated !== undefined
      ? typeof rawEstimated === 'number'
        ? `${rawEstimated} Business Days`
        : String(rawEstimated).trim()
      : undefined;

  const updated = await prisma.shippingSettings.update({
    where: { id: existing.id },
    data: {
      ...(input.freeShippingThreshold !== undefined
        ? { freeShippingThreshold: Number(input.freeShippingThreshold) }
        : {}),
      ...(nextStandardRate !== undefined ? { standardRate: Number(nextStandardRate) } : {}),
      ...(nextExpressRate !== undefined ? { expressRate: Number(nextExpressRate) } : {}),
      ...(nextEstimatedDays !== undefined ? { estimatedDays: nextEstimatedDays } : {}),
      ...(input.serviceablePincodes !== undefined
        ? { serviceablePincodes: input.serviceablePincodes }
        : {}),
    },
  });

  const courierList = input.couriers || input.partners;
  if (Array.isArray(courierList)) {
    for (const c of courierList) {
      const activeFlag = c.isActive !== undefined ? Boolean(c.isActive) : c.active;
      if (c.id) {
        const matched = await prisma.courier.findFirst({
          where: { OR: [{ id: c.id }, { code: String(c.id).toUpperCase() }] },
        });
        if (matched && activeFlag !== undefined) {
          await prisma.courier.update({
            where: { id: matched.id },
            data: { isActive: Boolean(activeFlag) },
          });
        } else if (!matched && c.name) {
          const code = String(c.code || c.id).trim().toUpperCase().slice(0, 40);
          await prisma.courier.upsert({
            where: { code },
            update: { isActive: activeFlag !== undefined ? Boolean(activeFlag) : true },
            create: {
              name: c.name.trim(),
              code,
              serviceType: c.serviceType || 'Standard & Express',
              isActive: activeFlag !== undefined ? Boolean(activeFlag) : true,
            },
          });
        }
      }
    }
  }

  await recordAuditLog({
    actorUserId: actorUser.id,
    action: 'SHIPPING_SETTINGS_UPDATED',
    entityType: 'ShippingSettings',
    entityId: updated.id,
    summary: 'Updated shipping and courier settings',
  });

  return getShippingSettings();
};

export const upsertCourier = async (input) => {
  const code = input.code.trim().toUpperCase();
  return prisma.courier.upsert({
    where: { code },
    update: {
      name: input.name.trim(),
      serviceType: input.serviceType || 'Standard & Express',
      trackingBaseUrl: input.trackingBaseUrl || null,
      isActive: input.isActive !== undefined ? Boolean(input.isActive) : true,
    },
    create: {
      name: input.name.trim(),
      code,
      serviceType: input.serviceType || 'Standard & Express',
      trackingBaseUrl: input.trackingBaseUrl || null,
      isActive: input.isActive !== undefined ? Boolean(input.isActive) : true,
    },
  });
};
