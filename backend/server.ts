import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { db, JWT_SECRET, USERS } from './db.js';
import { authenticateToken, requireRole, AuthenticatedRequest } from './authMiddleware.js';
import { Customer, Product, Challan, ChallanItem, StockLog, UserRole } from '../frontend/src/types.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ==========================================
// 1. AUTHENTICATION REST APIS
// ==========================================

// Predefined Manager Credentials
const VALID_CREDENTIALS: Record<string, { password: string; userId: string }> = {
  'prakshithareddy@gmail.com': { password: 'prakshithareddy1020', userId: 'usr_admin' },
  'rohit@gmail.com': { password: 'rohit1020', userId: 'usr_sales' },
  'maneesha@gmail.com': { password: 'maneesha1020', userId: 'usr_wh' },
  'arjun@gmail.com': { password: 'arjun1020', userId: 'usr_acc' },
};

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  const cleanEmail = (email || '').trim().toLowerCase();
  const creds = VALID_CREDENTIALS[cleanEmail];

  if (!creds || creds.password !== password) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const user = USERS.find((u) => u.id === creds.userId);
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });

  res.json({
    token,
    user,
    message: 'Authentication successful',
  });
});

// GET /api/auth/me
app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

// GET /api/auth/roles (List quick test logins)
app.get('/api/auth/demo-users', (req, res) => {
  res.json({ users: USERS });
});

// ==========================================
// 2. CUSTOMER CRM REST APIS
// ==========================================

