/**
 * @file api/scripts/test-all-apis.js
 * @description Comprehensive automated audit and test runner verifying every API domain route
 */

import http from 'http';
import app from '../app.js';
import { connectDB, closeDB } from '../config/db.js';
import { seedAdmin } from '../seeds/seedAdmin.js';
import seedCategories from '../seeds/seedCategories.js';
import { seedSampleData } from '../seeds/seedSampleData.js';

let server;
let baseUrl;
let adminToken = '';
let buyerToken = '';
let sellerToken = '';
let providerToken = '';
let moderatorToken = '';

let sampleListingId = '';
let sampleServiceId = '';
let sampleBookingId = '';
let sampleOrderId = '';
let sampleConversationId = '';
let sampleMessageId = '';

const results = [];

function recordResult(domain, method, path, expectedStatus, actualStatus, pass, details = '') {
  results.push({
    domain,
    method,
    path,
    expectedStatus,
    actualStatus,
    pass,
    details
  });
}

async function request(path, options = {}) {
  const url = `${baseUrl}${path}`;
  const token = options.token !== undefined ? options.token : adminToken;
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const start = Date.now();
  try {
    const res = await fetch(url, {
      ...options,
      headers,
      body: options.body && typeof options.body === 'object' ? JSON.stringify(options.body) : options.body
    });

    const latency = Date.now() - start;
    let data;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    return { status: res.status, data, latency };
  } catch (err) {
    return { status: 0, data: null, latency: Date.now() - start, error: err.message };
  }
}

