import fs from 'fs';
import path from 'path';

function saveIdScript(varName) {
  return `
const json = pm.response.json();
const id = json.data?._id || json.data?.id || json._id || json.id || json.data?.data?._id || json.data?.userId || (json.category && json.category._id) || (json.subCategory && json.subCategory._id) || (json.service && json.service._id) || (json.booking && json.booking._id) || (json.order && json.order._id) || (json.conversation && json.conversation._id) || (json.message && json.message._id) || (json.transaction && json.transaction._id) || (json.refund && json.refund._id) || (json.tax && json.tax._id) || (json.coupon && json.coupon._id) || (json.invoice && json.invoice._id) || (json.provider && json.provider._id) || (json.kyc && json.kyc._id) || (json.form && json.form._id) || (json.banner && json.banner._id) || (json.ticket && json.ticket._id) || (json.enquiry && json.enquiry._id) || (json.report && json.report._id) || (json.review && json.review._id) || (json.notification && json.notification._id);
if (id) {
    pm.collectionVariables.set("${varName}", String(id));
    console.log("Saved ${varName} to collection variable:", id);
}
`;
}

const authLoginScript = `
const json = pm.response.json();
if (json.data && json.data.token) {
    pm.collectionVariables.set("token", json.data.token);
    console.log("Token saved to collection variable:", json.data.token);
} else if (json.token) {
    pm.collectionVariables.set("token", json.token);
}
const uid = json.data?.user?._id || json.data?._id || json.user?._id;
if (uid) {
    pm.collectionVariables.set("userId", String(uid));
}
`;

const collection = {
  info: {
    _postman_id: "mybigbazaar-unified-api-collection",
    name: "MyBigBazaar Unified API",
    description: "Complete module-by-module Postman Collection for testing all APIs in the MyBigBazaar Platform with realistic entity creation payloads and automatic variable chaining.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  auth: {
    type: "bearer",
    bearer: [
      {
        key: "token",
        value: "{{token}}",
        type: "string"
      }
    ]
  },
  variable: [
    { key: "baseUrl", value: "https://bazaarbackend.viprasaarthi.com", type: "string" },
    { key: "token", value: "mbb-admin-session-local", type: "string" },
    { key: "userId", value: "67137f48e91845bb08a11111", type: "string" },
    { key: "categoryId", value: "CAT-MOCK-SAMPLE-001", type: "string" },
    { key: "subCategoryId", value: "SUB-MOCK-SAMPLE-001", type: "string" },
    { key: "listingId", value: "PROD-MOCK-SAMPLE-001", type: "string" },
    { key: "serviceCategoryId", value: "SCAT-MOCK-SAMPLE-001", type: "string" },
    { key: "serviceSubCategoryId", value: "SSUB-MOCK-SAMPLE-001", type: "string" },
    { key: "serviceId", value: "SRV-MOCK-SAMPLE-001", type: "string" },
    { key: "bookingId", value: "BKG-MOCK-SAMPLE-001", type: "string" },
    { key: "orderId", value: "ORD-MOCK-SAMPLE-001", type: "string" },
    { key: "conversationId", value: "CNV-MOCK-SAMPLE-001", type: "string" },
    { key: "messageId", value: "MSG-MOCK-SAMPLE-001", type: "string" },
    { key: "transactionId", value: "TXN-MOCK-SAMPLE-001", type: "string" },
    { key: "refundId", value: "RFD-MOCK-SAMPLE-001", type: "string" },
    { key: "taxId", value: "TAX-MOCK-SAMPLE-001", type: "string" },
    { key: "couponId", value: "CPN-MOCK-SAMPLE-001", type: "string" },
    { key: "invoiceId", value: "INV-MOCK-SAMPLE-001", type: "string" },
    { key: "providerId", value: "PRV-MOCK-SAMPLE-001", type: "string" },
    { key: "kycId", value: "KYC-MOCK-SAMPLE-001", type: "string" },
    { key: "formId", value: "FRM-MOCK-SAMPLE-001", type: "string" },
    { key: "bannerId", value: "BNR-MOCK-SAMPLE-001", type: "string" },
    { key: "ticketId", value: "TCK-MOCK-SAMPLE-001", type: "string" },
    { key: "enquiryId", value: "ENQ-MOCK-SAMPLE-001", type: "string" },
    { key: "reportId", value: "RPT-MOCK-SAMPLE-001", type: "string" },
    { key: "reviewId", value: "REV-MOCK-SAMPLE-001", type: "string" },
    { key: "notificationId", value: "NTF-MOCK-SAMPLE-001", type: "string" }
  ],
  item: []
};

// Helper functions to ensure valid fallback IDs before request execution
const ensureOrderIdScript = `
if (!pm.collectionVariables.get("orderId") || pm.collectionVariables.get("orderId") === "") {
    pm.collectionVariables.set("orderId", "ORD-MOCK-SAMPLE-001");
}
`;

const ensureBookingIdScript = `
if (!pm.collectionVariables.get("bookingId") || pm.collectionVariables.get("bookingId") === "") {
    pm.collectionVariables.set("bookingId", "BKG-MOCK-SAMPLE-001");
}
`;

const ensureListingIdScript = `
if (!pm.collectionVariables.get("listingId") || pm.collectionVariables.get("listingId") === "") {
    pm.collectionVariables.set("listingId", "PROD-MOCK-SAMPLE-001");
}
`;

const ensureServiceIdScript = `
if (!pm.collectionVariables.get("serviceId") || pm.collectionVariables.get("serviceId") === "") {
    pm.collectionVariables.set("serviceId", "SRV-MOCK-SAMPLE-001");
}
`;

// Helper function to build a request item
function req(name, method, urlPath, options = {}) {
  const { body, query = [], description = "", auth = null, isFormData = false, testScript = "", prerequestScript = "" } = options;

  const urlParts = urlPath.replace(/^\//, '').split('/');
  const queryList = query.map(q => ({
    key: q.key,
    value: String(q.value ?? ""),
    description: q.desc || ""
  }));

  const itemObj = {
    name,
    request: {
      method,
      header: [
        {
          key: "Accept",
          value: "application/json",
          type: "text"
        }
      ],
      url: {
        raw: `{{baseUrl}}${urlPath}${queryList.length ? '?' + queryList.map(q => `${q.key}=${q.value}`).join('&') : ''}`,
        host: ["{{baseUrl}}"],
        path: urlParts,
        query: queryList.length ? queryList : undefined
      },
      description
    },
    response: []
  };

  if (auth !== null) {
    itemObj.request.auth = auth;
  }

  if (body) {
    if (isFormData) {
      itemObj.request.body = {
        mode: "formdata",
        formdata: Object.entries(body).map(([key, val]) => {
          if (val && typeof val === 'object' && val.type === 'file') {
            return { key, type: "file", src: val.src || "" };
          }
          return { key, value: String(val), type: "text" };
        })
      };
    } else {
      itemObj.request.header.push({
        key: "Content-Type",
        value: "application/json",
        type: "text"
      });
      itemObj.request.body = {
        mode: "raw",
        raw: JSON.stringify(body, null, 2)
      };
    }
  }

  const events = [];
  if (prerequestScript) {
    events.push({
      listen: "prerequest",
      script: {
        exec: prerequestScript.trim().split('\n'),
        type: "text/javascript"
      }
    });
  }
  if (testScript) {
    events.push({
      listen: "test",
      script: {
        exec: testScript.trim().split('\n'),
        type: "text/javascript"
      }
    });
  }
  if (events.length > 0) {
    itemObj.event = events;
  }

  return itemObj;
}

// ----------------------------------------------------
// 00. SYSTEM & HEALTH
// ----------------------------------------------------
const systemFolder = {
  name: "00. System & Health",
  item: [
    req("System Health Check", "GET", "/health", {
      description: "Returns API operational status, service metadata, and uptime."
    }),
    req("Get Platform Logos", "GET", "/logo/get-all", {
      description: "Returns platform branding, light logo, dark logo, and default app logo URLs."
    }),
    req("Get Audit Logs", "GET", "/audit-log/get-all", {
      query: [{ key: "page", value: "1" }, { key: "limit", value: "20" }],
      description: "Retrieves administrative audit trail logs."
    }),
    req("Get Platform Analytics", "GET", "/analytics/overview", {
      description: "High-level platform traffic and activity overview metrics."
    })
  ]
};

// ----------------------------------------------------
// 01. AUTH & IDENTITY
// ----------------------------------------------------
const authFolder = {
  name: "01. Auth & Identity",
  item: [
    req("Check Email Availability", "POST", "/api/v1/auth/check-email", {
      body: { email: "buyer@bigbazaar.com" },
      description: "Check if an email already exists in the system."
    }),
    req("Send Email OTP", "POST", "/api/v1/auth/send-otp", {
      body: { email: "buyer@bigbazaar.com", purpose: "signup" },
      description: "Sends an OTP to the specified email address."
    }),
    req("Verify Email OTP", "POST", "/auth/verify-otp", {
      body: { email: "buyer@bigbazaar.com", otp: "1234" },
      description: "Verifies the email OTP submitted by user."
    }),
    req("Send Phone OTP", "POST", "/auth/send-phone-otp", {
      body: { phoneNumber: "9876543210" },
      description: "Direct mobile flow: sends numeric OTP to phone number."
    }),
    req("Verify Phone OTP", "POST", "/auth/verify-phone-otp", {
      body: { phoneNumber: "9876543210", otp: "1234" },
      description: "Validates OTP entered by mobile user."
    }),
    req("User Signup", "POST", "/auth/signup", {
      body: {
        fullName: "Rohan Sharma",
        email: "rohan@example.com",
        password: "Password@123",
        phoneNumber: "9876543220",
        role: "buyer",
        userTypes: ["buyer", "seller"]
      },
      testScript: authLoginScript,
      description: "Registers a new user account and returns JWT token."
    }),
    req("User Login (Email & Password)", "POST", "/auth/login", {
      body: {
        email: "admin@bigbazaar.com",
        password: "Admin@123456"
      },
      testScript: authLoginScript,
      description: "Authenticates user/admin and stores token in collection variable {{token}}."
    }),
    req("Google OAuth Sign-in", "POST", "/api/v1/auth/google", {
      body: {
        idToken: "sample_google_jwt_token",
        userType: "buyer"
      },
      testScript: authLoginScript,
      description: "Google Social Sign-in integration."
    }),
    req("Forgot Password - Send OTP", "POST", "/auth/forgot-password", {
      body: { email: "admin@bigbazaar.com", role: "admin" },
      description: "Requests password reset OTP."
    }),
    req("Verify Forgot Password OTP", "POST", "/auth/verify-forgot-password-otp", {
      body: { email: "admin@bigbazaar.com", otp: "1234" },
      description: "Verifies reset password OTP code."
    }),
    req("Reset Password", "POST", "/auth/reset-password", {
      body: {
        email: "admin@bigbazaar.com",
        otp: "1234",
        newPassword: "NewPassword@123",
        confirmPassword: "NewPassword@123"
      },
      description: "Completes password reset with validated OTP."
    }),
    req("Get Current Profile (/auth/me)", "GET", "/auth/me", {
      description: "Returns currently authenticated user profile."
    }),
    req("Update Current Profile", "PUT", "/auth/me", {
      body: {
        fullName: "Platform Admin Updated",
        phoneNumber: "9876543210",
        bio: "Primary administrator profile",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400001",
        addresses: [
          {
            houseNo: "Plot 10",
            street: "Central Avenue",
            landmark: "Near Metro",
            city: "Mumbai",
            state: "Maharashtra",
            pincode: "400001",
            isDefault: true
          }
        ]
      },
      description: "Updates authenticated user profile and addresses."
    }),
    req("Get All Users (Admin)", "GET", "/auth/get-all-users", {
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "20" },
        { key: "role", value: "" },
        { key: "search", value: "" }
      ],
      description: "Paginated user listing for administrators."
    }),
    req("Delete User", "DELETE", "/auth/delete/{{userId}}", {
      description: "Permanently deletes user account by ID."
    })
  ]
};