// GET /api/customers
app.get('/api/customers', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { q, status, type, page = '1', limit = '10' } = req.query;

  let result = [...db.customers];

  // Search filter
  if (q && typeof q === 'string') {
    const query = q.toLowerCase();
    result = result.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.mobile.toLowerCase().includes(query) ||
        c.businessName.toLowerCase().includes(query)
    );
  }

  // Status filter
  if (status && typeof status === 'string' && status !== 'All') {
    result = result.filter((c) => c.status === status);
  }

  // Customer Type filter
  if (type && typeof type === 'string' && type !== 'All') {
    result = result.filter((c) => c.customerType === type);
  }

  const pageNum = parseInt(page as string, 10) || 1;
  const limitNum = parseInt(limit as string, 10) || 10;
  const total = result.length;
  const startIndex = (pageNum - 1) * limitNum;
  const paginated = result.slice(startIndex, startIndex + limitNum);

  res.json({
    customers: paginated,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

// GET /api/customers/:id
app.get('/api/customers/:id', authenticateToken, (req: AuthenticatedRequest, res) => {
  const customer = db.customers.find((c) => c.id === req.params.id);
  if (!customer) {
    res.status(404).json({ error: 'Customer not found' });
    return;
  }
  res.json({ customer });
});

// POST /api/customers (Sales or Admin)
app.post('/api/customers', authenticateToken, requireRole(['Sales', 'Admin']), (req: AuthenticatedRequest, res) => {
  const { name, mobile, email, businessName, gstNumber, customerType, address, status, followUpDate, notes } = req.body;

  if (!name || !mobile || !email || !businessName || !customerType || !address) {
    res.status(400).json({
      error: 'Validation Error: Missing required fields (name, mobile, email, businessName, customerType, address)',
    });
    return;
  }

  const newCustomer: Customer = {
    id: `cust_${Date.now()}`,
    name,
    mobile,
    email,
    businessName,
    gstNumber: gstNumber || '',
    customerType: customerType || 'Retail',
    address,
    status: status || 'Lead',
    followUpDate: followUpDate || '',
    notes: notes || '',
    followUps: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.customers.unshift(newCustomer);
  res.status(201).json({ customer: newCustomer, message: 'Customer created successfully' });
});

// PUT /api/customers/:id
app.put('/api/customers/:id', authenticateToken, requireRole(['Sales', 'Admin']), (req: AuthenticatedRequest, res) => {
  const index = db.customers.findIndex((c) => c.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Customer not found' });
    return;
  }

  const existing = db.customers[index];
  const updated: Customer = {
    ...existing,
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  db.customers[index] = updated;
  res.json({ customer: updated, message: 'Customer updated successfully' });
});

// POST /api/customers/:id/followups
app.post('/api/customers/:id/followups', authenticateToken, requireRole(['Sales', 'Admin']), (req: AuthenticatedRequest, res) => {
  const customer = db.customers.find((c) => c.id === req.params.id);
  if (!customer) {
    res.status(404).json({ error: 'Customer not found' });
    return;
  }

  const { note, followUpDate } = req.body;
  if (!note) {
    res.status(400).json({ error: 'Validation Error: Note text is required for follow-up' });
    return;
  }

  const newFollowUp = {
    id: `fup_${Date.now()}`,
    note,
    followUpDate: followUpDate || customer.followUpDate,
    createdBy: req.user!.id,
    createdByName: req.user!.name,
    createdAt: new Date().toISOString(),
  };

  customer.followUps.unshift(newFollowUp);
  if (followUpDate) {
    customer.followUpDate = followUpDate;
  }
  customer.updatedAt = new Date().toISOString();

  res.status(201).json({ customer, followUp: newFollowUp, message: 'Follow-up note added' });
});

// ==========================================
// 3. PRODUCT & INVENTORY REST APIS
// ==========================================

// GET /api/products
app.get('/api/products', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { q, category, lowStock, page = '1', limit = '10' } = req.query;

  let result = [...db.products];

  if (q && typeof q === 'string') {
    const query = q.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.location.toLowerCase().includes(query)
    );
  }

  if (category && typeof category === 'string' && category !== 'All') {
    result = result.filter((p) => p.category === category);
  }

  if (lowStock === 'true') {
    result = result.filter((p) => p.currentStock <= p.minStockAlert);
  }

  const lowStockCount = db.products.filter((p) => p.currentStock <= p.minStockAlert).length;

  const pageNum = parseInt(page as string, 10) || 1;
  const limitNum = parseInt(limit as string, 10) || 10;
  const total = result.length;
  const startIndex = (pageNum - 1) * limitNum;
  const paginated = result.slice(startIndex, startIndex + limitNum);

  res.json({
    products: paginated,
    total,
    lowStockCount,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

// GET /api/products/:id
app.get('/api/products/:id', authenticateToken, (req: AuthenticatedRequest, res) => {
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.json({ product });
});

// POST /api/products (Warehouse or Admin)
app.post('/api/products', authenticateToken, requireRole(['Warehouse', 'Admin']), (req: AuthenticatedRequest, res) => {
  const { name, sku, category, unitPrice, currentStock, minStockAlert, location, description } = req.body;

  if (!name || !sku || !category || unitPrice === undefined || currentStock === undefined) {
    res.status(400).json({
      error: 'Validation Error: Missing required product fields (name, sku, category, unitPrice, currentStock)',
    });
    return;
  }

  // Check duplicate SKU
  if (db.products.some((p) => p.sku.toLowerCase() === sku.toLowerCase())) {
    res.status(400).json({ error: `Validation Error: Product SKU '${sku}' already exists` });
    return;
  }

  const newProduct: Product = {
    id: `prod_${Date.now()}`,
    name,
    sku: sku.toUpperCase(),
    category,
    unitPrice: Number(unitPrice),
    currentStock: Number(currentStock),
    minStockAlert: Number(minStockAlert || 5),
    location: location || 'Main Warehouse',
    description: description || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.products.unshift(newProduct);

  // Log initial stock IN
  if (newProduct.currentStock > 0) {
    db.logStockMovement(
      newProduct.id,
      newProduct.name,
      newProduct.sku,
      newProduct.currentStock,
      'IN',
      'Initial Product Intake',
      req.user!.id,
      req.user!.name
    );
  }

  res.status(201).json({ product: newProduct, message: 'Product created successfully' });
});

// PUT /api/products/:id
app.put('/api/products/:id', authenticateToken, requireRole(['Warehouse', 'Admin']), (req: AuthenticatedRequest, res) => {
  const index = db.products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const existing = db.products[index];
  const updated: Product = {
    ...existing,
    ...req.body,
    unitPrice: req.body.unitPrice !== undefined ? Number(req.body.unitPrice) : existing.unitPrice,
    minStockAlert: req.body.minStockAlert !== undefined ? Number(req.body.minStockAlert) : existing.minStockAlert,
    updatedAt: new Date().toISOString(),
  };

  db.products[index] = updated;
  res.json({ product: updated, message: 'Product updated successfully' });
});

// POST /api/products/:id/stock (Manual stock adjustment)
app.post('/api/products/:id/stock', authenticateToken, requireRole(['Warehouse', 'Admin']), (req: AuthenticatedRequest, res) => {
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const { quantityChanged, movementType, reason } = req.body;
  const qty = Number(quantityChanged);

  if (!qty || qty <= 0 || !['IN', 'OUT'].includes(movementType) || !reason) {
    res.status(400).json({
      error: 'Validation Error: Required fields: quantityChanged (> 0), movementType ("IN" or "OUT"), and reason',
    });
    return;
  }

  if (movementType === 'OUT' && product.currentStock < qty) {
    res.status(400).json({
      error: `Insufficient Stock Error: Cannot deduct ${qty} units. Current stock for '${product.name}' is only ${product.currentStock}. Stock cannot go negative.`,
    });
    return;
  }

  if (movementType === 'IN') {
    product.currentStock += qty;
  } else {
    product.currentStock -= qty;
  }

  product.updatedAt = new Date().toISOString();

  const log = db.logStockMovement(
    product.id,
    product.name,
    product.sku,
    qty,
    movementType,
    reason,
    req.user!.id,
    req.user!.name
  );

  res.json({
    product,
    log,
    message: `Stock adjusted successfully. New stock: ${product.currentStock}`,
  });
});

// ==========================================
// 4. SALES CHALLAN REST APIS
// ==========================================

// GET /api/challans
app.get('/api/challans', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { q, status, page = '1', limit = '10' } = req.query;

  let result = [...db.challans];

  if (q && typeof q === 'string') {
    const query = q.toLowerCase();
    result = result.filter(
      (ch) =>
        ch.challanNumber.toLowerCase().includes(query) ||
        ch.customerSnapshot.name.toLowerCase().includes(query) ||
        ch.customerSnapshot.businessName.toLowerCase().includes(query)
    );
  }

  if (status && typeof status === 'string' && status !== 'All') {
    result = result.filter((ch) => ch.status === status);
  }

  const pageNum = parseInt(page as string, 10) || 1;
  const limitNum = parseInt(limit as string, 10) || 10;
  const total = result.length;
  const startIndex = (pageNum - 1) * limitNum;
  const paginated = result.slice(startIndex, startIndex + limitNum);

  res.json({
    challans: paginated,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

// GET /api/challans/:id
app.get('/api/challans/:id', authenticateToken, (req: AuthenticatedRequest, res) => {
  const challan = db.challans.find((c) => c.id === req.params.id);
  if (!challan) {
    res.status(404).json({ error: 'Sales Challan not found' });
    return;
  }
  res.json({ challan });
});

// POST /api/challans (Sales or Admin)
app.post('/api/challans', authenticateToken, requireRole(['Sales', 'Admin']), (req: AuthenticatedRequest, res) => {
  const { customerId, items, status = 'Draft', notes } = req.body;

  if (!customerId || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Validation Error: Customer ID and at least one item are required' });
    return;
  }

  const customer = db.customers.find((c) => c.id === customerId);
  if (!customer) {
    res.status(404).json({ error: `Customer with ID '${customerId}' not found` });
    return;
  }

  // Validate items & build snapshot
  const snapshotItems: ChallanItem[] = [];
  let totalQuantity = 0;
  let totalAmount = 0;

  for (const item of items) {
    const product = db.products.find((p) => p.id === item.productId);
    if (!product) {
      res.status(400).json({ error: `Product with ID '${item.productId}' not found` });
      return;
    }

    const qty = Number(item.quantity);
    if (isNaN(qty) || qty <= 0) {
      res.status(400).json({ error: `Invalid quantity for product '${product.name}'` });
      return;
    }

    // CRITICAL BUSINESS LOGIC: If confirming, verify stock availability before making any state mutations
    if (status === 'Confirmed' && product.currentStock < qty) {
      res.status(400).json({
        error: `Insufficient Stock Error: Product '${product.name}' (SKU: ${product.sku}) has only ${product.currentStock} units available in stock, but ${qty} units were requested in this challan. Stock cannot go negative!`,
      });
      return;
    }

    const subtotal = product.unitPrice * qty;
    snapshotItems.push({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      unitPrice: product.unitPrice,
      quantity: qty,
      subtotal,
    });

    totalQuantity += qty;
    totalAmount += subtotal;
  }

  const challanNumber = db.generateChallanNumber();

  // If Confirmed, reduce stock and record audit log for each product
  if (status === 'Confirmed') {
    for (const item of snapshotItems) {
      const product = db.products.find((p) => p.id === item.productId)!;
      product.currentStock -= item.quantity;
      product.updatedAt = new Date().toISOString();

      db.logStockMovement(
        product.id,
        product.name,
        product.sku,
        item.quantity,
        'OUT',
        `Sales Challan #${challanNumber} Dispatch`,
        req.user!.id,
        req.user!.name
      );
    }
  }

  const newChallan: Challan = {
    id: `chl_${Date.now()}`,
    challanNumber,
    customerId,
    customerSnapshot: {
      id: customer.id,
      name: customer.name,
      businessName: customer.businessName,
      mobile: customer.mobile,
      email: customer.email,
      address: customer.address,
      gstNumber: customer.gstNumber,
    },
    items: snapshotItems,
    totalQuantity,
    totalAmount,
    status: status as 'Draft' | 'Confirmed',
    notes: notes || '',
    createdBy: req.user!.id,
    createdByName: req.user!.name,
    createdAt: new Date().toISOString(),
    confirmedAt: status === 'Confirmed' ? new Date().toISOString() : undefined,
  };

  db.challans.unshift(newChallan);

  res.status(201).json({
    challan: newChallan,
    message: `Sales Challan #${challanNumber} created successfully as ${status}`,
  });
});

// PATCH /api/challans/:id/status (Confirm or Cancel existing challan)
app.patch('/api/challans/:id/status', authenticateToken, requireRole(['Sales', 'Warehouse', 'Admin']), (req: AuthenticatedRequest, res) => {
  const challan = db.challans.find((c) => c.id === req.params.id);
  if (!challan) {
    res.status(404).json({ error: 'Challan not found' });
    return;
  }

  const { status } = req.body;
  if (!['Confirmed', 'Cancelled'].includes(status)) {
    res.status(400).json({ error: 'Status must be either "Confirmed" or "Cancelled"' });
    return;
  }

  if (challan.status === status) {
    res.status(400).json({ error: `Challan is already marked as ${status}` });
    return;
  }

  // Transition: Draft -> Confirmed
  if (challan.status === 'Draft' && status === 'Confirmed') {
    // 1. Check stock for ALL items first
    for (const item of challan.items) {
      const product = db.products.find((p) => p.id === item.productId);
      const availableStock = product ? product.currentStock : 0;
      if (availableStock < item.quantity) {
        res.status(400).json({
          error: `Insufficient Stock Error: Cannot confirm Challan #${challan.challanNumber}. Item '${item.productName}' requires ${item.quantity} units, but only ${availableStock} units exist in stock!`,
        });
        return;
      }
    }

    // 2. Reduce stock & create logs
    for (const item of challan.items) {
      const product = db.products.find((p) => p.id === item.productId)!;
      product.currentStock -= item.quantity;
      product.updatedAt = new Date().toISOString();

      db.logStockMovement(
        product.id,
        product.name,
        product.sku,
        item.quantity,
        'OUT',
        `Sales Challan #${challan.challanNumber} Dispatch`,
        req.user!.id,
        req.user!.name
      );
    }

    challan.status = 'Confirmed';
    challan.confirmedAt = new Date().toISOString();
  }

  // Transition: Confirmed -> Cancelled (Restore stock!)
  else if (challan.status === 'Confirmed' && status === 'Cancelled') {
    for (const item of challan.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (product) {
        product.currentStock += item.quantity;
        product.updatedAt = new Date().toISOString();

        db.logStockMovement(
          product.id,
          product.name,
          product.sku,
          item.quantity,
          'IN',
          `Restoration from Cancelled Challan #${challan.challanNumber}`,
          req.user!.id,
          req.user!.name
        );
      }
    }

    challan.status = 'Cancelled';
    challan.cancelledAt = new Date().toISOString();
  } else {
    challan.status = status;
  }

  res.json({
    challan,
    message: `Challan #${challan.challanNumber} status updated to ${status}`,
  });
});

// ==========================================
// 5. STOCK LOGS & DASHBOARD STATS
// ==========================================

// GET /api/stock-logs
app.get('/api/stock-logs', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { q, movementType, page = '1', limit = '15' } = req.query;

  let result = [...db.stockLogs];

  if (q && typeof q === 'string') {
    const query = q.toLowerCase();
    result = result.filter(
      (log) =>
        log.productName.toLowerCase().includes(query) ||
        log.sku.toLowerCase().includes(query) ||
        log.reason.toLowerCase().includes(query) ||
        log.createdByName.toLowerCase().includes(query)
    );
  }

  if (movementType && typeof movementType === 'string' && movementType !== 'All') {
    result = result.filter((log) => log.movementType === movementType);
  }

  const pageNum = parseInt(page as string, 10) || 1;
  const limitNum = parseInt(limit as string, 10) || 15;
  const total = result.length;
  const startIndex = (pageNum - 1) * limitNum;
  const paginated = result.slice(startIndex, startIndex + limitNum);

  res.json({
    logs: paginated,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

// GET /api/dashboard/stats
app.get('/api/dashboard/stats', authenticateToken, (req: AuthenticatedRequest, res) => {
  const totalCustomers = db.customers.length;
  const activeLeads = db.customers.filter((c) => c.status === 'Lead').length;
  const totalProducts = db.products.length;
  const lowStockCount = db.products.filter((p) => p.currentStock <= p.minStockAlert).length;
  const draftChallans = db.challans.filter((c) => c.status === 'Draft').length;
  const confirmedChallans = db.challans.filter((c) => c.status === 'Confirmed').length;

  const totalRevenue = db.challans
    .filter((c) => c.status === 'Confirmed')
    .reduce((sum, c) => sum + c.totalAmount, 0);

  res.json({
    totalCustomers,
    activeLeads,
    totalProducts,
    lowStockCount,
    draftChallans,
    confirmedChallans,
    totalRevenue,
    recentStockMovements: db.stockLogs.slice(0, 5),
    recentChallans: db.challans.slice(0, 5),
  });
});

// GET /api/docs/postman-collection
app.get('/api/docs/postman-collection', (req, res) => {
  const collection = {
    info: {
      name: 'Mini ERP + CRM Operations Portal API',
      description: 'REST API collection for Mini ERP wholesale management assignment',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    item: [
      {
        name: 'Authentication',
        item: [
          {
            name: 'Login (Admin)',
            request: {
              method: 'POST',
              header: [{ key: 'Content-Type', value: 'application/json' }],
              body: { mode: 'raw', raw: JSON.stringify({ email: 'admin@wholesale.com', role: 'Admin' }) },
              url: { raw: '{{baseUrl}}/api/auth/login' },
            },
          },
          {
            name: 'Get Current User',
            request: {
              method: 'GET',
              header: [{ key: 'Authorization', value: 'Bearer {{token}}' }],
              url: { raw: '{{baseUrl}}/api/auth/me' },
            },
          },
        ],
      },
      {
        name: 'Customers CRM',
        item: [
          {
            name: 'Get Customers List',
            request: {
              method: 'GET',
              header: [{ key: 'Authorization', value: 'Bearer {{token}}' }],
              url: { raw: '{{baseUrl}}/api/customers?status=Active' },
            },
          },
          {
            name: 'Create Customer',
            request: {
              method: 'POST',
              header: [
                { key: 'Authorization', value: 'Bearer {{token}}' },
                { key: 'Content-Type', value: 'application/json' },
              ],
              body: {
                mode: 'raw',
                raw: JSON.stringify({
                  name: 'Prakash Enterprise',
                  mobile: '+91 91111 22222',
                  email: 'contact@prakashenterprise.com',
                  businessName: 'Prakash Enterprise Ltd',
                  customerType: 'Wholesale',
                  address: '101 Trade Tower, Pune, MH',
                  status: 'Lead',
                  notes: 'Inquired about power tools',
                }),
              },
              url: { raw: '{{baseUrl}}/api/customers' },
            },
          },
        ],
      },
      {
        name: 'Products & Inventory',
        item: [
          {
            name: 'Get Products',
            request: {
              method: 'GET',
              header: [{ key: 'Authorization', value: 'Bearer {{token}}' }],
              url: { raw: '{{baseUrl}}/api/products?lowStock=false' },
            },
          },
          {
            name: 'Manual Stock Adjustment',
            request: {
              method: 'POST',
              header: [
                { key: 'Authorization', value: 'Bearer {{token}}' },
                { key: 'Content-Type', value: 'application/json' },
              ],
              body: {
                mode: 'raw',
                raw: JSON.stringify({
                  quantityChanged: 20,
                  movementType: 'IN',
                  reason: 'Monthly Restock Order PO-808',
                }),
              },
              url: { raw: '{{baseUrl}}/api/products/prod_1/stock' },
            },
          },
        ],
      },
      {
        name: 'Sales Challans',
        item: [
          {
            name: 'Create Confirmed Challan (Validates Stock)',
            request: {
              method: 'POST',
              header: [
                { key: 'Authorization', value: 'Bearer {{token}}' },
                { key: 'Content-Type', value: 'application/json' },
              ],
              body: {
                mode: 'raw',
                raw: JSON.stringify({
                  customerId: 'cust_101',
                  status: 'Confirmed',
                  items: [{ productId: 'prod_1', quantity: 2 }],
                  notes: 'Expedited courier shipping',
                }),
              },
              url: { raw: '{{baseUrl}}/api/challans' },
            },
          },
        ],
      },
    ],
  };

  res.json(collection);
});

// ==========================================
// VITE MIDDLEWARE & STATIC SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mini ERP Express server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
