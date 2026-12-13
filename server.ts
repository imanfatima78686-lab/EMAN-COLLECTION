import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import {
  CATEGORY_LABELS,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
} from './server/defaultData.ts';
import type {
  CategorySlug,
  CustomerOrder,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  Product,
  StoreSettings,
} from './src/types/store.ts';

interface AdminCredential {
  salt: string;
  hash: string;
}

interface StoreDatabase {
  products: Product[];
  orders: CustomerOrder[];
  settings: StoreSettings;
  adminCredential?: AdminCredential;
}

const PORT = 3000;
const ADVANCE_DELIVERY_FEE = 250;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const VALID_CATEGORIES = new Set<Exclude<CategorySlug, 'all'>>([
  'bags',
  'cosmetics',
  'artificial-jewellery',
  'watches',
  'ladies-dress',
]);

const VALID_STATUSES = new Set<OrderStatus>([
  'Pending Payment Verification',
  'Confirmed',
  'Dispatched',
  'Delivered',
]);

const VALID_PAYMENT_METHODS = new Set<PaymentMethod>(['JazzCash', 'EasyPaisa']);

function ensureStoreFile(): StoreDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initial: StoreDatabase = {
      products: DEFAULT_PRODUCTS,
      orders: [],
      settings: DEFAULT_STORE_SETTINGS,
    };
    writeStoreFile(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
    return {
      products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_PRODUCTS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      settings: parsed.settings
        ? { ...DEFAULT_STORE_SETTINGS, ...parsed.settings }
        : DEFAULT_STORE_SETTINGS,
      adminCredential: parsed.adminCredential,
    };
  } catch {
    const fallback: StoreDatabase = {
      products: DEFAULT_PRODUCTS,
      orders: [],
      settings: DEFAULT_STORE_SETTINGS,
    };
    writeStoreFile(fallback);
    return fallback;
  }
}

function writeStoreFile(db: StoreDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, STORE_FILE);
}