// ----------------------------------------------------
// 02. ADMIN & DASHBOARD
// ----------------------------------------------------
const adminFolder = {
  name: "02. Admin & Dashboard",
  item: [
    req("Admin Login", "POST", "/admin/login", {
      body: { email: "admin@bigbazaar.com", password: "Admin@123456" },
      testScript: authLoginScript,
      description: "Admin panel dedicated login endpoint."
    }),
    req("Admin Signup (with Secret Key)", "POST", "/admin/signup", {
      body: {
        fullName: "Operations Admin",
        email: "ops@bigbazaar.com",
        password: "Admin@123456",
        secretKey: "AdminSecret@2026"
      },
      description: "Creates administrative persona."
    }),
    req("Dashboard Metrics", "GET", "/admin/dashboard", {
      query: [{ key: "period", value: "month", desc: "today, week, month, year" }],
      description: "Returns aggregated revenue, order, booking, and user statistics."
    }),
    req("Analytics Reports By Type", "GET", "/api/v1/admin/reports/revenue", {
      query: [{ key: "startDate", value: "2026-01-01" }, { key: "endDate", value: "2026-12-31" }],
      description: "Returns detailed analytical breakdown (revenue, users, listings, bookings)."
    }),
    req("Admin Get All Users", "GET", "/admin/users", {
      query: [{ key: "page", value: "1" }, { key: "limit", value: "10" }, { key: "role", value: "seller" }],
      description: "Admin-level user table with status filtering."
    }),
    req("Admin Create User", "POST", "/admin/users", {
      body: {
        fullName: "Store Manager",
        email: "manager@bigbazaar.com",
        phoneNumber: "9876543299",
        password: "Password@123",
        role: "seller"
      },
      testScript: saveIdScript("userId"),
      description: "Direct user provisioning from admin panel."
    }),
    req("Admin Get User By ID", "GET", "/admin/users/{{userId}}", {
      description: "Inspect specific user metadata and verification flags."
    }),
    req("Admin Update User Role / Status", "PUT", "/admin/users/{{userId}}", {
      body: {
        role: "seller",
        status: "active",
        isEmailVerified: true
      },
      description: "Modify user status (active, inactive, suspended) or change role."
    }),
    req("Admin Update User KYC Status", "PUT", "/api/v1/admin/users/{{userId}}/kyc", {
      body: {
        kycStatus: "verified",
        rejectionReason: ""
      },
      description: "Approve or reject user KYC document verification."
    }),
    req("Bulk Update Users Status", "PUT", "/api/v1/admin/users/bulk-status", {
      body: {
        ids: ["{{userId}}"],
        status: "active",
        isVerified: true
      },
      description: "Bulk activate or suspend multiple accounts."
    }),
    req("Admin Delete User", "DELETE", "/admin/users/{{userId}}", {
      description: "Delete user record by ID."
    })
  ]
};

// ----------------------------------------------------
// 03. PRODUCT CATEGORIES & SUBCATEGORIES
// ----------------------------------------------------
const categoryFolder = {
  name: "03. Product Categories & Subcategories",
  item: [
    req("Create Category - Electronics & Gadgets", "POST", "/category/create", {
      body: {
        name: "Electronics & Gadgets",
        slug: "electronics-gadgets",
        icon: "device-laptop",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661",
        description: "Laptops, Smartphones, Audio gear, and Tech Gadgets",
        status: "active",
        fields: []
      },
      testScript: saveIdScript("categoryId"),
      description: "Creates primary Electronics category and stores ID in {{categoryId}}."
    }),
    req("Create Category - Vehicles & Automobiles", "POST", "/category/create", {
      body: {
        name: "Vehicles & Automobiles",
        slug: "vehicles-automobiles",
        icon: "car",
        image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341",
        description: "Certified Pre-Owned Cars, Motorcycles, Scooters, and Commercial Vehicles",
        status: "active",
        fields: []
      },
      testScript: saveIdScript("categoryId"),
      description: "Creates Vehicles category and stores ID in {{categoryId}}."
    }),
    req("Create Category - Home & Office Furniture", "POST", "/category/create", {
      body: {
        name: "Home & Office Furniture",
        slug: "home-office-furniture",
        icon: "sofa",
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc",
        description: "Living Room Sofas, Bedroom Sets, Dining Tables, and Ergonomic Office Furniture",
        status: "active",
        fields: []
      },
      testScript: saveIdScript("categoryId"),
      description: "Creates Furniture category and stores ID in {{categoryId}}."
    }),
    req("Create Category - Fashion & Wearables", "POST", "/category/create", {
      body: {
        name: "Fashion & Wearables",
        slug: "fashion-wearables",
        icon: "shirt",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
        description: "Designer Clothing, Luxury Watches, Footwear, and Accessories",
        status: "active",
        fields: []
      },
      testScript: saveIdScript("categoryId"),
      description: "Creates Fashion category and stores ID in {{categoryId}}."
    }),
    req("Get All Product Categories", "GET", "/product-category/get-all", {
      query: [{ key: "status", value: "active" }, { key: "includeSubcategories", value: "true" }],
      description: "Fetches category taxonomy tree with nested subcategories."
    }),
    req("Get Product Category By ID", "GET", "/product-category/get/{{categoryId}}", {
      description: "Fetches single category details using {{categoryId}}."
    }),
    req("Update Product Category", "PUT", "/category/update/{{categoryId}}", {
      body: {
        name: "Electronics, Gadgets & Mobiles",
        description: "Updated category description with latest technology offerings",
        status: "active"
      },
      description: "Updates an existing product category."
    }),
    req("Delete Product Category", "DELETE", "/category/delete/{{categoryId}}", {
      description: "Deletes product category by ID."
    }),
    req("Create SubCategory - Smartphones & Tablets", "POST", "/sub-category/create", {
      body: {
        categoryId: "{{categoryId}}",
        name: "Smartphones & Tablets",
        slug: "smartphones-tablets",
        icon: "device-mobile",
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9",
        description: "Android, iOS Smartphones, iPads, and Android Tablets",
        status: "active"
      },
      testScript: saveIdScript("subCategoryId"),
      description: "Creates child subcategory linked to {{categoryId}} and saves ID to {{subCategoryId}}."
    }),
    req("Create SubCategory - Laptops & Desktops", "POST", "/sub-category/create", {
      body: {
        categoryId: "{{categoryId}}",
        name: "Laptops & Desktops",
        slug: "laptops-desktops",
        icon: "device-laptop",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
        description: "Gaming Laptops, Ultrabooks, MacBooks, and Custom Desktop PCs",
        status: "active"
      },
      testScript: saveIdScript("subCategoryId"),
      description: "Creates Laptops subcategory and saves ID to {{subCategoryId}}."
    }),
    req("Create SubCategory - Sedans & SUVs", "POST", "/sub-category/create", {
      body: {
        categoryId: "{{categoryId}}",
        name: "Sedans & SUVs",
        slug: "sedans-suvs",
        icon: "car",
        image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341",
        description: "Verified pre-owned 4-wheelers, Sedans, and compact SUVs",
        status: "active"
      },
      testScript: saveIdScript("subCategoryId"),
      description: "Creates Automobile subcategory and saves ID to {{subCategoryId}}."
    }),
    req("Get All Product SubCategories", "GET", "/product-subCategory/get-all", {
      query: [{ key: "categoryId", value: "{{categoryId}}" }, { key: "status", value: "active" }],
      description: "Fetches subcategories optionally filtered by parent category ID."
    }),
    req("Get Product SubCategory By ID", "GET", "/product-subCategory/get/{{subCategoryId}}", {
      description: "Fetches single product subcategory."
    }),
    req("Update Product SubCategory", "PUT", "/sub-category/update/{{subCategoryId}}", {
      body: {
        name: "Flagship Smartphones & Foldables",
        status: "active"
      },
      description: "Updates product subcategory details."
    }),
    req("Delete Product SubCategory", "DELETE", "/sub-category/delete/{{subCategoryId}}", {
      description: "Removes product subcategory by ID."
    })
  ]
};

