import crypto from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../../src/app.js';
import { prisma } from '../../src/config/database.js';
import { env } from '../../src/config/env.js';
import { ensureDefaultPermissions } from '../../src/services/rbac.service.js';
import { hashPassword } from '../../src/utils/password.js';

const cleanupCommerceDatabase = async () => {
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.supportMessage.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.reportExport.deleteMany();
  await prisma.review.deleteMany();
  await prisma.affiliatePayout.deleteMany();
  await prisma.affiliate.deleteMany();
  await prisma.flashSaleItem.deleteMany();
  await prisma.flashSale.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.couponRedemption.deleteMany();
  await prisma.returnRequest.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.orderTimeline.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.inventoryMovement.deleteMany();
  await prisma.collectionProduct.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.savedPaymentMethod.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.address.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.courier.deleteMany();
  await prisma.shippingSettings.deleteMany();
  await prisma.paymentSettings.deleteMany();
  await prisma.storeSettings.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
};

const VALID_1X1_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

describe('Phase 8: Complete E-Commerce APIs & End-to-End Integrity', () => {
  let adminToken;
  let managerToken;
  let staffToken;
  let customer1Token;
  let customer2Token;
  let customer1Id;
  let categoryId;
  let brandId;
  let collectionId;
  let productId;
  let variantId;
  let secondProductId;
  let addressId;
  let affiliateId;
  let createdOrderId;
  let codOrderId;
  let returnId;
  let reportId;
  let ticketId;

  beforeAll(async () => {
    expect(env.DATABASE_URL).toContain('e_commerce_test');
    await cleanupCommerceDatabase();
    await ensureDefaultPermissions();

    const adminHash = await hashPassword('AdminPass123');
    const staffHash = await hashPassword('StaffPass123');
    await prisma.user.createMany({
      data: [
        {
          name: 'Atelier Admin',
          email: 'admin@laprimora.com',
          passwordHash: adminHash,
          role: 'Admin',
          department: 'Executive',
          status: 'Active',
        },
        {
          name: 'Boutique Manager',
          email: 'manager@laprimora.com',
          passwordHash: staffHash,
          role: 'Manager',
          department: 'Operations',
          status: 'Active',
        },
        {
          name: 'Catalog Staff',
          email: 'staff@laprimora.com',
          passwordHash: staffHash,
          role: 'Staff',
          department: 'Catalog',
          status: 'Active',
        },
      ],
    });

    const [aLogin, mLogin, sLogin] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'admin@laprimora.com', password: 'AdminPass123' }),
      request(app).post('/api/auth/login').send({ email: 'manager@laprimora.com', password: 'StaffPass123' }),
      request(app).post('/api/auth/login').send({ email: 'staff@laprimora.com', password: 'StaffPass123' }),
    ]);
    adminToken = aLogin.body.data.accessToken;
    managerToken = mLogin.body.data.accessToken;
    staffToken = sLogin.body.data.accessToken;

    const c1Reg = await request(app).post('/api/auth/register').send({
      name: 'Meera Nair',
      email: 'meera.nair@example.com',
      password: 'Password123',
      phone: '+91 98200 10001',
      city: 'Mumbai',
    });
    expect(c1Reg.status).toBe(201);
    customer1Token = c1Reg.body.data.accessToken;
    customer1Id = c1Reg.body.data.user.id;

    const c2Reg = await request(app).post('/api/auth/register').send({
      name: 'Kabir Shah',
      email: 'kabir.shah@example.com',
      password: 'Password123',
      phone: '+91 98200 10002',
      city: 'Delhi',
    });
    expect(c2Reg.status).toBe(201);
    customer2Token = c2Reg.body.data.accessToken;
  });

  afterAll(async () => {
    await cleanupCommerceDatabase();
    await prisma.$disconnect();
  });

  describe('Module A & B: Catalog Taxonomy, Products, Filters & Soft Delete', () => {
    it('creates Category, Brand, Collection and Products with variants & images', async () => {
      const catRes = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: "Women's Ethnic", description: 'Handcrafted ethnic ensembles' });
      expect(catRes.status).toBe(201);
      categoryId = catRes.body.data.category.id;

      const brandRes = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Kaira Ethnic' });
      expect(brandRes.status).toBe(201);
      brandId = brandRes.body.data.brand.id;

      const colRes = await request(app)
        .post('/api/collections')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Royal Silk Edit', badge: 'Festive', description: 'Limited festive edit' });
      expect(colRes.status).toBe(201);
      collectionId = colRes.body.data.collection.id;

      const staffDenied = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${staffToken}`)
        .send({ name: 'Blocked', sku: 'NO-STAFF-01', price: 500, stock: 1 });
      expect(staffDenied.status).toBe(403);

      const prodRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          name: 'Banarasi Zari Silk Saree',
          description: 'Pure woven Banarasi silk saree with zari border.',
          sku: 'LP-SAREE-001',
          price: 3000,
          compareAtPrice: 4500,
          costPrice: 1200,
          categoryId,
          brandId,
          collectionIds: [collectionId],
          targetGender: 'women',
          fabric: 'Silk',
          fit: 'Regular Fit',
          status: 'Published',
          featured: true,
          onSale: true,
          stock: 10,
          images: ['https://example.com/saree-1.jpg'],
          variants: [
            { sku: 'LP-SAREE-001-M', size: 'M', color: 'Crimson', stock: 10 },
          ],
        });
      expect(prodRes.status).toBe(201);
      productId = prodRes.body.data.product.id;
      variantId = prodRes.body.data.product.variants[0].id;

      const prod2Res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Temporary Archive Piece',
          sku: 'LP-TEMP-999',
          price: 1500,
          categoryId,
          brandId,
          status: 'Published',
          stock: 5,
        });
      expect(prod2Res.status).toBe(201);
      secondProductId = prod2Res.body.data.product.id;
    });

    it('filters catalog and hides soft-deleted products from public listing', async () => {
      const filterRes = await request(app)
        .get('/api/products')
        .query({ search: 'Banarasi', size: 'M', color: 'Crimson', minPrice: 1000, maxPrice: 5000 });
      expect(filterRes.status).toBe(200);
      expect(filterRes.body.data.products.length).toBe(1);
      expect(filterRes.body.data.products[0].id).toBe(productId);

      const delRes = await request(app)
        .delete(`/api/products/${secondProductId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);

      const getDeleted = await request(app).get(`/api/products/${secondProductId}`);
      expect(getDeleted.status).toBe(404);
    });
  });

  describe('Module C: Inventory Adjustments & Negative Stock Protection', () => {
    it('logs restock movement and prevents negative stock', async () => {
      const restockRes = await request(app)
        .post(`/api/products/${productId}/inventory/adjust`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ variantId, quantityDelta: 5, movementType: 'Restock', note: 'Atelier batch arrival' });
      expect(restockRes.status).toBe(200);

      const overdrawRes = await request(app)
        .post('/api/inventory/adjust')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ productId, variantId, quantityDelta: -999, note: 'Should fail' });
      expect(overdrawRes.status).toBe(409);

      const movesRes = await request(app)
        .get('/api/inventory/movements')
        .set('Authorization', `Bearer ${managerToken}`);
      expect(movesRes.status).toBe(200);
      expect(movesRes.body.data.movements.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Module D, E & F: Cart, Guest Merge, Wishlist, Coupons, Addresses & Payments', () => {
    let guestSessionId;

    it('creates guest cart, validates stock cap, merges on login, applies coupon, and toggles wishlist', async () => {
      const overStockRes = await request(app)
        .post('/api/cart/items')
        .send({ productId, variantId, size: 'M', color: 'Crimson', quantity: 50 });
      expect(overStockRes.status).toBe(409);

      const guestAddRes = await request(app)
        .post('/api/cart/items')
        .send({ productId, variantId, size: 'M', color: 'Crimson', quantity: 2 });
      expect(guestAddRes.status).toBe(200);
      guestSessionId = guestAddRes.body.data.guestSessionId;
      expect(guestSessionId).toBeTruthy();

      const mergeRes = await request(app)
        .post('/api/cart/merge')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({ guestSessionId });
      expect(mergeRes.status).toBe(200);
      expect(mergeRes.body.data.cart.itemCount).toBe(2);

      // Create coupon FESTIVE20 as Admin
      const couponRes = await request(app)
        .post('/api/coupons')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          code: 'FESTIVE20',
          discountType: 'percentage',
          discountValue: 20,
          minOrderAmount: 1000,
          usageLimit: 10,
          isActive: true,
        });
      expect(couponRes.status).toBe(201);

      const applyCouponRes = await request(app)
        .post('/api/cart/coupon')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({ code: 'FESTIVE20' });
      expect(applyCouponRes.status).toBe(200);
      expect(applyCouponRes.body.data.cart.discountAmount).toBe(1200); // 20% of 6000
      expect(applyCouponRes.body.data.cart.taxAmount).toBe(300); // 5% of 6000
      expect(applyCouponRes.body.data.cart.finalTotal).toBe(5100); // matches order totalAmount

      // Wishlist toggle
      const wishAdd = await request(app)
        .post('/api/wishlist/items')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({ productId });
      expect(wishAdd.status).toBe(201);
      expect(wishAdd.body.data.wishlist.productIds).toContain(productId);

      const wishRm = await request(app)
        .delete(`/api/wishlist/items/${productId}`)
        .set('Authorization', `Bearer ${customer1Token}`);
      expect(wishRm.status).toBe(200);
      expect(wishRm.body.data.wishlist.productIds).not.toContain(productId);
    });

    it('manages customer addresses and masked payment methods', async () => {
      const addrRes = await request(app)
        .post('/api/users/addresses')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({
          type: 'Home',
          recipientName: 'Meera Nair',
          phone: '+91 98200 10001',
          house: '12B Atelier Enclave',
          street: 'Juhu Tara Road',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400049',
          country: 'India',
          isDefault: true,
        });
      expect(addrRes.status).toBe(201);
      addressId = addrRes.body.data.address.id;

      const payRes = await request(app)
        .post('/api/users/payment-methods')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({
          type: 'Card',
          providerOrBank: 'HDFC Bank',
          cardLast4: '4892',
          cardNetwork: 'Visa',
          cardExpiry: '08/28',
          isDefault: true,
        });
      expect(payRes.status).toBe(201);
      expect(payRes.body.data.method.cardLast4).toBe('4892');

      const walletRes = await request(app)
        .get('/api/users/wallet')
        .set('Authorization', `Bearer ${customer1Token}`);
      expect(walletRes.status).toBe(200);
      expect(typeof walletRes.body.data.wallet.balance).toBe('number');
    });
  });

  describe('Module G, H & I: Affiliates, Orders, Idempotency, Cancellation, Refunds & Returns', () => {
    it('places idempotent order, applies coupon + affiliate attribution, and decrements stock', async () => {
      const affRes = await request(app)
        .post('/api/affiliates')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Anaya Styling', partnerCode: 'ANAYA10', commissionRate: 10 });
      expect(affRes.status).toBe(201);
      affiliateId = affRes.body.data.affiliate.id;

      const idemKey = `order-key-${Date.now()}`;
      const orderPayload = {
        addressId,
        paymentMethod: 'Cash on Delivery',
        couponCode: 'FESTIVE20',
        affiliateCode: 'ANAYA10',
        idempotencyKey: idemKey,
      };

      const orderRes1 = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send(orderPayload);
      expect(orderRes1.status).toBe(201);
      createdOrderId = orderRes1.body.data.order.id;
      expect(orderRes1.body.data.order.subtotal).toBe(6000);
      expect(orderRes1.body.data.order.discountAmount).toBe(1200);
      expect(orderRes1.body.data.order.taxAmount).toBe(300);
      expect(orderRes1.body.data.order.totalAmount).toBe(5100);

      // Repeat with same Idempotency-Key returns same order without double stock deduction
      const orderRes2 = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send(orderPayload);
      expect([200, 201]).toContain(orderRes2.status);
      expect(orderRes2.body.data.order.id).toBe(createdOrderId);

      // Verify stock went from 15 -> 13 (not 11!)
      const prodCheck = await request(app).get(`/api/products/${productId}`);
      expect(prodCheck.body.data.product.variants[0].stock).toBe(13);

      // Customer2 cannot inspect Customer1's order (403)
      const crossRead = await request(app)
        .get(`/api/orders/${createdOrderId}`)
        .set('Authorization', `Bearer ${customer2Token}`);
      expect(crossRead.status).toBe(403);

      // Invoice download succeeds for owner
      const invRes = await request(app)
        .get(`/api/orders/${createdOrderId}/invoice`)
        .set('Authorization', `Bearer ${customer1Token}`);
      expect(invRes.status).toBe(200);
    });

    it('cancels via status update + coupon/affiliate reversals and rejects direct Returned shortcut', async () => {
      const cancelOrderCreate = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customer2Token}`)
        .send({
          shippingAddress: {
            fullName: 'Aarav Sen',
            phone: '+91 98200 10002',
            street: '14 Bandra West',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400050',
            country: 'India',
          },
          items: [{ productId, variantId, size: 'M', color: 'Crimson', quantity: 1 }],
          paymentMethod: 'Cash on Delivery',
          couponCode: 'FESTIVE20',
          affiliateCode: 'ANAYA10',
        });
      expect(cancelOrderCreate.status).toBe(201);
      codOrderId = cancelOrderCreate.body.data.order.id;

      const couponBefore = await prisma.coupon.findUnique({ where: { code: 'FESTIVE20' } });
      const affBefore = await prisma.affiliate.findUnique({ where: { id: affiliateId } });
      expect(couponBefore.usedCount).toBe(2);
      expect(affBefore.ordersCount).toBe(2);

      // Direct Returned status update via PATCH /status must be blocked
      const directReturn = await request(app)
        .patch(`/api/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ status: 'Returned' });
      expect(directReturn.status).toBe(400);

      // Cancelling via PATCH /status delegates to cancelOrder & restores stock + reverses coupon/affiliate
      const cancelRes = await request(app)
        .patch(`/api/orders/${codOrderId}/status`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ status: 'Cancelled', note: 'Ordered wrong color' });
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.order.orderStatus).toBe('Cancelled');

      // Stock restored back to 13
      const prodCheck = await request(app).get(`/api/products/${productId}`);
      expect(prodCheck.body.data.product.variants[0].stock).toBe(13);

      // Coupon usedCount & Affiliate attribution reversed back to 1 order
      const couponAfter = await prisma.coupon.findUnique({ where: { code: 'FESTIVE20' } });
      const affAfter = await prisma.affiliate.findUnique({ where: { id: affiliateId } });
      expect(couponAfter.usedCount).toBe(1);
      expect(affAfter.ordersCount).toBe(1);
      expect(Number(affAfter.payoutBalance)).toBe(510);

      // Duplicate cancellation is blocked cleanly
      const dupCancel = await request(app)
        .post(`/api/orders/${codOrderId}/cancel`)
        .set('Authorization', `Bearer ${customer2Token}`)
        .send({ reason: 'Retry cancel' });
      expect(dupCancel.status).toBe(400);
    });

    it('verifies Razorpay HMAC signature with isolated mock secret and prevents replay', async () => {
      const prevKeyId = process.env.RAZORPAY_KEY_ID;
      const prevKeySecret = process.env.RAZORPAY_KEY_SECRET;
      process.env.RAZORPAY_KEY_ID = 'rzp_test_mock_id';
      process.env.RAZORPAY_KEY_SECRET = 'rzp_test_mock_secret_12345';

      try {
        const onlineOrdRes = await request(app)
          .post('/api/orders')
          .set('Authorization', `Bearer ${customer1Token}`)
          .send({
            addressId,
            items: [{ productId, variantId, size: 'M', color: 'Crimson', quantity: 1 }],
            paymentMethod: 'UPI (Instant)',
          });
        expect(onlineOrdRes.status).toBe(201);
        const onlineOrder = onlineOrdRes.body.data.order;
        expect(onlineOrder.orderStatus).toBe('Pending');
        expect(onlineOrder.paymentStatus).toBe('Pending');

        const badVerify = await request(app)
          .post('/api/payments/razorpay/verify')
          .set('Authorization', `Bearer ${customer1Token}`)
          .send({
            orderId: onlineOrder.id,
            razorpayOrderId: 'order_mock_123',
            razorpayPaymentId: 'pay_mock_123',
            razorpaySignature: 'invalid_sig',
          });
        expect(badVerify.status).toBe(400);

        const validSig = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
          .update('order_mock_123|pay_mock_123')
          .digest('hex');

        const goodVerify = await request(app)
          .post('/api/payments/razorpay/verify')
          .set('Authorization', `Bearer ${customer1Token}`)
          .send({
            orderId: onlineOrder.id,
            razorpayOrderId: 'order_mock_123',
            razorpayPaymentId: 'pay_mock_123',
            razorpaySignature: validSig,
          });
        expect(goodVerify.status).toBe(200);
        expect(goodVerify.body.data.paymentStatus).toBe('Paid');

        // Reusing same paymentId on another order fails 409
        const replayVerify = await request(app)
          .post('/api/payments/razorpay/verify')
          .set('Authorization', `Bearer ${customer1Token}`)
          .send({
            orderId: createdOrderId,
            razorpayOrderId: 'order_mock_123',
            razorpayPaymentId: 'pay_mock_123',
            razorpaySignature: validSig,
          });
        expect(replayVerify.status).toBe(409);

        // Cancel verified paid online order -> restores stock & initiates refund with unique ref
        const cancelOnline = await request(app)
          .post(`/api/orders/${onlineOrder.id}/cancel`)
          .set('Authorization', `Bearer ${customer1Token}`)
          .send({ reason: 'Changed mind after online pay' });
        expect(cancelOnline.status).toBe(200);
        expect(cancelOnline.body.data.order.paymentStatus).toBe('Refunded');
        expect(cancelOnline.body.data.order.refunds.length).toBe(1);
        expect(cancelOnline.body.data.order.refunds[0].status).toBe('Initiated');

        const payDetail = await request(app)
          .get(`/api/payments/${createdOrderId}`)
          .set('Authorization', `Bearer ${customer1Token}`);
        expect(payDetail.status).toBe(200);
      } finally {
        if (prevKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
        else process.env.RAZORPAY_KEY_ID = prevKeyId;
        if (prevKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
        else process.env.RAZORPAY_KEY_SECRET = prevKeySecret;
      }
    });

    it('delivers order, enforces cumulative partial return caps, restocks & records refund', async () => {
      const shipRes = await request(app)
        .patch(`/api/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ status: 'Shipped', trackingNumber: 'BLU-99001', courierPartner: 'BlueDart Air' });
      expect(shipRes.status).toBe(200);

      const deliverRes = await request(app)
        .patch(`/api/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ status: 'Delivered', paymentStatus: 'Paid' });
      expect(deliverRes.status).toBe(200);

      // Simultaneous return attempts should not both reserve overlapping active return
      const [r1, r2] = await Promise.all([
        request(app)
          .post('/api/returns')
          .set('Authorization', `Bearer ${customer1Token}`)
          .send({
            orderId: createdOrderId,
            requestType: 'Return',
            quantity: 1,
            reason: 'Saree blouse piece mismatch',
          }),
        request(app)
          .post('/api/returns')
          .set('Authorization', `Bearer ${customer1Token}`)
          .send({
            orderId: createdOrderId,
            requestType: 'Return',
            quantity: 1,
            reason: 'Concurrent duplicate request',
          }),
      ]);
      const statuses = [r1.status, r2.status].sort();
      expect(statuses).toEqual([201, 409]);
      returnId = (r1.status === 201 ? r1 : r2).body.data.returnRequest.id;

      const completeRet1 = await request(app)
        .patch(`/api/returns/${returnId}/status`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ status: 'Completed', initiateRefund: true });
      expect(completeRet1.status).toBe(200);

      // Only 1 unit restocked: 13 -> 14
      const prodCheck1 = await request(app).get(`/api/products/${productId}`);
      expect(prodCheck1.body.data.product.variants[0].stock).toBe(14);

      // Trying to return 2 more when only 1 of 2 remains must fail 422
      const overReturn = await request(app)
        .post('/api/returns')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({
          orderId: createdOrderId,
          requestType: 'Return',
          quantity: 2,
          reason: 'Exceeds remaining quantity',
        });
      expect(overReturn.status).toBe(422);

      // Returning remaining 1 unit succeeds and restores 14 -> 15
      const ret2 = await request(app)
        .post('/api/returns')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({
          orderId: createdOrderId,
          requestType: 'Return',
          quantity: 1,
          reason: 'Second piece return',
        });
      expect(ret2.status).toBe(201);

      const completeRet2 = await request(app)
        .patch(`/api/returns/${ret2.body.data.returnRequest.id}/status`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ status: 'Completed', initiateRefund: true });
      expect(completeRet2.status).toBe(200);

      const prodCheck2 = await request(app).get(`/api/products/${productId}`);
      expect(prodCheck2.body.data.product.variants[0].stock).toBe(15);

      // Third return after all 2 of 2 units are returned is blocked cleanly (order is Returned / 0 remaining)
      const exhaustedReturn = await request(app)
        .post('/api/returns')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({
          orderId: createdOrderId,
          requestType: 'Return',
          quantity: 1,
          reason: 'Zero returnable remaining',
        });
      expect([400, 409]).toContain(exhaustedReturn.status);
    });
  });

  describe('Module J, K & L: Marketing, Verified Reviews, Analytics & Reports CSV', () => {
    it('manages campaigns, flash sales, payouts, verified reviews, analytics and CSV exports', async () => {
      const cmpRes = await request(app)
        .post('/api/campaigns')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Diwali Luxury Edit', status: 'Active', runTime: '15 Days' });
      expect(cmpRes.status).toBe(201);

      const fsRes = await request(app)
        .post('/api/flash-sales')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Evening Silk Steal',
          startsAt: new Date(Date.now() - 60000).toISOString(),
          endsAt: new Date(Date.now() + 3600000).toISOString(),
          isActive: true,
        });
      expect(fsRes.status).toBe(201);

      const activeFs = await request(app).get('/api/flash-sales/active');
      expect(activeFs.status).toBe(200);
      expect(activeFs.body.data.flashSales.length).toBeGreaterThanOrEqual(1);

      const payoutRes = await request(app)
        .post(`/api/affiliates/${affiliateId}/payouts`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 480, referenceCode: 'NEFT-8812' });
      expect(payoutRes.status).toBe(201);

      // Verified buyer submits review -> Admin approves -> rating recalculated
      const revRes = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({ productId, rating: 5, title: 'Stunning silk drape', comment: 'Authentic zari craftsmanship.' });
      expect(revRes.status).toBe(201);
      expect(revRes.body.data.review.verifiedPurchase).toBe(true);
      const revId = revRes.body.data.review.id;

      const modRes = await request(app)
        .patch(`/api/reviews/${revId}/moderate`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'Approved' });
      expect(modRes.status).toBe(200);

      const prodAfterReview = await request(app).get(`/api/products/${productId}`);
      expect(Number(prodAfterReview.body.data.product.ratingAvg)).toBe(5);
      expect(prodAfterReview.body.data.product.reviewsCount).toBe(1);

      const [dashRes, salesRes, prodAnRes, custAnRes] = await Promise.all([
        request(app).get('/api/analytics/dashboard').set('Authorization', `Bearer ${adminToken}`),
        request(app).get('/api/analytics/sales').set('Authorization', `Bearer ${adminToken}`),
        request(app).get('/api/analytics/products').set('Authorization', `Bearer ${adminToken}`),
        request(app).get('/api/analytics/customers').set('Authorization', `Bearer ${adminToken}`),
      ]);
      expect(dashRes.status).toBe(200);
      expect(salesRes.status).toBe(200);
      expect(prodAnRes.status).toBe(200);
      expect(custAnRes.status).toBe(200);

      const genRep = await request(app)
        .post('/api/reports/generate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reportType: 'sales_summary', dateRange: 'all_time', format: 'csv' });
      expect(genRep.status).toBe(201);
      reportId = genRep.body.data.exportRecord.id;

      const expRep = await request(app)
        .get(`/api/reports/${reportId}/export`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(expRep.status).toBe(200);
      expect(expRep.headers['content-type']).toContain('text/csv');

      // Phase 4: Dynamic Analytics Consistency, Timeframes, Health & Signals
      expect(dashRes.body.data.aiConfigured).toBe(false);
      expect(Array.isArray(dashRes.body.data.signals)).toBe(true);
      expect(dashRes.body.data.dailySeries7d).toHaveLength(7);
      expect(dashRes.body.data.dailySeries30d).toHaveLength(30);
      expect(dashRes.body.data.health).toBeDefined();
      expect(dashRes.body.data.health.storeHealthScore).not.toBeNull();
      expect(Array.isArray(dashRes.body.data.paymentBreakdown)).toBe(true);

      const sales7dRes = await request(app)
        .get('/api/analytics/sales?timeframe=7d')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(sales7dRes.status).toBe(200);
      expect(sales7dRes.body.data.timeframe).toBe('7d');
      expect(typeof sales7dRes.body.data.netProfit).toBe('number');
      expect(Array.isArray(sales7dRes.body.data.categoryBreakdown)).toBe(true);
      expect(Array.isArray(sales7dRes.body.data.paymentMethodBreakdown)).toBe(true);

      expect(custAnRes.body.data.segmentRules).toBeDefined();
      expect(Array.isArray(custAnRes.body.data.topCities)).toBe(true);
      expect(Array.isArray(custAnRes.body.data.topCustomers)).toBe(true);
      expect(Array.isArray(custAnRes.body.data.segments)).toBe(true);

      const segRes = await request(app)
        .get('/api/customers/segments')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(segRes.status).toBe(200);
      expect(Array.isArray(segRes.body.data.segments)).toBe(true);
      expect(segRes.body.data.segments.length).toBeGreaterThanOrEqual(5);
      expect(segRes.body.data.segments[0].rule).toBeTruthy();

      // Verify recognized revenue matches across Dashboard, Sales Analytics, and Reports Summary
      const repListRes = await request(app)
        .get('/api/reports')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(repListRes.status).toBe(200);
      expect(repListRes.body.data.summary).toBeDefined();
      expect(Array.isArray(repListRes.body.data.exports)).toBe(true);
      expect(dashRes.body.data.overview.totalRevenue).toBe(salesRes.body.data.totalRevenue);
      expect(dashRes.body.data.overview.totalRevenue).toBe(repListRes.body.data.summary.totalExportedVolume);

      const formulaCustomerRes = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: '=CMD|calc!A0',
          email: 'formula.test@example.com',
          city: '@SUM(1,2)',
        });
      expect(formulaCustomerRes.status).toBe(201);

      const dupCustomerRes = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Duplicate',
          email: 'formula.test@example.com',
        });
      expect(dupCustomerRes.status).toBe(409);

      const custRepGen = await request(app)
        .post('/api/reports/generate')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reportType: 'customer_ltv', dateRange: 'all_time', format: 'csv' });
      expect(custRepGen.status).toBe(201);

      const custCsvRes = await request(app)
        .get(`/api/reports/${custRepGen.body.data.exportRecord.id}/export`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(custCsvRes.status).toBe(200);
      expect(custCsvRes.text).toContain("'=CMD|calc!A0");
      expect(custCsvRes.text).toContain("'@SUM(1,2)");
    });
  });

  describe('Module M & N: Settings Secret Filtering, Support, Uploads, Notifications & RBAC', () => {
    it('persists nested/flat payment settings without secret exposure, shipping rules, and store status', async () => {
      const savePay = await request(app)
        .put('/api/settings/payment')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          razorpay: { enabled: true, mode: 'test', keyId: 'rzp_test_123456', keySecret: 'super_secret_key_value' },
          cod: { enabled: true, maxOrderAmount: 20000, extraFee: 25 },
          upiDirect: { enabled: true, vpa: 'boutique@upi' },
        });
      expect(savePay.status).toBe(200);
      expect(savePay.body.data.settings.razorpayKeyId).toBe('rzp_test_123456');
      expect(savePay.body.data.settings.cod.maxOrderAmount).toBe(20000);
      expect(savePay.body.data.settings.cod.extraFee).toBe(25);
      expect(savePay.body.data.settings.upiDirect.vpa).toBe('boutique@upi');
      expect(JSON.stringify(savePay.body)).not.toContain('super_secret_key_value');

      const saveShip = await request(app)
        .put('/api/settings/shipping')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          freeShippingThreshold: 1499,
          defaultShippingCharge: 99,
          expressShippingCharge: 199,
          estimatedDeliveryDays: '3 - 5 Business Days',
        });
      expect(saveShip.status).toBe(200);
      expect(saveShip.body.data.settings.standardRate).toBe(99);
      expect(saveShip.body.data.settings.estimatedDays).toBe('3 - 5 Business Days');

      const toggleStore = await request(app)
        .put('/api/settings/store')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ storeStatus: 'Maintenance' });
      expect(toggleStore.status).toBe(200);
      expect(toggleStore.body.data.settings.storeStatus).toBe('Maintenance');

      const pubSettings = await request(app).get('/api/settings/public');
      expect(pubSettings.status).toBe(200);
      expect(pubSettings.body.data.settings.storeStatus).toBe('Maintenance');
      expect(pubSettings.body.data.settings.standardShippingRate).toBe(99);
      expect(JSON.stringify(pubSettings.body)).not.toContain('super_secret_key_value');

      // Blank optional product prices preserve null instead of coercing to 0
      const optProd = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Minimal Silk Dupatta',
          sku: 'LP-OPT-001',
          price: 1200,
          compareAtPrice: '',
          costPrice: '',
          categoryId,
          status: 'Published',
          stock: 4,
        });
      expect(optProd.status).toBe(201);
      expect(optProd.body.data.product.compareAtPrice).toBeNull();
      expect(optProd.body.data.product.costPrice).toBeNull();

      // Creating product with new named category/brand + empty optional strings succeeds, while bad categoryId still rejects with 400
      const autoTaxProd = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Handwoven Chanderi Stole',
          sku: 'LP-AUTO-002',
          price: 1850,
          category: 'Boutique Stoles',
          brand: '',
          description: '',
          badge: '',
          variants: [{ sku: 'LP-AUTO-002-FS', size: '', color: '', stock: 5 }],
        });
      expect(autoTaxProd.status).toBe(201);
      expect(autoTaxProd.body.data.product.category).toBe('Boutique Stoles');

      const badCatIdProd = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Invalid Cat ID Product',
          sku: 'LP-BADCAT-003',
          price: 999,
          categoryId: 'nonexistent-category-id',
        });
      expect(badCatIdProd.status).toBe(400);

      // Frontend sort/availability query aliases do not trigger 422
      const aliasQueryRes = await request(app)
        .get('/api/products?sort=popularity&availability=inStock');
      expect(aliasQueryRes.status).toBe(200);
    });

    it('enforces ticket & notification ownership and newsletter signup', async () => {
      const newsRes = await request(app)
        .post('/api/support/newsletter/subscribe')
        .send({ email: 'vip.client@example.com' });
      expect(newsRes.status).toBe(201);

      const tktRes = await request(app)
        .post('/api/support/tickets')
        .set('Authorization', `Bearer ${customer1Token}`)
        .send({ subject: 'Gift packaging request', message: 'Please include gold ribbon packaging.' });
      expect(tktRes.status).toBe(201);
      ticketId = tktRes.body.data.ticket.id;

      const c2Read = await request(app)
        .get(`/api/support/tickets/${ticketId}`)
        .set('Authorization', `Bearer ${customer2Token}`);
      expect(c2Read.status).toBe(403);

      const notifRes = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${customer1Token}`);
      expect(notifRes.status).toBe(200);

      const readAll = await request(app)
        .patch('/api/notifications/read-all')
        .set('Authorization', `Bearer ${customer1Token}`);
      expect(readAll.status).toBe(200);
    });

    it('validates image MIME/magic-bytes on upload and allows cleanup delete', async () => {
      const badUpload = await request(app)
        .post('/api/uploads/image')
        .set('Authorization', `Bearer ${adminToken}`)
        .attach('image', Buffer.from('not-a-real-image'), { filename: 'fake.png', contentType: 'image/png' });
      expect([400, 415, 422]).toContain(badUpload.status);

      const goodUpload = await request(app)
        .post('/api/uploads/image')
        .set('Authorization', `Bearer ${adminToken}`)
        .attach('image', VALID_1X1_PNG, { filename: 'sample.png', contentType: 'image/png' });
      expect(goodUpload.status).toBe(201);
      expect(goodUpload.body.data.file.url).toMatch(/^\/uploads\//);

      const publicId = goodUpload.body.data.file.publicId;
      const delFile = await request(app)
        .delete(`/api/uploads/${publicId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delFile.status).toBe(200);
    });

    it('restricts audit logs to Admin and enforces RBAC on protected endpoints', async () => {
      const custAudit = await request(app)
        .get('/api/admin/audit-logs')
        .set('Authorization', `Bearer ${customer1Token}`);
      expect(custAudit.status).toBe(403);

      const adminAudit = await request(app)
        .get('/api/admin/audit-logs')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminAudit.status).toBe(200);
      expect(adminAudit.body.data.logs.length).toBeGreaterThanOrEqual(1);
    });

    it('allows x-guest-session in CORS preflight and validates mutation routes with Zod', async () => {
      const origin = env.FRONTEND_URL.split(',')[0].trim();
      const corsPre = await request(app)
        .options('/api/cart')
        .set('Origin', origin)
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type,x-guest-session');
      expect([200, 204]).toContain(corsPre.status);
      expect(String(corsPre.headers['access-control-allow-headers']).toLowerCase()).toContain('x-guest-session');

      const [badCamp, badFsItem, badAff, badColProds, badCourier] = await Promise.all([
        request(app)
          .patch('/api/campaigns/nonexistent-id')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ status: 'InvalidStatus' }),
        request(app)
          .post('/api/flash-sales/fs-id/items')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ salePrice: -10 }),
        request(app)
          .patch(`/api/affiliates/${affiliateId}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ commissionRate: 999 }),
        request(app)
          .post(`/api/collections/${collectionId}/products`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ productIds: [] }),
        request(app)
          .post('/api/settings/couriers')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ name: 'X', code: '' }),
      ]);
      expect(badCamp.status).toBe(422);
      expect(badFsItem.status).toBe(422);
      expect(badAff.status).toBe(422);
      expect(badColProds.status).toBe(422);
      expect(badCourier.status).toBe(422);
    });
  });
});