async function run() {
  console.log('\n======================================================');
  console.log('       MyBigBazaar Comprehensive API Domain Audit      ');
  console.log('======================================================\n');

  // 1. Database Connection & Seeding
  console.log('[1/4] Connecting to Database and Ensuring Test Fixtures...');
  await connectDB();
  await seedCategories();
  await seedAdmin();
  await seedSampleData();

  // 2. Start Test Server on Ephemeral Port
  console.log('[2/4] Starting Isolated Test Server...');
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      console.log(`[SERVER] Ready at ${baseUrl}\n`);
      resolve();
    });
  });

  console.log('[3/4] Executing API Domain Tests across All Modules...\n');

  // ---------------------------------------------------------
  // DOMAIN 1: Health & System
  // ---------------------------------------------------------
  {
    const res = await request('/health', { token: null });
    const pass = res.status === 200 && res.data?.status === 'healthy';
    recordResult('Health', 'GET', '/health', 200, res.status, pass, pass ? 'Core platform healthy' : JSON.stringify(res.data));
  }

  // ---------------------------------------------------------
  // DOMAIN 2: Authentication & Sessions
  // ---------------------------------------------------------
  {
    // Admin login
    const resAdmin = await request('/api/v1/auth/login', {
      method: 'POST',
      token: null,
      body: { email: 'admin@bigbazaar.com', password: 'Admin@123456' }
    });
    const passAdmin = resAdmin.status === 200 && (resAdmin.data?.token || resAdmin.data?.data?.token);
    adminToken = resAdmin.data?.token || resAdmin.data?.data?.token || '';
    recordResult('Auth', 'POST', '/api/v1/auth/login (Admin)', 200, resAdmin.status, passAdmin, passAdmin ? 'Admin JWT issued' : resAdmin.data?.message);

    // Buyer login
    const resBuyer = await request('/api/v1/auth/login', {
      method: 'POST',
      token: null,
      body: { email: 'buyer@bigbazaar.com', password: 'Buyer@123456' }
    });
    const passBuyer = resBuyer.status === 200;
    buyerToken = resBuyer.data?.token || resBuyer.data?.data?.token || '';
    recordResult('Auth', 'POST', '/api/v1/auth/login (Buyer)', 200, resBuyer.status, passBuyer, passBuyer ? 'Buyer JWT issued' : resBuyer.data?.message);

    // Seller login
    const resSeller = await request('/api/v1/auth/login', {
      method: 'POST',
      token: null,
      body: { email: 'seller@bigbazaar.com', password: 'Seller@123456' }
    });
    sellerToken = resSeller.data?.token || resSeller.data?.data?.token || '';
    recordResult('Auth', 'POST', '/api/v1/auth/login (Seller)', 200, resSeller.status, resSeller.status === 200, 'Seller JWT issued');

    // Provider login
    const resProvider = await request('/api/v1/auth/login', {
      method: 'POST',
      token: null,
      body: { email: 'provider@bigbazaar.com', password: 'Provider@123456' }
    });
    providerToken = resProvider.data?.token || resProvider.data?.data?.token || '';
    recordResult('Auth', 'POST', '/api/v1/auth/login (Provider)', 200, resProvider.status, resProvider.status === 200, 'Provider JWT issued');

    // Moderator login
    const resMod = await request('/api/v1/auth/login', {
      method: 'POST',
      token: null,
      body: { email: 'moderator@bigbazaar.com', password: 'Mod@123456' }
    });
    moderatorToken = resMod.data?.token || resMod.data?.data?.token || '';
    recordResult('Auth', 'POST', '/api/v1/auth/login (Moderator)', 200, resMod.status, resMod.status === 200, 'Moderator JWT issued');

    // Profile check
    const resMe = await request('/api/v1/auth/me', { token: adminToken });
    const passMe = resMe.status === 200 && resMe.data?.data?.user?.email === 'admin@bigbazaar.com';
    recordResult('Auth', 'GET', '/api/v1/auth/me', 200, resMe.status, passMe, passMe ? 'Identity validated' : '');

    // Invalid credentials rejection
    const resBadAuth = await request('/api/v1/auth/login', {
      method: 'POST',
      token: null,
      body: { email: 'admin@bigbazaar.com', password: 'WrongPassword' }
    });
    recordResult('Auth', 'POST', '/api/v1/auth/login (Invalid)', 401, resBadAuth.status, resBadAuth.status === 401, 'Correctly rejected unauthorized');
  }

  // ---------------------------------------------------------
  // DOMAIN 3: Taxonomy & Categories
  // ---------------------------------------------------------
  {
    const resTaxonomy = await request('/api/v1/categories/taxonomy', { token: null });
    const passTax = resTaxonomy.status === 200 && Array.isArray(resTaxonomy.data?.data?.marketplace);
    recordResult('Categories', 'GET', '/api/v1/categories/taxonomy', 200, resTaxonomy.status, passTax, passTax ? `Marketplace & Services taxonomy loaded` : '');

    const resProdCats = await request('/api/v1/categories/products', { token: null });
    recordResult('Categories', 'GET', '/api/v1/categories/products', 200, resProdCats.status, resProdCats.status === 200, `Loaded product categories`);

    const resProdSubCats = await request('/api/v1/categories/products/sub/all', { token: null });
    recordResult('Categories', 'GET', '/api/v1/categories/products/sub/all', 200, resProdSubCats.status, resProdSubCats.status === 200, `Loaded product subcategories`);

    const resServCats = await request('/api/v1/categories/services', { token: null });
    recordResult('Categories', 'GET', '/api/v1/categories/services', 200, resServCats.status, resServCats.status === 200, `Loaded service categories`);

    const resServSubCats = await request('/api/v1/categories/services/sub/all', { token: null });
    recordResult('Categories', 'GET', '/api/v1/categories/services/sub/all', 200, resServSubCats.status, resServSubCats.status === 200, `Loaded service subcategories`);
  }

  // ---------------------------------------------------------
  // DOMAIN 4: Marketplace Classified Listings
  // ---------------------------------------------------------
  {
    const resList = await request('/api/v1/listings?limit=10', { token: null });
    const passList = resList.status === 200 && Array.isArray(resList.data?.data);
    recordResult('Listings', 'GET', '/api/v1/listings', 200, resList.status, passList, passList ? `Found ${resList.data?.data?.length} listings` : '');

    // Create listing
    const resCreate = await request('/api/v1/listings', {
      method: 'POST',
      token: sellerToken,
      body: {
        title: 'Sony PlayStation 5 Disc Edition Pro Kit',
        description: 'Mint condition with 2 DualSense controllers and God of War Ragnarok.',
        price: 44999,
        category: 'Electronics',
        subcategory: 'Gaming Consoles',
        condition: 'Like New',
        location: { city: 'Ernakulam', pincode: '682001' }
      }
    });
    sampleListingId = resCreate.data?.data?._id || '';
    const passCreate = resCreate.status === 201 && sampleListingId;
    recordResult('Listings', 'POST', '/api/v1/listings', 201, resCreate.status, passCreate, passCreate ? `Created ID: ${sampleListingId}` : '');

    // Get single listing
    if (sampleListingId) {
      const resGet = await request(`/api/v1/listings/${sampleListingId}`, { token: null });
      recordResult('Listings', 'GET', '/api/v1/listings/:id', 200, resGet.status, resGet.status === 200 && resGet.data?.data?.price === 44999, 'Fetched item details');

      // Toggle favorite
      const resFav = await request(`/api/v1/listings/${sampleListingId}/favorite`, {
        method: 'POST',
        token: buyerToken
      });
      recordResult('Listings', 'POST', '/api/v1/listings/:id/favorite', 200, resFav.status, resFav.status === 200, 'Toggled favorite bookmark');
    }
  }

  // ---------------------------------------------------------
  // DOMAIN 5: Hyperlocal Services
  // ---------------------------------------------------------
  {
    const resServices = await request('/api/v1/services', { token: null });
    const passServ = resServices.status === 200 && Array.isArray(resServices.data?.data);
    if (passServ && resServices.data.data.length > 0) {
      sampleServiceId = resServices.data.data[0]._id;
    }
    recordResult('Services', 'GET', '/api/v1/services', 200, resServices.status, passServ, passServ ? `Loaded ${resServices.data?.data?.length} services` : '');

    if (sampleServiceId) {
      const resSingle = await request(`/api/v1/services/${sampleServiceId}`, { token: null });
      recordResult('Services', 'GET', '/api/v1/services/:id', 200, resSingle.status, resSingle.status === 200, 'Fetched service details');
    }
  }

  // ---------------------------------------------------------
  // DOMAIN 6: Service Bookings & Workflow
  // ---------------------------------------------------------
  {
    const resGetBookings = await request('/api/v1/bookings', { token: adminToken });
    recordResult('Bookings', 'GET', '/api/v1/bookings', 200, resGetBookings.status, resGetBookings.status === 200, 'Queried all bookings');

    if (sampleServiceId) {
      const tomorrow = new Date(Date.now() + 86400000).toISOString();
      const resBook = await request('/api/v1/bookings', {
        method: 'POST',
        token: buyerToken,
        body: {
          serviceId: sampleServiceId,
          scheduledDate: tomorrow,
          scheduledTimeSlot: '02:00 PM - 04:00 PM',
          serviceAddress: { houseNo: 'Villa 12', street: 'Green Valley', city: 'Kottayam', pincode: '686001' },
          amount: 699,
          paymentMode: 'Cash on Delivery'
        }
      });
      sampleBookingId = resBook.data?.data?.bookingId || '';
      const passBook = resBook.status === 201 && sampleBookingId;
      recordResult('Bookings', 'POST', '/api/v1/bookings', 201, resBook.status, passBook, passBook ? `Booking ID: ${sampleBookingId}` : '');

      if (sampleBookingId) {
        // Status transition
        const resStatus = await request(`/api/v1/bookings/${sampleBookingId}/status`, {
          method: 'PUT',
          token: adminToken,
          body: { status: 'confirmed', note: 'Technician assigned' }
        });
        recordResult('Bookings', 'PUT', '/api/v1/bookings/:id/status', 200, resStatus.status, resStatus.status === 200, 'Status updated: confirmed');
      }
    }
  }

  // ---------------------------------------------------------
  // DOMAIN 7: Orders & Physical Deliveries
  // ---------------------------------------------------------
  {
    const resOrders = await request('/api/v1/orders', { token: adminToken });
    recordResult('Orders', 'GET', '/api/v1/orders', 200, resOrders.status, resOrders.status === 200, 'Queried orders catalog');

    if (sampleListingId) {
      const resOrderCreate = await request('/api/v1/orders', {
        method: 'POST',
        token: buyerToken,
        body: {
          listingId: sampleListingId,
          paymentMode: 'UPI',
          shippingAddress: { street: 'Main Road', city: 'Kochi', pincode: '682001' }
        }
      });
      sampleOrderId = resOrderCreate.data?.data?._id || '';
      recordResult('Orders', 'POST', '/api/v1/orders', 201, resOrderCreate.status, resOrderCreate.status === 201 || resOrderCreate.status === 200, 'Order created');
    }
  }

  // ---------------------------------------------------------
  // DOMAIN 8: Customer Reviews & Ratings
  // ---------------------------------------------------------
  {
    const resReviews = await request('/api/v1/reviews', { token: null });
    recordResult('Reviews', 'GET', '/api/v1/reviews', 200, resReviews.status, resReviews.status === 200, 'Loaded reviews');

    if (sampleListingId) {
      const resAddReview = await request('/api/v1/reviews', {
        method: 'POST',
        token: buyerToken,
        body: {
          targetType: 'listing',
          targetId: sampleListingId,
          rating: 5,
          comment: 'Outstanding quality and very fast response from seller!'
        }
      });
      recordResult('Reviews', 'POST', '/api/v1/reviews', 201, resAddReview.status, resAddReview.status === 201 || resAddReview.status === 200, 'Review posted');
    }
  }

  // ---------------------------------------------------------
  // DOMAIN 9: Payments & Financial Ledger
  // ---------------------------------------------------------
  {
    const resPay = await request('/api/v1/payments/initiate', {
      method: 'POST',
      token: buyerToken,
      body: {
        amount: 699,
        purpose: 'booking',
        referenceId: sampleBookingId || 'REF12345',
        idempotencyKey: `idem_test_${Date.now()}`
      }
    });
    const passPay = resPay.status === 200 && resPay.data?.data?.transactionId;
    recordResult('Payments', 'POST', '/api/v1/payments/initiate', 200, resPay.status, passPay, passPay ? `Tx: ${resPay.data?.data?.transactionId}` : '');

    const resTaxes = await request('/api/v1/taxes', { token: adminToken });
    recordResult('Finance', 'GET', '/api/v1/taxes', 200, resTaxes.status, resTaxes.status === 200, 'Loaded tax slabs');

    const resCoupons = await request('/api/v1/coupons', { token: adminToken });
    recordResult('Finance', 'GET', '/api/v1/coupons', 200, resCoupons.status, resCoupons.status === 200, 'Loaded promo coupons');

    const resWallets = await request('/api/v1/wallets', { token: adminToken });
    recordResult('Finance', 'GET', '/api/v1/wallets', 200, resWallets.status, resWallets.status === 200, `Loaded ${resWallets.data?.count} user wallets`);

    const resTxList = await request('/api/v1/transactions', { token: adminToken });
    recordResult('Finance', 'GET', '/api/v1/transactions', 200, resTxList.status, resTxList.status === 200, 'Transactions ledger verified');
  }

  // ---------------------------------------------------------
  // DOMAIN 10: In-App Chat & Bargaining Engine
  // ---------------------------------------------------------
  {
    if (sampleListingId) {
      // Create conversation
      const resConv = await request('/api/v1/chat/conversations', {
        method: 'POST',
        token: buyerToken,
        body: { listingId: sampleListingId }
      });
      sampleConversationId = resConv.data?.data?._id || '';
      const passConv = resConv.status === 201 || resConv.status === 200;
      recordResult('Chat', 'POST', '/api/v1/chat/conversations', 201, resConv.status, passConv, passConv ? `Thread ID: ${sampleConversationId}` : '');

      if (sampleConversationId) {
        // Send message with bargaining offer
        const resMsg = await request(`/api/v1/chat/conversations/${sampleConversationId}/messages`, {
          method: 'POST',
          token: buyerToken,
          body: {
            text: 'Would you accept ₹40,000 if picked up today?',
            offerAmount: 40000
          }
        });
        sampleMessageId = resMsg.data?.data?._id || '';
        recordResult('Chat', 'POST', '/api/v1/chat/conversations/:id/messages', 201, resMsg.status, resMsg.status === 201, `Sent offer ₹40,000`);

        if (sampleMessageId) {
          // Seller accepts offer
          const resAccept = await request(`/api/v1/chat/messages/${sampleMessageId}/offer`, {
            method: 'POST',
            token: sellerToken,
            body: { action: 'accept' }
          });
          recordResult('Chat', 'POST', '/api/v1/chat/messages/:id/offer', 200, resAccept.status, resAccept.status === 200, 'Offer accepted');
        }
      }
    }
  }

  // ---------------------------------------------------------
  // DOMAIN 11: Dynamic Banners & CMS Pages
  // ---------------------------------------------------------
  {
    const resBanners = await request('/api/v1/banners', { token: null });
    recordResult('CMS', 'GET', '/api/v1/banners', 200, resBanners.status, resBanners.status === 200, 'Loaded marketing banners');

    const resPrivacy = await request('/api/v1/cms/privacy-policy', { token: null });
    recordResult('CMS', 'GET', '/api/v1/cms/privacy-policy', 200, resPrivacy.status, resPrivacy.status === 200, 'Loaded Privacy Policy');

    const resTerms = await request('/api/v1/cms/terms-of-service', { token: null });
    recordResult('CMS', 'GET', '/api/v1/cms/terms-of-service', 200, resTerms.status, resTerms.status === 200, 'Loaded Terms of Service');
  }

  // ---------------------------------------------------------
  // DOMAIN 12: Customer Support & Grievance Tickets
  // ---------------------------------------------------------
  {
    const resFaqs = await request('/api/v1/support/faqs', { token: null });
    recordResult('Support', 'GET', '/api/v1/support/faqs', 200, resFaqs.status, resFaqs.status === 200, 'Loaded FAQs');

    const resTicket = await request('/api/v1/support/contact', {
      method: 'POST',
      token: null,
      body: {
        name: 'Anita Roy',
        email: 'anita@example.com',
        phone: '+91 9895012345',
        subject: 'General Enquiry Regarding Warranty',
        category: 'general_enquiry',
        message: 'Are appliance repairs covered by the 30-day warranty?'
      }
    });
    const ticketId = resTicket.data?.data?.ticketId;
    recordResult('Support', 'POST', '/api/v1/support/contact', 201, resTicket.status, resTicket.status === 201, ticketId ? `Ticket ID: ${ticketId}` : '');

    if (ticketId) {
      const resGetTicket = await request(`/api/v1/support/tickets/${ticketId}`, { token: null });
      recordResult('Support', 'GET', '/api/v1/support/tickets/:id', 200, resGetTicket.status, resGetTicket.status === 200, 'Ticket lookup verified');
    }
  }

  // ---------------------------------------------------------
  // DOMAIN 13: Admin Analytics & Governance
  // ---------------------------------------------------------
  {
    const resDash = await request('/api/v1/admin/dashboard', { token: adminToken });
    recordResult('Admin', 'GET', '/api/v1/admin/dashboard', 200, resDash.status, resDash.status === 200, 'Dashboard metrics verified');

    const resUsers = await request('/api/v1/admin/users', { token: adminToken });
    recordResult('Admin', 'GET', '/api/v1/admin/users', 200, resUsers.status, resUsers.status === 200, 'User directory verified');

    const resAudit = await request('/audit-log/get-all', { token: adminToken });
    recordResult('Admin', 'GET', '/audit-log/get-all', 200, resAudit.status, resAudit.status === 200, 'Audit security logs verified');
  }

  // ---------------------------------------------------------
  // DOMAIN 14: Seller Dynamic Form Schemas
  // ---------------------------------------------------------
  {
    const resForms = await request('/api/v1/seller-forms', { token: null });
    recordResult('SellerForms', 'GET', '/api/v1/seller-forms', 200, resForms.status, resForms.status === 200, 'All seller forms loaded');

    const resFormMobiles = await request('/api/v1/seller-forms/find?category=Mobiles', { token: null });
    recordResult('SellerForms', 'GET', '/api/v1/seller-forms/find?category=Mobiles', 200, resFormMobiles.status, resFormMobiles.status === 200, 'Mobiles dynamic schema verified');
  }

  // ---------------------------------------------------------
  // DOMAIN 15: KYC, Moderation, & Notifications
  // ---------------------------------------------------------
  {
    const resKyc = await request('/api/v1/kyc', { token: adminToken });
    recordResult('KYC', 'GET', '/api/v1/kyc', 200, resKyc.status, resKyc.status === 200, 'KYC records retrieved');

    const resMod = await request('/api/v1/moderation', { token: moderatorToken });
    recordResult('Moderation', 'GET', '/api/v1/moderation', 200, resMod.status, resMod.status === 200, 'Moderation feed retrieved');

    const resNotif = await request('/api/v1/notifications', { token: buyerToken });
    recordResult('Notifications', 'GET', '/api/v1/notifications', 200, resNotif.status, resNotif.status === 200, 'Buyer notifications retrieved');

    const resLocation = await request('/api/v1/users/location', { token: buyerToken });
    recordResult('User', 'GET', '/api/v1/users/location', 200, resLocation.status, resLocation.status === 200, 'User location fetched');
  }

  // ---------------------------------------------------------
  // DOMAIN 16: Legacy / Client Backwards Compatibility Endpoints
  // ---------------------------------------------------------
  {
    const resLogo = await request('/logo/get-all', { token: null });
    recordResult('Legacy', 'GET', '/logo/get-all', 200, resLogo.status, resLogo.status === 200, 'Brand logo endpoint');

    const resLegProdCat = await request('/product-category/get-all', { token: null });
    recordResult('Legacy', 'GET', '/product-category/get-all', 200, resLegProdCat.status, resLegProdCat.status === 200, 'Legacy product category');

    const resLegSubCat = await request('/product-subCategory/get-all', { token: null });
    recordResult('Legacy', 'GET', '/product-subCategory/get-all', 200, resLegSubCat.status, resLegSubCat.status === 200, 'Legacy subcategories');

    const resLegProd = await request('/product/get-all', { token: null });
    recordResult('Legacy', 'GET', '/product/get-all', 200, resLegProd.status, resLegProd.status === 200, 'Legacy products feed');

    const resLegBook = await request('/booking/get-all', { token: adminToken });
    recordResult('Legacy', 'GET', '/booking/get-all', 200, resLegBook.status, resLegBook.status === 200, 'Legacy bookings');

    const resLegTax = await request('/tax/get-all', { token: adminToken });
    recordResult('Legacy', 'GET', '/tax/get-all', 200, resLegTax.status, resLegTax.status === 200, 'Legacy tax rates');

    const resLegKyc = await request('/kyc/get-all', { token: adminToken });
    recordResult('Legacy', 'GET', '/kyc/get-all', 200, resLegKyc.status, resLegKyc.status === 200, 'Legacy KYC');

    const resLegRep = await request('/report/get-all', { token: adminToken });
    recordResult('Legacy', 'GET', '/report/get-all', 200, resLegRep.status, resLegRep.status === 200, 'Legacy reports');

    const resLegAuth = await request('/auth/login', {
      method: 'POST',
      token: null,
      body: { email: 'admin@bigbazaar.com', password: 'Admin@123456' }
    });
    recordResult('Legacy', 'POST', '/auth/login', 200, resLegAuth.status, resLegAuth.status === 200, 'Legacy auth login');
  }

  // ---------------------------------------------------------
  // DOMAIN 17: Security & Exception Boundary Handlers
  // ---------------------------------------------------------
  {
    const res404 = await request('/non-existent-route-for-testing', { token: null });
    recordResult('Security', 'GET', '/non-existent-route-for-testing', 404, res404.status, res404.status === 404, '404 handler returns structured JSON');

    const res401 = await request('/api/v1/auth/me', { token: 'invalid.bearer.token' });
    recordResult('Security', 'GET', '/api/v1/auth/me (Invalid token)', 401, res401.status, res401.status === 401, '401 Unauthorized handler rejects invalid JWT');
  }

  // ---------------------------------------------------------
  // Print Detailed Audit Report
  // ---------------------------------------------------------
  console.log('[4/4] API Audit Completed! Compiling Results Table:\n');
  console.log(
    '| Result | Domain        | Method | Endpoint                                        | Status | Expected | Notes'
  );
  console.log(
    '|--------|---------------|--------|-------------------------------------------------|--------|----------|-----------------------------------------'
  );

  let passedCount = 0;
  let failedCount = 0;

  for (const r of results) {
    const symbol = r.pass ? 'PASS' : 'FAIL';
    if (r.pass) passedCount++;
    else failedCount++;

    const domainPad = r.domain.padEnd(13, ' ');
    const methodPad = r.method.padEnd(6, ' ');
    const pathPad = r.path.padEnd(47, ' ');
    const statusPad = String(r.actualStatus).padEnd(6, ' ');
    const expPad = String(r.expectedStatus).padEnd(8, ' ');
    console.log(`| ${symbol.padEnd(6)} | ${domainPad} | ${methodPad} | ${pathPad} | ${statusPad} | ${expPad} | ${r.details}`);
  }

  console.log('\n======================================================');
  console.log(`Summary: Total: ${results.length} | Passed: ${passedCount} | Failed: ${failedCount}`);
  console.log('======================================================\n');

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closeDB();

  process.exit(failedCount > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('[AUDIT_FATAL] Error running API audit:', err);
  process.exit(1);
});