// ----------------------------------------------------
// 04. MARKETPLACE LISTINGS & PRODUCTS
// ----------------------------------------------------
const listingFolder = {
  name: "04. Marketplace Listings & Products",
  item: [
    req("Create Product - Smartphone (Electronics)", "POST", "/api/v1/listings/create", {
      body: {
        title: "Apple iPhone 15 Pro Max 256GB - Blue Titanium",
        productName: "Apple iPhone 15 Pro Max 256GB - Blue Titanium",
        description: "Brand new sealed pack, 1 year Apple India warranty, original invoice included. Battery health 100%.",
        productDescription: "Brand new sealed pack, 1 year Apple India warranty, original invoice included. Battery health 100%.",
        price: 98000,
        originalPrice: 159900,
        discountPrice: 61900,
        category: "Electronics",
        subcategory: "Smartphones",
        condition: "New",
        location: {
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400050",
          address: "Bandra West, Linking Road"
        },
        images: [
          "https://images.unsplash.com/photo-1695048133142-1a20484d2569",
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9"
        ],
        attributes: {
          Brand: "Apple",
          Model: "iPhone 15 Pro Max",
          Storage: "256GB",
          Color: "Blue Titanium"
        },
        isFeatured: true,
        negotiable: true,
        status: "approved"
      },
      testScript: saveIdScript("listingId"),
      description: "Creates a new smartphone product listing. Automatically saves returned ID to {{listingId}}."
    }),
    req("Create Product - Laptop (Electronics)", "POST", "/api/v1/listings/create", {
      body: {
        title: "Apple MacBook Pro 16-inch M3 Max (36GB RAM, 1TB SSD)",
        productName: "Apple MacBook Pro 16-inch M3 Max (36GB RAM, 1TB SSD)",
        description: "Space Black MacBook Pro 16-inch M3 Max. Barely used, battery cycle count 12, includes MagSafe charger and packaging.",
        productDescription: "Space Black MacBook Pro 16-inch M3 Max. Barely used, battery cycle count 12, includes MagSafe charger and packaging.",
        price: 249000,
        originalPrice: 349900,
        discountPrice: 100900,
        category: "Electronics",
        subcategory: "Laptops & Computers",
        condition: "Like New",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560001",
          address: "Indiranagar 100 Feet Road"
        },
        images: [
          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8"
        ],
        attributes: {
          Brand: "Apple",
          Processor: "Apple M3 Max",
          RAM: "36GB",
          Storage: "1TB SSD",
          ScreenSize: "16.2 inch"
        },
        isFeatured: true,
        negotiable: true,
        status: "approved"
      },
      testScript: saveIdScript("listingId"),
      description: "Creates high-value laptop listing with specs."
    }),
    req("Create Product - Car (Vehicles)", "POST", "/api/v1/listings/create", {
      body: {
        title: "2023 Hyundai Creta SX (O) Turbo Petrol DCT - Sunroof",
        productName: "2023 Hyundai Creta SX (O) Turbo Petrol DCT - Sunroof",
        description: "First owner, 18,500 km driven, full showroom service records, panoramic sunroof, ADAS safety, ventilated seats.",
        productDescription: "First owner, 18,500 km driven, full showroom service records, panoramic sunroof, ADAS safety, ventilated seats.",
        price: 1475000,
        originalPrice: 1850000,
        discountPrice: 375000,
        category: "Vehicles",
        subcategory: "Cars",
        condition: "Good",
        location: {
          city: "Delhi",
          state: "Delhi",
          pincode: "110001",
          address: "Connaught Place / South Extension"
        },
        images: [
          "https://images.unsplash.com/photo-1549399542-7e3f8b79c341"
        ],
        attributes: {
          Year: 2023,
          Kilometers: 18500,
          FuelType: "Petrol",
          Transmission: "Automatic DCT",
          Owners: 1,
          Insurance: "Comprehensive valid till 2026"
        },
        isFeatured: true,
        negotiable: true,
        status: "approved"
      },
      testScript: saveIdScript("listingId"),
      description: "Creates classifieds automobile listing."
    }),
    req("Create Product - Sofa Set (Furniture)", "POST", "/api/v1/listings/create", {
      body: {
        title: "L-Shape Premium Velvet Fabric Sectional Sofa (6-Seater)",
        productName: "L-Shape Premium Velvet Fabric Sectional Sofa (6-Seater)",
        description: "Custom made high-density foam sectional sofa in royal emerald green velvet. Solid teak wood frame with 5 throw cushions.",
        productDescription: "Custom made high-density foam sectional sofa in royal emerald green velvet. Solid teak wood frame with 5 throw cushions.",
        price: 28500,
        originalPrice: 45000,
        discountPrice: 16500,
        category: "Furniture",
        subcategory: "Sofas & Living Room",
        condition: "New",
        location: {
          city: "Pune",
          state: "Maharashtra",
          pincode: "411038",
          address: "Kothrud, Paud Road"
        },
        images: [
          "https://images.unsplash.com/photo-1555041469-a586c61ea9bc"
        ],
        attributes: {
          Material: "Velvet Fabric & Teak Wood",
          Color: "Emerald Green",
          SeatingCapacity: "6 Seater L-Shape"
        },
        isFeatured: false,
        negotiable: true,
        status: "approved"
      },
      testScript: saveIdScript("listingId"),
      description: "Creates home furniture listing."
    }),
    req("Create Product - Luxury Watch (Fashion)", "POST", "/api/v1/listings/create", {
      body: {
        title: "Seiko Prospex Automatic Diver's 200m Watch (SPB143)",
        productName: "Seiko Prospex Automatic Diver's 200m Watch (SPB143)",
        description: "Iconic 62MAS modern reinterpretation. Made in Japan, 70-hour power reserve, sapphire crystal with anti-reflective coating.",
        productDescription: "Iconic 62MAS modern reinterpretation. Made in Japan, 70-hour power reserve, sapphire crystal with anti-reflective coating.",
        price: 68000,
        originalPrice: 95000,
        discountPrice: 27000,
        category: "Fashion",
        subcategory: "Watches",
        condition: "Like New",
        location: {
          city: "Hyderabad",
          state: "Telangana",
          pincode: "500081",
          address: "Jubilee Hills / Madhapur"
        },
        images: [
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30"
        ],
        attributes: {
          Brand: "Seiko",
          Movement: "Automatic Caliber 6R35",
          CaseSize: "40.5mm",
          WaterResistance: "200m"
        },
        isFeatured: true,
        negotiable: false,
        status: "approved"
      },
      testScript: saveIdScript("listingId"),
      description: "Creates luxury fashion accessory listing."
    }),
    req("Create Product - Minimal Quick Test", "POST", "/product/create", {
      body: {
        title: "Sample Wireless Earbuds Fast Test",
        description: "Quick verification product creation test.",
        price: 1999,
        category: "Electronics",
        city: "Mumbai"
      },
      testScript: saveIdScript("listingId"),
      description: "Fast test payload with minimal required fields."
    }),
    req("Create Product - Multipart Form-Data (File Upload)", "POST", "/api/v1/listings/create", {
      body: {
        title: "Smart Fitness Tracker Band",
        description: "Uploaded with multipart form-data image attachment.",
        price: "2499",
        category: "Electronics",
        condition: "New",
        city: "Indore",
        images: { type: "file" }
      },
      isFormData: true,
      testScript: saveIdScript("listingId"),
      description: "Demonstrates creating a product with local image file upload."
    }),
    req("Get All Listings", "GET", "/product/get-all", {
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "12" },
        { key: "search", value: "iPhone" },
        { key: "city", value: "Mumbai" },
        { key: "minPrice", value: "10000" },
        { key: "maxPrice", value: "100000" },
        { key: "sortBy", value: "newest" },
        { key: "status", value: "approved" }
      ],
      description: "Public marketplace discovery endpoint with filtering and pagination."
    }),
    req("Get My Listings", "GET", "/api/v1/listings/my/all", {
      description: "Returns all listings posted by the currently authenticated user."
    }),
    req("Get My Saved Favorites", "GET", "/api/v1/listings/my/favorites", {
      description: "Returns all products favorited/wishlisted by the authenticated user."
    }),
    req("Get Listing By ID", "GET", "/product/get/{{listingId}}", {
      description: "Retrieves complete listing details using {{listingId}}."
    }),
    req("Update Listing", "PUT", "/product/update/{{listingId}}", {
      body: {
        title: "Apple iPhone 15 Pro Max 256GB (Price Dropped)",
        price: 94000,
        condition: "Like New",
        negotiable: false
      },
      description: "Updates an existing listing."
    }),
    req("Toggle Favorite Listing", "POST", "/api/v1/listings/{{listingId}}/favorite", {
      description: "Add or remove {{listingId}} from user's saved wishlist."
    }),
    req("Admin / Moderator Status Update", "PUT", "/product/{{listingId}}/status", {
      body: {
        status: "approved",
        rejectionReason: ""
      },
      description: "Approves, rejects, or flags a product listing."
    }),
    req("Delete Listing", "DELETE", "/product/delete/{{listingId}}", {
      description: "Permanently deletes marketplace listing."
    })
  ]
};

// ----------------------------------------------------
// 05. SERVICE CATEGORIES & SUBCATEGORIES
// ----------------------------------------------------
const serviceCategoryFolder = {
  name: "05. Service Categories & Subcategories",
  item: [
    req("Create Service Category - Home Cleaning", "POST", "/service-category/create", {
      body: {
        name: "Home Cleaning & Sanitation",
        slug: "home-cleaning",
        icon: "spray-bottle",
        image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952",
        description: "Full Deep Home Cleaning, Kitchen Degreasing, Sofa Sanitation, and Pest Control",
        status: "active"
      },
      testScript: saveIdScript("serviceCategoryId"),
      description: "Creates Home Cleaning service category and stores ID in {{serviceCategoryId}}."
    }),
    req("Create Service Category - Appliance Repair", "POST", "/service-category/create", {
      body: {
        name: "Appliance Repair & Maintenance",
        slug: "appliance-repair",
        icon: "tool",
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758",
        description: "AC servicing, Refrigerator repair, Microwave diagnosis, and Washing Machine fixing",
        status: "active"
      },
      testScript: saveIdScript("serviceCategoryId"),
      description: "Creates Appliance Repair service category and stores ID in {{serviceCategoryId}}."
    }),
    req("Get All Service Categories", "GET", "/service-category/get-all", {
      query: [{ key: "status", value: "active" }, { key: "includeSubcategories", value: "true" }],
      description: "Fetches on-demand service category list."
    }),
    req("Get Service Category By ID", "GET", "/service-category/get/{{serviceCategoryId}}", {
      description: "Fetches specific service category details."
    }),
    req("Update Service Category", "PUT", "/service-category/update/{{serviceCategoryId}}", {
      body: {
        name: "Home Cleaning, Disinfection & Pest Control",
        status: "active"
      },
      description: "Updates service category."
    }),
    req("Delete Service Category", "DELETE", "/service-category/delete/{{serviceCategoryId}}", {
      description: "Deletes service category."
    }),
    req("Create Service SubCategory - Deep Kitchen Cleaning", "POST", "/service-sub-category/create", {
      body: {
        categoryId: "{{serviceCategoryId}}",
        name: "Deep Kitchen Cleaning",
        slug: "deep-kitchen-cleaning",
        icon: "kitchen-tool",
        image: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf",
        description: "Chimney degreasing, countertop scrubbing, cabinet wipe down, and tile descaling",
        status: "active"
      },
      testScript: saveIdScript("serviceSubCategoryId"),
      description: "Creates child subcategory for services and stores ID in {{serviceSubCategoryId}}."
    }),
    req("Create Service SubCategory - Split AC Jet Wash", "POST", "/service-sub-category/create", {
      body: {
        categoryId: "{{serviceCategoryId}}",
        name: "Split AC Jet Wash & Gas Charging",
        slug: "split-ac-jet-wash",
        icon: "wind",
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e",
        description: "High pressure foam jet wash for cooling coils, drain pipe flush, and gas pressure diagnosis",
        status: "active"
      },
      testScript: saveIdScript("serviceSubCategoryId"),
      description: "Creates AC service subcategory and stores ID in {{serviceSubCategoryId}}."
    }),
    req("Get All Service SubCategories", "GET", "/service-sub-category/get-all", {
      query: [{ key: "categoryId", value: "{{serviceCategoryId}}" }],
      description: "Lists service subcategories."
    }),
    req("Get Service SubCategory By ID", "GET", "/service-sub-category/get/{{serviceSubCategoryId}}", {
      description: "Fetches single service subcategory."
    }),
    req("Update Service SubCategory", "PUT", "/service-sub-category/update/{{serviceSubCategoryId}}", {
      body: {
        name: "Complete Kitchen & Chimney Degreasing",
        status: "active"
      },
      description: "Updates service subcategory."
    }),
    req("Delete Service SubCategory", "DELETE", "/service-sub-category/delete/{{serviceSubCategoryId}}", {
      description: "Deletes service subcategory."
    })
  ]
};