function hashPasscode(passcode: string, saltHex?: string): AdminCredential {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyScryptPasscode(passcode: string, cred: AdminCredential): boolean {
  const derived = crypto.scryptSync(passcode, cred.salt, 64);
  const stored = Buffer.from(cred.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function verifyEnvPasscode(passcode: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(passcode).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function sanitizeImageInput(input: unknown): string | undefined {
  if (typeof input !== 'string') return undefined;
  const trimmed = input.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('/src/assets/images/')) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    if (trimmed.length > 4_000_000) {
      throw new Error('Image exceeds maximum 3MB size.');
    }
    return trimmed;
  }
  if (/^https:\/\//i.test(trimmed)) {
    return trimmed;
  }
  throw new Error('Invalid image format. Please upload a PNG, JPG, or WebP image.');
}

function getEnvPasscode(): string {
  return process.env.ADMIN_PASSCODE ? process.env.ADMIN_PASSCODE.trim() : '';
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

async function startServer() {
  ensureStoreFile();

  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // Public Store Endpoint (Products + Store Payment/WhatsApp Settings)
  app.get('/api/store', (_req, res) => {
    const db = ensureStoreFile();
    res.json({
      products: db.products,
      settings: db.settings,
    });
  });

  // Public Order Creation Endpoint (Server-authoritative pricing + Rs. 250 advance delivery)
  app.post('/api/orders', (req, res) => {
    const db = ensureStoreFile();
    const body = req.body as Record<string, unknown>;

    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const address = typeof body.address === 'string' ? body.address.trim() : '';
    const paymentMethod = body.paymentMethod as PaymentMethod;
    const transactionId = typeof body.transactionId === 'string' ? body.transactionId.trim() : '';

    if (!customerName || customerName.length < 2 || customerName.length > 100) {
      res.status(400).json({ error: 'Please enter a valid full name.' });
      return;
    }
    if (!phone || phone.length < 7 || phone.length > 30) {
      res.status(400).json({ error: 'Please enter a valid Pakistan mobile/WhatsApp number.' });
      return;
    }
    if (!city || city.length > 80) {
      res.status(400).json({ error: 'Please select a delivery city in Pakistan.' });
      return;
    }
    if (!address || address.length < 5 || address.length > 300) {
      res.status(400).json({ error: 'Please enter your complete street address.' });
      return;
    }
    if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
      res.status(400).json({ error: 'Select JazzCash or EasyPaisa for the Rs. 250 advance.' });
      return;
    }

    let paymentScreenshot: string | undefined;
    try {
      paymentScreenshot = sanitizeImageInput(body.paymentScreenshot);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
      return;
    }

    if (!paymentScreenshot && transactionId.length < 4) {
      res.status(400).json({
        error: 'Please upload your Rs. 250 payment screenshot or enter a valid Transaction ID.',
      });
      return;
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    const snapshots: OrderItemSnapshot[] = [];
    for (const raw of rawItems) {
      if (!raw || typeof raw !== 'object') continue;
      const itemObj = raw as Record<string, unknown>;
      const productId = typeof itemObj.productId === 'string' ? itemObj.productId : '';
      const variant = typeof itemObj.variant === 'string' ? itemObj.variant.slice(0, 60) : 'Standard';
      const qty = typeof itemObj.quantity === 'number' ? Math.floor(itemObj.quantity) : 0;

      if (!productId || qty < 1 || qty > 50) {
        res.status(400).json({ error: 'Invalid cart item quantity.' });
        return;
      }

      const product = db.products.find((p) => p.id === productId);
      if (!product) {
        res.status(400).json({ error: 'One or more products are no longer available.' });
        return;
      }
      if (!product.inStock) {
        res.status(400).json({ error: `"${product.title}" is currently out of stock.` });
        return;
      }

      snapshots.push({
        productId: product.id,
        title: product.title,
        variant,
        unitPrice: product.price,
        quantity: qty,
        lineTotal: product.price * qty,
      });
    }

    if (snapshots.length === 0) {
      res.status(400).json({ error: 'No valid items in order.' });
      return;
    }

    const subtotal = snapshots.reduce((sum, item) => sum + item.lineTotal, 0);
    const deliveryFee = ADVANCE_DELIVERY_FEE;
    const totalAmount = subtotal + deliveryFee;

    const order: CustomerOrder = {
      id: crypto.randomUUID(),
      orderRef: `EC-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      customerName,
      phone,
      city,
      address,
      paymentMethod,
      transactionId: transactionId || 'Screenshot Attached',
      paymentScreenshot,
      items: snapshots,
      subtotal,
      deliveryFee,
      totalAmount,
      codRemaining: subtotal,
      status: 'Pending Payment Verification',
    };

    db.orders.unshift(order);
    writeStoreFile(db);

    res.status(201).json({ order });
  });

  // Admin Auth Status
  app.get('/api/admin/auth/status', (req, res) => {
    const db = ensureStoreFile();
    const envPass = getEnvPasscode();
    const mode = envPass || db.adminCredential ? 'login' : 'setup';

    const authHeader = req.headers.authorization;
    const authenticated =
      typeof authHeader === 'string' &&
      authHeader.startsWith('Bearer ') &&
      verifySessionToken(authHeader.slice('Bearer '.length).trim());

    res.json({ mode, authenticated });
  });

  // First-Run Admin Setup (only active when ADMIN_PASSCODE env is unset AND no credential saved)
  app.post('/api/admin/auth/setup', (req, res) => {
    const db = ensureStoreFile();
    if (getEnvPasscode() || db.adminCredential) {
      res.status(409).json({ error: 'Admin passcode is already configured. Please sign in.' });
      return;
    }

    const passcode =
      typeof (req.body as Record<string, unknown>)?.passcode === 'string'
        ? ((req.body as Record<string, unknown>).passcode as string).trim()
        : '';

    if (passcode.length < 6 || passcode.length > 100) {
      res.status(400).json({ error: 'Passcode must be at least 6 characters.' });
      return;
    }

    db.adminCredential = hashPasscode(passcode);
    writeStoreFile(db);

    const token = createSessionToken();
    res.status(201).json({ token });
  });

  // Admin Login
  app.post('/api/admin/auth/login', (req, res) => {
    const db = ensureStoreFile();
    const passcode =
      typeof (req.body as Record<string, unknown>)?.passcode === 'string'
        ? ((req.body as Record<string, unknown>).passcode as string).trim()
        : '';

    if (!passcode) {
      res.status(400).json({ error: 'Please enter the admin passcode.' });
      return;
    }

    const envPass = getEnvPasscode();
    let valid = false;

    if (envPass) {
      valid = verifyEnvPasscode(passcode, envPass);
    } else if (db.adminCredential) {
      valid = verifyScryptPasscode(passcode, db.adminCredential);
    } else {
      res.status(400).json({ error: 'Admin setup required first.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }

    const token = createSessionToken();
    res.json({ token });
  });

  // Admin Orders List
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    const db = ensureStoreFile();
    res.json({ orders: db.orders });
  });

  // Admin Order Status Update
  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const db = ensureStoreFile();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const status = (req.body as Record<string, unknown>)?.status as OrderStatus;
    if (!VALID_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    order.status = status;
    writeStoreFile(db);
    res.json({ order });
  });

  // Admin Add Product
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const db = ensureStoreFile();
    const body = req.body as Record<string, unknown>;

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const category = body.category as Exclude<CategorySlug, 'all'>;
    const price = Number(body.price);
    const originalPriceRaw = body.originalPrice ? Number(body.originalPrice) : undefined;
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const isNew = Boolean(body.isNew);
    const isSpecialOffer = Boolean(body.isSpecialOffer);
    const inStock = body.inStock !== false;

    if (!title || title.length > 120) {
      res.status(400).json({ error: 'Product title is required.' });
      return;
    }
    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Please select a valid category.' });
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Please enter a valid PKR price.' });
      return;
    }

    let originalPrice: number | undefined;
    let discountPercent: number | undefined;
    if (originalPriceRaw && Number.isFinite(originalPriceRaw) && originalPriceRaw > price) {
      originalPrice = Math.round(originalPriceRaw);
      discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);
    }

    let image: string | undefined;
    try {
      image = sanitizeImageInput(body.image);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
      return;
    }

    const variants = Array.isArray(body.variants)
      ? body.variants
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .map((v) => v.trim().slice(0, 40))
      : undefined;

    const newProduct: Product = {
      id: `ec-${crypto.randomBytes(4).toString('hex')}`,
      title,
      category,
      categoryLabel: CATEGORY_LABELS[category],
      price: Math.round(price),
      originalPrice,
      discountPercent,
      isNew,
      isSpecialOffer,
      image,
      artwork: !image ? 'bridal-clutch' : undefined,
      description:
        description ||
        'Curated signature piece from Eman Collection with nationwide delivery across Pakistan.',
      variants: variants && variants.length > 0 ? variants : ['Standard'],
      inStock,
    };

    db.products.unshift(newProduct);
    writeStoreFile(db);
    res.status(201).json({ product: newProduct });
  });

  // Admin Update Product
  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = ensureStoreFile();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const existing = db.products[idx];
    const body = req.body as Record<string, unknown>;

    const title = typeof body.title === 'string' ? body.title.trim() : existing.title;
    const category = VALID_CATEGORIES.has(body.category as Exclude<CategorySlug, 'all'>)
      ? (body.category as Exclude<CategorySlug, 'all'>)
      : existing.category;
    const price = body.price !== undefined ? Number(body.price) : existing.price;

    if (!title || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Invalid product title or price.' });
      return;
    }

    let originalPrice: number | undefined = existing.originalPrice;
    let discountPercent: number | undefined = existing.discountPercent;
    if (body.originalPrice !== undefined) {
      const origNum = Number(body.originalPrice);
      if (Number.isFinite(origNum) && origNum > price) {
        originalPrice = Math.round(origNum);
        discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);
      } else {
        originalPrice = undefined;
        discountPercent = undefined;
      }
    } else if (originalPrice && originalPrice > price) {
      discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);
    } else {
      originalPrice = undefined;
      discountPercent = undefined;
    }

    let image = existing.image;
    if (body.image !== undefined) {
      try {
        image = sanitizeImageInput(body.image);
      } catch (err) {
        res.status(400).json({ error: (err as Error).message });
        return;
      }
    }

    const updated: Product = {
      ...existing,
      title,
      category,
      categoryLabel: CATEGORY_LABELS[category],
      price: Math.round(price),
      originalPrice,
      discountPercent,
      description:
        typeof body.description === 'string' && body.description.trim()
          ? body.description.trim()
          : existing.description,
      isNew: body.isNew !== undefined ? Boolean(body.isNew) : existing.isNew,
      isSpecialOffer:
        body.isSpecialOffer !== undefined
          ? Boolean(body.isSpecialOffer)
          : existing.isSpecialOffer,
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : existing.inStock,
      image,
    };

    db.products[idx] = updated;
    writeStoreFile(db);
    res.json({ product: updated });
  });

  // Admin Delete Product
  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = ensureStoreFile();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== req.params.id);
    if (db.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    writeStoreFile(db);
    res.json({ ok: true });
  });

  // Admin Update Store Settings (WhatsApp, JazzCash, EasyPaisa)
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const db = ensureStoreFile();
    const body = req.body as Record<string, unknown>;

    const whatsappNumber =
      typeof body.whatsappNumber === 'string'
        ? body.whatsappNumber.replace(/[^\d+]/g, '').slice(0, 20)
        : db.settings.whatsappNumber;
    const jazzCashNumber =
      typeof body.jazzCashNumber === 'string'
        ? body.jazzCashNumber.trim().slice(0, 30)
        : db.settings.jazzCashNumber;
    const jazzCashTitle =
      typeof body.jazzCashTitle === 'string'
        ? body.jazzCashTitle.trim().slice(0, 80)
        : db.settings.jazzCashTitle;
    const easyPaisaNumber =
      typeof body.easyPaisaNumber === 'string'
        ? body.easyPaisaNumber.trim().slice(0, 30)
        : db.settings.easyPaisaNumber;
    const easyPaisaTitle =
      typeof body.easyPaisaTitle === 'string'
        ? body.easyPaisaTitle.trim().slice(0, 80)
        : db.settings.easyPaisaTitle;

    if (!whatsappNumber || !jazzCashNumber || !jazzCashTitle || !easyPaisaNumber || !easyPaisaTitle) {
      res.status(400).json({ error: 'All payment and WhatsApp fields are required.' });
      return;
    }

    db.settings = {
      whatsappNumber,
      jazzCashNumber,
      jazzCashTitle,
      easyPaisaNumber,
      easyPaisaTitle,
    };
    writeStoreFile(db);
    res.json({ settings: db.settings });
  });

  // Vite Dev Middleware or Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Eman Collection server running on http://localhost:${PORT}`);
  });
}

startServer();