// ----------------------------------------------------
// 06. ON-DEMAND SERVICES
// ----------------------------------------------------
const serviceFolder = {
  name: "06. On-Demand Services",
  item: [
    req("Create Service - Complete 2BHK Deep Home Cleaning (INR, 4 Hours)", "POST", "/service/create", {
      body: {
        title: "Complete 2BHK Deep Home Cleaning",
        name: "Complete 2BHK Deep Home Cleaning",
        description: "Intensive 4-hour cleaning with machine floor scrubbing, kitchen degreasing, bathroom descaling, and balcony wash.",
        category: "Home Cleaning & Sanitation",
        subcategory: "Deep Kitchen Cleaning",
        price: 2499,
        basePrice: 2499,
        currency: "INR",
        duration: {
          hours: 4,
          minutes: 0
        },
        durationMinutes: 240,
        timeEstimate: "4 Hours",
        priceUnit: "fixed",
        serviceAreas: ["Mumbai", "Navi Mumbai", "Thane", "Indore"],
        images: [
          "https://images.unsplash.com/photo-1581578731548-c64695cc6952"
        ],
        includedFeatures: [
          "Floor machine buffing",
          "Full bathroom descaling",
          "Kitchen chimney degreasing",
          "Eco-friendly sanitization agents"
        ],
        providerId: "{{userId}}"
      },
      testScript: saveIdScript("serviceId"),
      description: "Creates an on-demand home cleaning service with INR (₹) currency and 4 Hours service duration."
    }),
    req("Create Service - Split AC Jet Wash & Gas Charging (INR, 1h 30m)", "POST", "/service/create", {
      body: {
        title: "Split AC Jet Wash & Diagnostic Inspection",
        name: "Split AC Jet Wash & Diagnostic Inspection",
        description: "High pressure foam jet cleaning of indoor cooling coils, outdoor condenser fin wash, and refrigerant gas level check.",
        category: "Appliance Repair & Maintenance",
        subcategory: "Split AC Jet Wash & Gas Charging",
        price: 899,
        basePrice: 899,
        currency: "INR",
        duration: {
          hours: 1,
          minutes: 30
        },
        durationMinutes: 90,
        timeEstimate: "1 Hour 30 Minutes",
        priceUnit: "fixed",
        serviceAreas: ["Mumbai", "Bangalore", "Delhi", "Indore"],
        images: [
          "https://images.unsplash.com/photo-1621905251189-08b45d6a269e"
        ],
        includedFeatures: [
          "Pressure pump foam coil cleaning",
          "Drain pipe block clearance",
          "Operating amp & gas pressure check",
          "30-day post service warranty"
        ],
        providerId: "{{userId}}"
      },
      testScript: saveIdScript("serviceId"),
      description: "Creates AC maintenance service with INR currency and 1 Hour 30 Minutes duration."
    }),
    req("Create Service - Global Consulting / Specialized Repair (USD Currency)", "POST", "/service/create", {
      body: {
        title: "Specialized Appliance Diagnostics & Export Consultation",
        name: "Specialized Appliance Diagnostics & Export Consultation",
        description: "Remote diagnostic consultation and specialized repair planning for imported commercial kitchen appliances.",
        category: "Appliance Repair & Maintenance",
        subcategory: "Consulting",
        price: 49,
        basePrice: 49,
        currency: "USD",
        duration: {
          hours: 1,
          minutes: 15
        },
        durationMinutes: 75,
        timeEstimate: "1 Hour 15 Minutes",
        priceUnit: "fixed",
        serviceAreas: ["Worldwide", "Online"],
        images: [
          "https://images.unsplash.com/photo-1581092160607-ee22621dd758"
        ],
        providerId: "{{userId}}"
      },
      testScript: saveIdScript("serviceId"),
      description: "Creates a service priced in USD ($) currency with 1 Hour 15 Minutes duration."
    }),
    req("Create Service with Provider Weekly Routine Schedule", "POST", "/service/create", {
      body: {
        title: "Premium Sofa & Upholstery Deep Cleaning",
        name: "Premium Sofa & Upholstery Deep Cleaning",
        description: "Fabric extraction cleaning, stain removal treatment, and fabric conditioning.",
        category: "Home Cleaning & Sanitation",
        price: 1499,
        currency: "INR",
        duration: {
          hours: 2,
          minutes: 30
        },
        serviceAreas: ["Mumbai", "Thane"],
        sameTimeForAllDays: true,
        commonHours: {
          startTime: "10:00",
          endTime: "17:00"
        },
        weeklySchedule: [
          { day: "Monday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Tuesday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Wednesday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Thursday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Friday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Saturday", isWorking: false },
          { day: "Sunday", isWorking: false }
        ],
        providerId: "{{userId}}"
      },
      testScript: saveIdScript("serviceId"),
      description: "Demonstrates saving individual service details (currency, duration) alongside provider weekly working schedule."
    }),
    req("Get All Services", "GET", "/service/get-all", {
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "10" },
        { key: "city", value: "Mumbai" },
        { key: "search", value: "cleaning" },
        { key: "status", value: "active" }
      ],
      description: "Searches on-demand services catalog. Each service object includes currency ('INR'/'USD') and duration ({ hours, minutes, totalMinutes })."
    }),
    req("Get Service By ID", "GET", "/service/get/{{serviceId}}", {
      description: "Retrieves service details including currency, duration breakdown, and provider working schedule routine."
    }),
    req("Update Service (Price, Currency to USD, Duration)", "PUT", "/service/update/{{serviceId}}", {
      body: {
        price: 75,
        basePrice: 75,
        currency: "USD",
        duration: {
          hours: 3,
          minutes: 15
        },
        status: "active"
      },
      description: "Updates service price, switches currency between INR and USD, and recalibrates duration."
    }),
    req("Delete Service", "DELETE", "/service/delete/{{serviceId}}", {
      description: "Deletes on-demand service listing."
    })
  ]
};

// ----------------------------------------------------
// 07. BOOKINGS & TECHNICIAN DISPATCH
// ----------------------------------------------------
const bookingFolder = {
  name: "07. Bookings & Technician Dispatch",
  item: [
    req("Create Booking - Online Payment (INR Currency)", "POST", "/booking/create", {
      body: {
        serviceId: "{{serviceId}}",
        scheduledDate: "2026-12-05",
        scheduledTimeSlot: "10:00 AM - 01:00 PM",
        serviceAddress: {
          houseNo: "Flat 402, Sea Green Apts",
          street: "Linking Road",
          landmark: "Opposite Shoppers Stop",
          city: "Mumbai",
          pincode: "400050"
        },
        amount: 2499,
        currency: "INR",
        paymentMode: "online",
        specialInstructions: "Please arrive 10 minutes prior with shoe covers."
      },
      testScript: saveIdScript("bookingId"),
      description: "Books on-demand service appointment with INR (₹) currency, verifying provider working schedule."
    }),
    req("Create Booking - Cash on Delivery (AC Service, INR)", "POST", "/booking/create", {
      body: {
        serviceId: "{{serviceId}}",
        scheduledDate: "2026-12-06",
        scheduledTimeSlot: "02:00 PM - 04:00 PM",
        serviceAddress: {
          houseNo: "Villa 12, Palm Meadows",
          street: "Airport Road",
          landmark: "Near Marriott",
          city: "Indore",
          pincode: "452005"
        },
        amount: 899,
        currency: "INR",
        paymentMode: "cod",
        specialInstructions: "Outdoor condenser unit is located on the 2nd floor balcony."
      },
      testScript: saveIdScript("bookingId"),
      description: "Books technician appointment with COD payment and stores ID in {{bookingId}}."
    }),
    req("Create Booking - USD Currency Service", "POST", "/booking/create", {
      body: {
        serviceId: "{{serviceId}}",
        scheduledDate: "2026-12-07",
        scheduledTimeSlot: "10:00 AM - 11:30 AM",
        amount: 49,
        currency: "USD",
        paymentMode: "online",
        serviceAddress: {
          houseNo: "Online / Remote",
          city: "New York",
          country: "USA"
        },
        specialInstructions: "Consultation via video call link."
      },
      testScript: saveIdScript("bookingId"),
      description: "Creates booking for USD ($) priced service, automatically validating provider availability window."
    }),
    req("Get All Bookings", "GET", "/booking/get-all", {
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "10" },
        { key: "status", value: "pending" }
      ],
      description: "Admin & provider booking queue."
    }),
    req("Get Bookings By User", "GET", "/booking/get-by-user/{{userId}}", {
      description: "Fetches user's booking history."
    }),
    req("Get Booking By ID", "GET", "/booking/{{bookingId}}", {
      description: "Fetches booking breakdown, technician details, and status."
    }),
    req("Update Booking Status & Assign Technician", "PUT", "/booking/update-status/{{bookingId}}", {
      body: {
        status: "confirmed",
        technicianName: "Amit Verma",
        technicianPhone: "9876543233",
        note: "Assigned lead technician for scheduled slot."
      },
      description: "Progresses booking (confirmed, in_progress, completed, cancelled)."
    }),
    req("Cancel Booking", "POST", "/booking/{{bookingId}}/cancel", {
      body: {
        cancellationReason: "Change of schedule by customer."
      },
      description: "Cancels service appointment."
    })
  ]
};

// ----------------------------------------------------
// 08. ORDERS & E-COMMERCE
// ----------------------------------------------------
const orderFolder = {
  name: "08. Orders & E-Commerce",
  item: [
    req("Create Order - Direct Online Payment", "POST", "/order/create", {
      body: {
        listingId: "{{listingId}}",
        shippingAddress: {
          houseNo: "B-201, Sunshine Heights",
          street: "Palm Beach Road",
          landmark: "Near D-Mart",
          city: "Navi Mumbai",
          state: "Maharashtra",
          pincode: "400703"
        },
        paymentMode: "online",
        couponCode: "FESTIVE20"
      },
      testScript: saveIdScript("orderId"),
      description: "Creates an e-commerce order for {{listingId}} and stores ID in {{orderId}}."
    }),
    req("Create Order - Cash on Delivery (COD)", "POST", "/order/create", {
      body: {
        listingId: "{{listingId}}",
        shippingAddress: {
          houseNo: "House 54, Sector 15",
          street: "MG Road",
          landmark: "Metro Gate 2",
          city: "Gurgaon",
          state: "Haryana",
          pincode: "122001"
        },
        paymentMode: "cod"
      },
      testScript: saveIdScript("orderId"),
      description: "Creates COD order for product and stores ID in {{orderId}}."
    }),
    req("Get All Orders", "GET", "/order/get-all", {
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "10" },
        { key: "status", value: "" }
      ],
      description: "Fetches order management records."
    }),
    req("Get Order By ID", "GET", "/order/get/{{orderId}}", {
      description: "Fetches individual order summary, items, payment and courier status."
    }),
    req("Update Order Status", "PUT", "/order/update-status/{{orderId}}", {
      body: {
        status: "confirmed",
        note: "Payment verified, item packed and ready for dispatch."
      },
      description: "Updates lifecycle state (pending, confirmed, dispatched, delivered, cancelled)."
    }),
    req("Update Shipping Tracking Info", "PUT", "/api/v1/orders/{{orderId}}/tracking", {
      body: {
        trackingStatus: "shipped",
        courierPartner: "Blue Dart",
        trackingNumber: "BD982348712",
        trackingUrl: "https://www.bluedart.com/tracking/BD982348712"
      },
      description: "Attaches AWB tracking number and courier tracking link."
    })
  ]
};

// ----------------------------------------------------
// 09. CHAT & REAL-TIME BARGAINING
// ----------------------------------------------------
const chatFolder = {
  name: "09. Chat & Real-Time Bargaining",
  item: [
    req("Create / Open Conversation", "POST", "/api/v1/chat/conversations", {
      body: {
        listingId: "{{listingId}}",
        sellerId: "{{userId}}",
        buyerId: "{{userId}}"
      },
      testScript: saveIdScript("conversationId"),
      description: "Initializes a conversation for {{listingId}} and saves ID to {{conversationId}}."
    }),
    req("Get User Conversations", "GET", "/api/v1/chat/conversations", {
      description: "Returns active conversation threads for authenticated user."
    }),
    req("Get Conversation Messages", "GET", "/api/v1/chat/conversations/{{conversationId}}/messages", {
      query: [{ key: "page", value: "1" }, { key: "limit", value: "30" }],
      description: "Fetches message history and negotiation offers."
    }),
    req("Send Chat Message (Text)", "POST", "/api/v1/chat/conversations/{{conversationId}}/messages", {
      body: {
        text: "Hello! Is this product available for immediate pickup?",
        type: "text"
      },
      testScript: saveIdScript("messageId"),
      description: "Sends chat message to seller and saves message ID in {{messageId}}."
    }),
    req("Send Bargain Price Offer", "POST", "/api/v1/chat/conversations/{{conversationId}}/messages", {
      body: {
        text: "I am ready to purchase today. Would you accept ₹92,000?",
        type: "offer",
        offerAmount: 92000
      },
      testScript: saveIdScript("messageId"),
      description: "Submits formal bargain offer to seller."
    }),
    req("Respond to Bargain Offer", "POST", "/api/v1/chat/messages/{{messageId}}/offer", {
      body: {
        action: "accept",
        counterAmount: 0
      },
      description: "Accept, reject, or counter a price bargain proposal."
    })
  ]
};

// ----------------------------------------------------
// 10. PAYMENTS & TRANSACTIONS
// ----------------------------------------------------
const paymentFolder = {
  name: "10. Payments & Transactions",
  item: [
    req("Initiate Payment - Booking Checkout", "POST", "/api/v1/payments/initiate", {
      body: {
        amount: 2499,
        currency: "INR",
        purpose: "booking",
        referenceId: "{{bookingId}}",
        idempotencyKey: "idem_booking_{{$timestamp}}",
        paymentMode: "mock"
      },
      prerequestScript: ensureBookingIdScript,
      testScript: saveIdScript("transactionId"),
      description: "Creates payment order session for service booking. Automatically injects fallback booking ID if not set."
    }),
    req("Initiate Payment - Order Checkout", "POST", "/api/v1/payments/initiate", {
      body: {
        amount: 94000,
        currency: "INR",
        purpose: "order",
        referenceId: "{{orderId}}",
        idempotencyKey: "idem_order_{{$timestamp}}",
        paymentMode: "mock"
      },
      prerequestScript: ensureOrderIdScript,
      testScript: saveIdScript("transactionId"),
      description: "Creates payment order session for product purchase. Automatically injects fallback order ID if not set."
    }),
    req("Initiate Payment - Featured Listing Promotion", "POST", "/api/v1/payments/initiate", {
      body: {
        amount: 499,
        currency: "INR",
        purpose: "featured_listing",
        referenceId: "{{listingId}}",
        idempotencyKey: "idem_feat_{{$timestamp}}",
        paymentMode: "mock"
      },
      prerequestScript: ensureListingIdScript,
      testScript: saveIdScript("transactionId"),
      description: "Promotes product to top of search results. Automatically injects fallback listing ID if not set."
    }),
    req("Check Payment Status", "GET", "/api/v1/payments/status/{{transactionId}}", {
      description: "Checks whether payment transaction is completed or pending."
    }),
    req("Mock Payment Success (Testing)", "POST", "/api/v1/payments/mock-success", {
      body: {
        transactionId: "{{transactionId}}",
        gatewayPaymentId: "mock_pay_sample_123"
      },
      description: "Simulates instantaneous payment capture in dev environment."
    }),
    req("Gateway Webhook Listener", "POST", "/api/v1/payments/webhook/razorpay", {
      body: {
        event: "payment.captured",
        payload: { payment: { entity: { id: "pay_test_123", amount: 249900, status: "captured" } } }
      },
      description: "Asynchronous webhook receiver for payment gateways."
    }),
    req("Process Payment Refund", "POST", "/api/v1/payments/refund", {
      body: {
        transactionId: "{{transactionId}}",
        refundAmount: 2499,
        reason: "Customer requested cancellation prior to technician dispatch"
      },
      description: "Triggers gateway refund."
    }),
    req("Get All Transactions", "GET", "/transactions/get-all", {
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "20" },
        { key: "status", value: "completed" }
      ],
      description: "Financial transactions audit log."
    })
  ]
};

// ----------------------------------------------------
// 11. REFUNDS & DISPUTES
// ----------------------------------------------------
const refundFolder = {
  name: "11. Refunds & Disputes",
  item: [
    req("Create Refund Request - Damaged Item", "POST", "/api/v1/refunds", {
      body: {
        orderId: "{{orderId}}",
        amount: 2499,
        reason: "Delivered product had screen defect upon unboxing",
        refundMethod: "original_source"
      },
      prerequestScript: ensureOrderIdScript,
      testScript: saveIdScript("refundId"),
      description: "Submits customer refund dispute and saves ID to {{refundId}}."
    }),
    req("Create Refund Request - Booking Service Issue", "POST", "/api/v1/refunds", {
      body: {
        bookingId: "{{bookingId}}",
        amount: 899,
        reason: "Technician failed to arrive at appointed slot",
        refundMethod: "wallet"
      },
      prerequestScript: ensureBookingIdScript,
      testScript: saveIdScript("refundId"),
      description: "Files service refund request to customer wallet."
    }),
    req("Get All Refund Requests", "GET", "/api/v1/refunds", {
      query: [{ key: "status", value: "pending" }, { key: "page", value: "1" }],
      description: "Fetches refund disputes queue."
    }),
    req("Get Refund Details By ID", "GET", "/api/v1/refunds/{{refundId}}", {
      description: "Fetches single refund dispute record."
    }),
    req("Approve Refund", "POST", "/api/v1/refunds/{{refundId}}/approve", {
      body: {
        method: "Original Payment Source",
        adminNotes: "Dispute verified and refund approved by administrator."
      },
      description: "Approves and marks refund processed."
    }),
    req("Reject Refund", "POST", "/api/v1/refunds/{{refundId}}/reject", {
      body: {
        reason: "Item was received intact and working as per courier delivery signoff.",
        adminNotes: "Customer claims could not be verified."
      },
      description: "Rejects refund request."
    }),
    req("Update Refund Admin Notes", "PUT", "/api/v1/refunds/{{refundId}}/notes", {
      body: {
        adminNotes: "Customer submitted photo evidence; forwarded to logistics."
      },
      description: "Appends internal investigation notes to refund."
    })
  ]
};

// ----------------------------------------------------
// 12. TAX & GST SLABS
// ----------------------------------------------------
const taxFolder = {
  name: "12. Tax & GST Slabs",
  item: [
    req("Create Tax Slab - Standard GST 18%", "POST", "/api/v1/taxes", {
      body: {
        taxName: "Standard GST 18%",
        name: "Standard GST 18%",
        taxPercentage: 18,
        value: 18,
        taxValue: 18,
        type: "GST",
        category: "both",
        isActive: true
      },
      testScript: saveIdScript("taxId"),
      description: "Creates GST 18% tax slab and saves ID to {{taxId}}."
    }),
    req("Create Tax Slab - Reduced Goods GST 12%", "POST", "/api/v1/taxes", {
      body: {
        taxName: "Reduced Goods GST 12%",
        name: "Reduced Goods GST 12%",
        taxPercentage: 12,
        value: 12,
        taxValue: 12,
        type: "GST",
        category: "goods",
        isActive: true
      },
      testScript: saveIdScript("taxId"),
      description: "Creates 12% goods bracket."
    }),
    req("Create Tax Slab - Essential Services GST 5%", "POST", "/api/v1/taxes", {
      body: {
        taxName: "Essential Services GST 5%",
        name: "Essential Services GST 5%",
        taxPercentage: 5,
        value: 5,
        taxValue: 5,
        type: "GST",
        category: "services",
        isActive: true
      },
      testScript: saveIdScript("taxId"),
      description: "Creates 5% services bracket."
    }),
    req("Get All Tax Slabs", "GET", "/api/v1/taxes", {
      query: [{ key: "status", value: "active" }],
      description: "Retrieves active tax slabs."
    }),
    req("Get All Tax Slabs (Legacy Route)", "GET", "/tax/get-all", {
      description: "Legacy compatibility route for tax slabs."
    }),
    req("Update Tax Slab", "PUT", "/api/v1/taxes/{{taxId}}", {
      body: {
        taxName: "Standard GST 18% (Revised)",
        name: "Standard GST 18% (Revised)",
        taxPercentage: 18,
        value: 18,
        isActive: true
      },
      description: "Updates tax percentage or state."
    }),
    req("Delete Tax Slab", "DELETE", "/api/v1/taxes/{{taxId}}", {
      description: "Removes tax rule."
    })
  ]
};

// ----------------------------------------------------
// 13. COUPONS & PROMOTIONS
// ----------------------------------------------------
const couponFolder = {
  name: "13. Coupons & Promotions",
  item: [
    req("Create Coupon - Percentage Discount (FESTIVE20)", "POST", "/coupon/create", {
      body: {
        code: "FESTIVE20",
        discountType: "percentage",
        discountValue: 20,
        minOrderAmount: 1000,
        maxDiscount: 500,
        expiryDate: "2026-12-31T23:59:59.000Z",
        usageLimit: 1000,
        status: "active"
      },
      testScript: saveIdScript("couponId"),
      description: "Creates promotional discount voucher and saves ID to {{couponId}}."
    }),
    req("Create Coupon - Flat Cashback (FLAT150)", "POST", "/coupon/create", {
      body: {
        code: "FLAT150",
        discountType: "flat",
        discountValue: 150,
        minOrderAmount: 499,
        maxDiscount: 150,
        expiryDate: "2026-12-31T23:59:59.000Z",
        usageLimit: 2000,
        status: "active"
      },
      testScript: saveIdScript("couponId"),
      description: "Creates flat discount voucher."
    }),
    req("Create Coupon - Welcome Voucher (FIRSTBUY)", "POST", "/coupon/create", {
      body: {
        code: "FIRSTBUY",
        discountType: "percentage",
        discountValue: 15,
        minOrderAmount: 500,
        maxDiscount: 300,
        expiryDate: "2026-12-31T23:59:59.000Z",
        usageLimit: 5000,
        status: "active"
      },
      testScript: saveIdScript("couponId"),
      description: "Creates first order buyer voucher."
    }),
    req("Validate Coupon Code", "POST", "/api/v1/coupons/validate", {
      body: {
        code: "FESTIVE20",
        amount: 2500
      },
      description: "Calculates eligible discount for checkout total."
    }),
    req("Get All Coupons", "GET", "/coupon/get-all", {
      query: [{ key: "status", value: "active" }],
      description: "Lists coupons."
    }),
    req("Get Coupon By ID or Code", "GET", "/coupon/get/FESTIVE20", {
      description: "Fetches coupon details."
    }),
    req("Update Coupon", "PUT", "/coupon/update/{{couponId}}", {
      body: {
        discountValue: 25,
        status: "active"
      },
      description: "Updates coupon constraints."
    }),
    req("Delete Coupon", "DELETE", "/coupon/delete/{{couponId}}", {
      description: "Deactivates coupon."
    })
  ]
};

// ----------------------------------------------------
// 14. WALLETS & DIGITAL LEDGER
// ----------------------------------------------------
const walletFolder = {
  name: "14. Wallets & Digital Ledger",
  item: [
    req("Get All User Wallets", "GET", "/wallets", {
      query: [{ key: "page", value: "1" }, { key: "limit", value: "20" }],
      description: "Admin overview of customer wallet balances."
    }),
    req("Adjust Wallet - Credit Cashback", "POST", "/wallets/adjust", {
      body: {
        userId: "{{userId}}",
        amount: 500,
        action: "credit",
        reason: "Promotional loyalty cashback credit"
      },
      description: "Credits wallet balance."
    }),
    req("Adjust Wallet - Debit Payment", "POST", "/wallets/adjust", {
      body: {
        userId: "{{userId}}",
        amount: 150,
        action: "debit",
        reason: "Deduction for in-app service fee"
      },
      description: "Debits wallet balance."
    }),
    req("Reset All Wallets", "POST", "/wallets/reset-all", {
      description: "Maintenance command to reset wallet ledgers."
    })
  ]
};

// ----------------------------------------------------
// 15. INVOICING & GST COMPLIANCE
// ----------------------------------------------------
const invoiceFolder = {
  name: "15. Invoicing & GST Compliance",
  item: [
    req("Get All Invoices", "GET", "/api/v1/invoices", {
      description: "Fetches tax invoices automatically generated from Orders and Payments ledger."
    }),
    req("Get All Invoices (Compatibility Alias)", "GET", "/invoice", {
      description: "Direct root alias for tax invoices ledger."
    })
  ]
};

// ----------------------------------------------------
// 16. SERVICE PROVIDERS & PROFILES
// ----------------------------------------------------
const providerFolder = {
  name: "16. Service Providers & Profiles",
  item: [
    req("Create / Register Provider Profile", "POST", "/provider/create", {
      body: {
        userId: "{{userId}}",
        businessName: "ProClean Sanitization Experts",
        experienceYears: 7,
        bio: "Certified residential and commercial sanitization specialists operating across Western India.",
        serviceAreas: ["Mumbai", "Navi Mumbai", "Thane", "Pune", "Indore"],
        serviceCategories: ["Home Cleaning & Sanitation", "Appliance Repair & Maintenance"],
        workingHours: "10:00 AM - 05:00 PM",
        sameTimeForAllDays: true,
        timezone: "Asia/Kolkata",
        weeklySchedule: [
          { day: "Monday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Tuesday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Wednesday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Thursday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Friday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Saturday", isWorking: false },
          { day: "Sunday", isWorking: false }
        ],
        isAvailable: true
      },
      testScript: saveIdScript("providerId"),
      description: "Creates service partner profile with 7-day weekly schedule, same-time options, and stores ID in {{providerId}}."
    }),
    req("Get Provider Weekly Availability & Routine", "GET", "/provider/availability", {
      query: [{ key: "userId", value: "{{userId}}" }],
      description: "Fetches provider's configured 7-day working schedule (Mon-Sun), active routine summary, same-time settings, and online status."
    }),
    req("Update Weekly Availability - Same Time for All Working Days", "PUT", "/provider/availability", {
      body: {
        isAvailable: true,
        sameTimeForAllDays: true,
        commonHours: {
          startTime: "10:00",
          endTime: "17:00"
        },
        weeklySchedule: [
          { day: "Monday", isWorking: true },
          { day: "Tuesday", isWorking: true },
          { day: "Wednesday", isWorking: true },
          { day: "Thursday", isWorking: true },
          { day: "Friday", isWorking: true },
          { day: "Saturday", isWorking: false },
          { day: "Sunday", isWorking: false }
        ]
      },
      description: "Applies 'Same time for all working days' (10:00 AM - 05:00 PM) to Monday-Friday; unselected days remain Off."
    }),
    req("Update Weekly Availability - Quick Schedule Preset (Mon - Fri)", "PUT", "/provider/availability", {
      body: {
        preset: "mon_fri",
        commonHours: {
          startTime: "10:00",
          endTime: "17:00"
        }
      },
      description: "Applies the Mon-Fri (10 AM - 5 PM) quick schedule preset. Saturday and Sunday are marked Off."
    }),
    req("Update Weekly Availability - Quick Schedule Preset (All 7 Days)", "PUT", "/provider/availability", {
      body: {
        preset: "all_7_days",
        commonHours: {
          startTime: "09:00",
          endTime: "18:00"
        }
      },
      description: "Applies the All 7 Days quick schedule preset with no mandatory weekly holiday."
    }),
    req("Update Weekly Availability - Custom Individual Daily Hours (Mon to Sun)", "PUT", "/provider/availability", {
      body: {
        sameTimeForAllDays: false,
        weeklySchedule: [
          { day: "Monday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Tuesday", isWorking: true, startTime: "10:00", endTime: "18:00" },
          { day: "Wednesday", isWorking: true, startTime: "10:00", endTime: "16:30" },
          { day: "Thursday", isWorking: true, startTime: "11:00", endTime: "17:00" },
          { day: "Friday", isWorking: true, startTime: "10:00", endTime: "17:00" },
          { day: "Saturday", isWorking: true, startTime: "10:00", endTime: "14:00" },
          { day: "Sunday", isWorking: false, startTime: null, endTime: null }
        ]
      },
      description: "Configures independent working hours for each day, including custom Saturday hours and Sunday off."
    }),
    req("Toggle Provider Online Availability", "PUT", "/provider/availability", {
      body: {
        isAvailable: true,
        userId: "{{userId}}"
      },
      description: "Toggles live dispatch status."
    }),
    req("Get Provider Profile", "GET", "/provider/profile", {
      query: [{ key: "userId", value: "{{userId}}" }],
      description: "Fetches partner verification, ratings, weekly working schedule, routine summary, and active service areas."
    }),
    req("Get All Providers", "GET", "/provider/get-all", {
      query: [{ key: "city", value: "Mumbai" }, { key: "isAvailable", value: "true" }],
      description: "Lists active service professionals."
    })
  ]
};

// ----------------------------------------------------
// 17. PROVIDER KYC VERIFICATION
// ----------------------------------------------------
const kycFolder = {
  name: "17. Provider KYC Verification",
  item: [
    req("Submit KYC - Aadhaar Identification", "POST", "/provider/kyc", {
      body: {
        docType: "Aadhaar",
        docNumber: "987654321098",
        businessName: "ProClean Experts",
        partnerName: "Rajesh Kumar",
        experienceYears: "5",
        phone: "9876543213",
        email: "provider@bigbazaar.com",
        category: "Home Cleaning",
        city: "Mumbai"
      },
      isFormData: true,
      testScript: saveIdScript("kycId"),
      description: "Multipart submission for partner Aadhaar KYC and saves ID to {{kycId}}."
    }),
    req("Submit KYC - Trade License / GST", "POST", "/provider/kyc", {
      body: {
        docType: "Trade License",
        docNumber: "TL-MUM-2026-9812",
        businessName: "Apex Cooling Solutions",
        partnerName: "Sanjay Patel",
        experienceYears: "8",
        phone: "9876543214",
        email: "apex@coolingsolutions.com",
        category: "Appliance Repair",
        city: "Indore"
      },
      isFormData: true,
      testScript: saveIdScript("kycId"),
      description: "Multipart submission for partner commercial business license."
    }),
    req("Get All KYC Submissions", "GET", "/kyc/get-all", {
      query: [{ key: "status", value: "pending_verification" }],
      description: "Admin queue for KYC approvals."
    }),
    req("Review KYC Submission", "PUT", "/kyc/update/{{kycId}}", {
      body: {
        status: "verified",
        rejectionReason: ""
      },
      description: "Admin approves or rejects submitted KYC."
    })
  ]
};

// ----------------------------------------------------
// 18. DYNAMIC SELLER FORMS
// ----------------------------------------------------
const sellerFormFolder = {
  name: "18. Dynamic Seller Forms (12 Categories)",
  item: [
    req("Save Form Schema - Cars & Automobiles", "POST", "/seller-forms", {
      body: {
        category: "Cars",
        title: "Automobile Listing Specifications",
        description: "Mandatory vehicle inspection and engine specifications",
        isActive: true,
        fields: [
          {
            id: "fuel_type",
            key: "fuelType",
            label: "Fuel Type",
            type: "select",
            required: true,
            options: ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"],
            order: 1
          },
          {
            id: "transmission",
            key: "transmission",
            label: "Transmission",
            type: "select",
            required: true,
            options: ["Manual", "Automatic", "DCT", "CVT"],
            order: 2
          },
          {
            id: "km_driven",
            key: "kmDriven",
            label: "Kilometers Driven",
            type: "number",
            required: true,
            order: 3
          },
          {
            id: "owners",
            key: "owners",
            label: "Previous Owners",
            type: "number",
            required: true,
            order: 4
          }
        ]
      },
      testScript: saveIdScript("formId"),
      description: "Configures dynamic listing schema for Cars and stores ID in {{formId}}."
    }),
    req("Save Form Schema - Real Estate Properties", "POST", "/seller-forms", {
      body: {
        category: "Properties",
        title: "Property & Real Estate Specifications",
        description: "BHK layout, carpet area, and furnishing status",
        isActive: true,
        fields: [
          {
            id: "bhk",
            key: "bhk",
            label: "BHK Configuration",
            type: "select",
            required: true,
            options: ["1 BHK", "2 BHK", "3 BHK", "4+ BHK", "Villa", "Plot"],
            order: 1
          },
          {
            id: "carpet_area",
            key: "carpetArea",
            label: "Carpet Area (sq. ft.)",
            type: "number",
            required: true,
            order: 2
          },
          {
            id: "furnishing",
            key: "furnishing",
            label: "Furnishing Status",
            type: "select",
            required: true,
            options: ["Fully Furnished", "Semi-Furnished", "Unfurnished"],
            order: 3
          }
        ]
      },
      testScript: saveIdScript("formId"),
      description: "Configures dynamic schema for Properties."
    }),
    req("Save Form Schema - Smartphones & Mobiles", "POST", "/seller-forms", {
      body: {
        category: "Mobiles",
        title: "Mobile Device Specifications",
        description: "Device brand, storage, and RAM specs",
        isActive: true,
        fields: [
          {
            id: "brand",
            key: "brand",
            label: "Brand",
            type: "select",
            required: true,
            options: ["Apple", "Samsung", "OnePlus", "Xiaomi", "Google"],
            order: 1
          },
          {
            id: "storage",
            key: "storage",
            label: "Internal Storage",
            type: "select",
            required: true,
            options: ["64GB", "128GB", "256GB", "512GB", "1TB"],
            order: 2
          }
        ]
      },
      testScript: saveIdScript("formId"),
      description: "Configures dynamic schema for Mobiles."
    }),
    req("Get All Form Schemas", "GET", "/seller-forms", {
      description: "Returns dynamic form schemas across all 12 categories."
    }),
    req("Find Schema By Category Name", "GET", "/seller-forms/find", {
      query: [{ key: "category", value: "Cars" }],
      description: "Returns exact custom field requirements for Cars."
    }),
    req("Delete Category Form Schema", "DELETE", "/seller-forms/{{formId}}", {
      description: "Removes schema definition."
    })
  ]
};

// ----------------------------------------------------
// 19. BANNERS & HOME SLIDER CMS
// ----------------------------------------------------
const bannerFolder = {
  name: "19. Banners & Home Slider CMS",
  item: [
    req("Create Banner - Home Hero Festive Sale", "POST", "/banner/create", {
      body: {
        title: "Diwali Mega Bumper Sale!",
        subtitle: "Up to 60% off on Certified Laptops & Smartphones",
        imageUrl: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da",
        targetScreen: "Marketplace",
        ctaText: "Shop Deals Now",
        placement: "home_hero",
        order: 1,
        isActive: true
      },
      testScript: saveIdScript("bannerId"),
      description: "Publishes hero slider banner and saves ID to {{bannerId}}."
    }),
    req("Create Banner - On-Demand Services Promo", "POST", "/banner/create", {
      body: {
        title: "Home Sanitization Made Easy",
        subtitle: "Book verified 5-star cleaners starting at ₹499",
        imageUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952",
        targetScreen: "Services",
        ctaText: "Book Service",
        placement: "services",
        order: 2,
        isActive: true
      },
      testScript: saveIdScript("bannerId"),
      description: "Publishes services promotional banner."
    }),
    req("Create Banner - Vehicles Category Spotlight", "POST", "/banner/create", {
      body: {
        title: "Certified Pre-Owned Cars",
        subtitle: "Inspect top sedans & SUVs with 1-year engine warranty",
        imageUrl: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341",
        targetScreen: "Vehicles",
        ctaText: "Browse Cars",
        placement: "marketplace",
        order: 3,
        isActive: true
      },
      testScript: saveIdScript("bannerId"),
      description: "Publishes marketplace category spotlight banner."
    }),
    req("Get All Banners", "GET", "/banner/get-all", {
      query: [{ key: "placement", value: "home_hero" }, { key: "status", value: "active" }],
      description: "Fetches active banners for app hero slider."
    }),
    req("Update Banner", "PUT", "/banner/update/{{bannerId}}", {
      body: {
        title: "Mega Bumper Winter Festival Sale!",
        ctaText: "Shop All Deals",
        isActive: true
      },
      description: "Updates banner text or target link."
    }),
    req("Toggle Banner Active Status", "PUT", "/banner/{{bannerId}}/status", {
      body: { isActive: true },
      description: "Enables or disables banner."
    }),
    req("Reorder Banners", "PUT", "/banner/reorder", {
      body: { bannerIds: ["{{bannerId}}"] },
      description: "Updates display order of banners."
    }),
    req("Track Banner Impression / Click", "POST", "/banner/{{bannerId}}/track", {
      body: { eventType: "click" },
      description: "Analytics event logger (view or click)."
    }),
    req("Delete Banner", "DELETE", "/banner/delete/{{bannerId}}", {
      description: "Removes banner."
    })
  ]
};

// ----------------------------------------------------
// 20. STATIC CMS PAGES & GALLERY
// ----------------------------------------------------
const cmsFolder = {
  name: "20. Static CMS Pages & Gallery",
  item: [
    req("Update Page - Privacy Policy", "PUT", "/cms/pages/privacy-policy", {
      body: {
        title: "Privacy Policy",
        content: "<h2>MyBigBazaar Privacy Policy</h2><p>We take customer data privacy seriously and adhere to strict Indian IT Act guidelines.</p>",
        metaTitle: "Privacy Policy - MyBigBazaar",
        metaDescription: "Read the official privacy and data protection terms."
      },
      description: "Updates Privacy Policy page content."
    }),
    req("Update Page - Terms of Service", "PUT", "/cms/pages/terms-of-service", {
      body: {
        title: "Terms of Service",
        content: "<h2>Platform Terms of Use</h2><p>Guidelines for conducting verified transactions, buyer protection, and fair bargaining.</p>",
        metaTitle: "Terms of Service - MyBigBazaar",
        metaDescription: "Standard buyer, seller, and partner rules."
      },
      description: "Updates Terms of Service."
    }),
    req("Update Page - Trust & Safety Guidelines", "PUT", "/cms/pages/trust-safety", {
      body: {
        title: "Trust & Safety Guidelines",
        content: "<h2>Trust & Safety</h2><p>How we detect fraud, verify seller identities, and protect platform escrows.</p>",
        metaTitle: "Trust & Safety - MyBigBazaar",
        metaDescription: "Safe buying and selling advice."
      },
      description: "Updates Trust & Safety guidelines."
    }),
    req("Get All CMS Pages", "GET", "/cms/pages", {
      description: "Lists policy and informational pages."
    }),
    req("Get CMS Page By Slug", "GET", "/cms/pages/privacy-policy", {
      description: "Fetches content for privacy-policy, terms-of-service, refund-policy, etc."
    }),
    req("Get Gallery Images", "GET", "/cms/gallery", {
      description: "Fetches uploaded media gallery assets."
    }),
    req("Upload Media Images", "POST", "/cms/gallery/upload", {
      body: {
        image: { type: "file" }
      },
      isFormData: true,
      description: "Uploads image assets to server."
    }),
    req("Delete Gallery Image", "DELETE", "/cms/gallery/sample-image.jpg", {
      description: "Removes asset from media gallery."
    })
  ]
};

// ----------------------------------------------------
// 21. CUSTOMER SUPPORT & TICKETS
// ----------------------------------------------------
const supportFolder = {
  name: "21. Customer Support & Tickets",
  item: [
    req("Submit Ticket - Damaged Item Dispute", "POST", "/support/contact", {
      body: {
        name: "Aman Gupta",
        email: "aman@example.com",
        phone: "9876543244",
        subject: "Dispute regarding product delivery condition",
        category: "payment_issue",
        message: "The parcel seal was broken and the device screen was cracked upon arrival.",
        referenceId: "{{orderId}}"
      },
      testScript: saveIdScript("ticketId"),
      description: "Files customer support dispute and stores ID in {{ticketId}}."
    }),
    req("Submit Ticket - Delayed Service Grievance", "POST", "/support/contact", {
      body: {
        name: "Simran Kaur",
        email: "simran@example.com",
        phone: "9876543245",
        subject: "Technician failed to arrive at appointed slot",
        category: "service_complaint",
        message: "Booked deep cleaning for 10 AM, technician has not arrived and phone is unreachable.",
        referenceId: "{{bookingId}}"
      },
      testScript: saveIdScript("ticketId"),
      description: "Files service technician complaint."
    }),
    req("Submit Ticket - Billing & GST Invoice Inquiry", "POST", "/support/contact", {
      body: {
        name: "Vikram Singhania",
        email: "vikram@example.com",
        phone: "9876543246",
        subject: "Inquiry on GST input tax credit invoice",
        category: "general_enquiry",
        message: "Need GSTIN updated on invoice #INV-2026-081.",
        referenceId: "{{invoiceId}}"
      },
      testScript: saveIdScript("ticketId"),
      description: "Files tax invoice inquiry."
    }),
    req("Get Support FAQs", "GET", "/support/faqs", {
      query: [{ key: "category", value: "general" }],
      description: "Returns frequently asked questions."
    }),
    req("Get Ticket Status", "GET", "/support/tickets/{{ticketId}}", {
      description: "Customer status lookup."
    }),
    req("Admin Get All Tickets", "GET", "/support/admin/tickets", {
      query: [{ key: "status", value: "open" }, { key: "page", value: "1" }],
      description: "Helpdesk support agent ticket queue."
    }),
    req("Admin Update Ticket Status", "PUT", "/support/admin/tickets/{{ticketId}}", {
      body: {
        status: "resolved",
        assignedTo: "Support Agent Priya",
        adminNotes: "Contacted courier partner and initiated replacement.",
        resolutionSummary: "Customer issue resolved successfully."
      },
      description: "Resolves helpdesk ticket."
    })
  ]
};

// ----------------------------------------------------
// 22. PUBLIC & LEAD ENQUIRIES
// ----------------------------------------------------
const enquiryFolder = {
  name: "22. Public & Lead Enquiries",
  item: [
    req("Create Enquiry - Franchise & City Expansion", "POST", "/enquiries/create", {
      body: {
        name: "Karan Johar",
        email: "karan@example.com",
        phone: "9876543255",
        city: "Delhi",
        subject: "City Logistics & Franchise Opportunity",
        message: "Interested in setting up an authorized MyBigBazaar fulfillment and inspection hub in South Delhi.",
        source: "web"
      },
      testScript: saveIdScript("enquiryId"),
      description: "Captures business franchise inquiry and saves ID to {{enquiryId}}."
    }),
    req("Create Enquiry - Bulk Corporate Vendor", "POST", "/enquiries/create", {
      body: {
        name: "Sunil Mittal",
        email: "sunil@example.com",
        phone: "9876543256",
        city: "Bangalore",
        subject: "Enterprise Refurbished IT Asset Supply",
        message: "We have over 500 enterprise laptops ready for bulk listing on your platform.",
        source: "web"
      },
      testScript: saveIdScript("enquiryId"),
      description: "Captures corporate bulk vendor partnership inquiry."
    }),
    req("Get All Enquiries", "GET", "/enquiries/get-all", {
      query: [{ key: "status", value: "new" }, { key: "page", value: "1" }],
      description: "CRM lead management list."
    }),
    req("Update Enquiry Status", "PUT", "/enquiries/{{enquiryId}}/status", {
      body: {
        status: "contacted",
        notes: "Executive reached out via phone call."
      },
      description: "Marks lead status."
    })
  ]
};

// ----------------------------------------------------
// 23. CONTENT MODERATION & TRUST & SAFETY
// ----------------------------------------------------
const moderationFolder = {
  name: "23. Content Moderation & Safety",
  item: [
    req("Submit Report - Fraudulent Listing Alert", "POST", "/report/create", {
      body: {
        targetType: "listing",
        targetId: "{{listingId}}",
        reason: "fraud",
        description: "Seller is demanding direct off-platform bank transfer before courier dispatch.",
        evidenceUrls: ["https://images.unsplash.com/photo-1563986768609-322da13575f3"]
      },
      testScript: saveIdScript("reportId"),
      description: "Files fraud report on listing and stores ID in {{reportId}}."
    }),
    req("Submit Report - Prohibited Hazardous Item", "POST", "/report/create", {
      body: {
        targetType: "listing",
        targetId: "{{listingId}}",
        reason: "prohibited_item",
        description: "Item violates community policy regarding hazardous goods.",
        evidenceUrls: []
      },
      testScript: saveIdScript("reportId"),
      description: "Files prohibited item violation report."
    }),
    req("Submit Report - Abusive / Slanderous Review", "POST", "/report/create", {
      body: {
        targetType: "review",
        targetId: "{{reviewId}}",
        reason: "harassment",
        description: "Review contains profane language and competitor slander.",
        evidenceUrls: []
      },
      testScript: saveIdScript("reportId"),
      description: "Files abuse report on a customer review."
    }),
    req("Get Moderation Queue", "GET", "/moderation/get-all", {
      query: [{ key: "status", value: "pending" }],
      description: "Admin safety review queue."
    }),
    req("Resolve Moderation Report", "PUT", "/moderation/reports/{{reportId}}", {
      body: {
        status: "actioned",
        actionTaken: "listing_removed",
        notes: "Confirmed violation of community guidelines."
      },
      description: "Safety team concludes investigation."
    }),
    req("Direct Listing Moderation Action", "PUT", "/moderation/listings/{{listingId}}", {
      body: {
        action: "reject",
        reason: "Counterfeit goods policy violation"
      },
      description: "Instantly approves or removes listing."
    }),
    req("Suspend User Account", "PUT", "/moderation/users/{{userId}}/suspension", {
      body: {
        isSuspended: true,
        suspensionReason: "Multiple fraud reports verified."
      },
      description: "Locks offending user account."
    })
  ]
};

// ----------------------------------------------------
// 24. REVIEWS & RATINGS
// ----------------------------------------------------
const reviewFolder = {
  name: "24. Reviews & Ratings",
  item: [
    req("Submit Review - Product Purchase Experience (5 Stars)", "POST", "/reviews/create", {
      body: {
        targetType: "product",
        targetId: "{{listingId}}",
        rating: 5,
        reviewText: "Outstanding seller! Fast shipping, immaculate packaging, phone was in pristine 100% health condition.",
        userName: "Rohan Sharma",
        images: ["https://images.unsplash.com/photo-1695048133142-1a20484d2569"]
      },
      testScript: saveIdScript("reviewId"),
      description: "Submits 5-star product review and stores ID in {{reviewId}}."
    }),
    req("Submit Review - On-Demand Service (5 Stars)", "POST", "/reviews/create", {
      body: {
        targetType: "service",
        targetId: "{{serviceId}}",
        rating: 5,
        reviewText: "The 2-member cleaning crew was punctual, polite, and left my bathrooms and kitchen sparkling clean!",
        userName: "Pooja Verma",
        images: []
      },
      testScript: saveIdScript("reviewId"),
      description: "Submits 5-star service review and stores ID in {{reviewId}}."
    }),
    req("Submit Review - Verified Seller Rating (4 Stars)", "POST", "/reviews/create", {
      body: {
        targetType: "seller",
        targetId: "{{userId}}",
        rating: 4,
        reviewText: "Very smooth transaction, transparent negotiation and polite communication.",
        userName: "Kavita Rao",
        images: []
      },
      testScript: saveIdScript("reviewId"),
      description: "Submits seller rating."
    }),
    req("Get Reviews By Target", "GET", "/reviews/get-all", {
      query: [
        { key: "targetId", value: "{{listingId}}" },
        { key: "status", value: "Approved" }
      ],
      description: "Fetches verified customer reviews."
    }),
    req("Admin Moderate Review", "PUT", "/reviews/{{reviewId}}/status", {
      body: {
        status: "Approved",
        moderationNotes: "Verified genuine review."
      },
      description: "Approves or suppresses review."
    }),
    req("Delete Review", "DELETE", "/reviews/{{reviewId}}", {
      description: "Removes review."
    })
  ]
};

// ----------------------------------------------------
// 25. IN-APP NOTIFICATIONS
// ----------------------------------------------------
const notificationFolder = {
  name: "25. In-App Notifications",
  item: [
    req("Admin Broadcast - Weekend Flash Sale", "POST", "/notifications/broadcast", {
      body: {
        title: "Weekend Flash Sale Live!",
        message: "Enjoy up to 25% off across all verified electronics and refurbished devices today.",
        targetRole: "all",
        actionUrl: "/marketplace"
      },
      testScript: saveIdScript("notificationId"),
      description: "Sends push notification to all users and saves ID in {{notificationId}}."
    }),
    req("Admin Broadcast - Partner Surge Alert", "POST", "/notifications/broadcast", {
      body: {
        title: "High Demand Surge in Your City",
        message: "Earn 1.5x commission on home cleaning slots completed this weekend.",
        targetRole: "provider",
        actionUrl: "/partner-dashboard"
      },
      testScript: saveIdScript("notificationId"),
      description: "Sends targeted notification to service partners."
    }),
    req("Get User Notifications", "GET", "/notifications", {
      query: [{ key: "page", value: "1" }, { key: "limit", value: "20" }],
      description: "Returns activity notifications for authenticated user."
    }),
    req("Get Unread Notifications Count", "GET", "/notifications/unread-count", {
      description: "Quick badge count of unread notifications."
    }),
    req("Mark Single Notification As Read", "PUT", "/notifications/{{notificationId}}/read", {
      description: "Marks individual notification read."
    }),
    req("Mark All Notifications As Read", "PUT", "/notifications/read-all", {
      description: "Clears unread badge count for user."
    }),
    req("Delete Notification", "DELETE", "/notifications/{{notificationId}}", {
      description: "Dismisses notification."
    })
  ]
};

// ----------------------------------------------------
// 26. USER PREFERENCES & LOCATION
// ----------------------------------------------------
const userPrefFolder = {
  name: "26. User Preferences & Location",
  item: [
    req("Get User Saved Location", "GET", "/api/v1/user/location", {
      description: "Returns default shipping/service location."
    }),
    req("Save Device Push Notification Permission & FCM Token", "POST", "/api/v1/user/notification-permission", {
      body: {
        granted: true,
        pushToken: "fcm_live_device_token_xyz987654321_abc"
      },
      description: "Registers Firebase/APNS device token for push notifications."
    }),
    req("Update User Geolocation & Preferred City", "PUT", "/auth/me", {
      body: {
        city: "Indore",
        state: "Madhya Pradesh",
        pincode: "452010"
      },
      description: "Updates user's preferred city and location settings."
    })
  ]
};

collection.item = [
  systemFolder,
  authFolder,
  adminFolder,
  categoryFolder,
  listingFolder,
  serviceCategoryFolder,
  serviceFolder,
  bookingFolder,
  orderFolder,
  chatFolder,
  paymentFolder,
  refundFolder,
  taxFolder,
  couponFolder,
  walletFolder,
  invoiceFolder,
  providerFolder,
  kycFolder,
  sellerFormFolder,
  bannerFolder,
  cmsFolder,
  supportFolder,
  enquiryFolder,
  moderationFolder,
  reviewFolder,
  notificationFolder,
  userPrefFolder
];

const outputPath = path.resolve('postman_collection.json');
fs.writeFileSync(outputPath, JSON.stringify(collection, null, 2), 'utf-8');
console.log(`Successfully generated Postman Collection at: ${outputPath}`);
console.log(`Total Modules: ${collection.item.length}`);
let totalEndpoints = 0;
collection.item.forEach(folder => { totalEndpoints += folder.item.length; });
console.log(`Total Endpoints: ${totalEndpoints}`);
