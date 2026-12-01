import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import type {
  ChannelDispatchResult,
  DeliverySlot,
  NotificationChannelConfig,
  NotificationDispatchStatus,
  OrderLineItem,
  OrderRecord,
  Product,
  StoreConfigMeta,
} from './src/types.ts';

const BUSINESS_NAME = 'SRI PERIYANAYAGI AMMAN IDLI AND DOSA MAAVU';
const BUSINESS_PHONE = '9360011560';
const FREE_DELIVERY_THRESHOLD = 150;
const STANDARD_DELIVERY_FEE = 20;
const DELIVERY_SLOTS: DeliverySlot[] = [
  'Morning (6:00 AM - 9:00 AM)',
  'Evening (4:30 PM - 7:30 PM)',
];

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

interface OwnerAuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface PersistedStore {
  products: Product[];
  orders: OrderRecord[];
  ownerAuth: OwnerAuthRecord | null;
}

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'fresh-idli-maavu',
    name: 'Signature Idli Maavu',
    tamilSubtitle: 'Soft & Pillow-Fluffy Idli Batter',
    category: 'idli',
    description:
      'Slow stone-ground using aged Salem parboiled idli rice and premium whole white urad dal in a calibrated ratio for cloud-soft, spongy idlis every single morning.',
    ingredients: 'Aged Parboiled Idli Rice · Whole White Urad Dal · Fenugreek · RO Purified Water',
    shelfLife: 'Up to 4 days refrigerated (2°C – 5°C)',
    imageUrl: '/src/assets/images/product_idli_maavu_1796124003997.jpg',
    variants: [
      { id: 'idli-500g', label: '500 g Pack', weightGrams: 500, price: 15, servingsHint: 'Makes ~12–14 soft idlis' },
      { id: 'idli-1kg', label: '1 kg Family Pack', weightGrams: 1000, price: 30, servingsHint: 'Makes ~25–28 soft idlis' },
      { id: 'idli-2kg', label: '2 kg Value Pack', weightGrams: 2000, price: 60, servingsHint: 'Makes ~50–55 soft idlis' },
      { id: 'idli-5kg', label: '5 kg Catering Tub', weightGrams: 5000, price: 150, servingsHint: 'Ideal for events & bulk orders' },
    ],
  },
  {
    id: 'crispy-dosa-maavu',
    name: 'Golden Crispy Dosa Maavu',
    tamilSubtitle: 'Lacy Golden Roast & Uttapam Batter',
    category: 'dosa',
    description:
      'Finely milled with raw ponni rice, parboiled rice, chana dal, and roasted fenugreek seeds for effortless spreading, rich golden caramelization, and crisp edges.',
    ingredients: 'Raw & Parboiled Rice · White Urad Dal · Bengal Gram · Fenugreek · RO Water',
    shelfLife: 'Up to 5 days refrigerated (2°C – 5°C)',
    imageUrl: '/src/assets/images/product_dosa_maavu_1796124004233.jpg',
    variants: [
      { id: 'dosa-500g', label: '500 g Pack', weightGrams: 500, price: 38, servingsHint: 'Makes ~10–12 crisp dosas' },
      { id: 'dosa-1kg', label: '1 kg Family Pack', weightGrams: 1000, price: 70, servingsHint: 'Makes ~22–24 crisp dosas' },
      { id: 'dosa-2kg', label: '2 kg Value Pack', weightGrams: 2000, price: 135, servingsHint: 'Makes ~44–48 crisp dosas' },
      { id: 'dosa-5kg', label: '5 kg Catering Tub', weightGrams: 5000, price: 320, servingsHint: 'Hotel & bulk event grade' },
    ],
  },
  {
    id: 'millet-dosa-maavu',
    name: 'Multi-Millet & Ragi Batter',
    tamilSubtitle: 'High-Fiber Nutritious Morning Batter',
    category: 'millet',
    description:
      'Stone-ground blend of finger millet (ragi), foxtail millet, and white urad dal. Naturally fermented for light digestion, crisp texture, and wholesome daily nutrition.',
    ingredients: 'Finger Millet (Ragi) · Foxtail Millet · White Urad Dal · Fenugreek · RO Water',
    shelfLife: 'Up to 3 days refrigerated (2°C – 5°C)',
    imageUrl: '/src/assets/images/product_millet_batter_1796124006082.jpg',
    variants: [
      { id: 'millet-500g', label: '500 g Pack', weightGrams: 500, price: 48, servingsHint: 'Makes ~10–12 millet dosas' },
      { id: 'millet-1kg', label: '1 kg Family Pack', weightGrams: 1000, price: 90, servingsHint: 'Makes ~20–24 millet dosas' },
      { id: 'millet-2kg', label: '2 kg Value Pack', weightGrams: 2000, price: 175, servingsHint: 'Makes ~42–46 millet dosas' },
    ],
  },
];

function ensureStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PersistedStore = {
      products: DEFAULT_PRODUCTS,
      orders: [],
      ownerAuth: null,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : DEFAULT_PRODUCTS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      ownerAuth: parsed.ownerAuth ?? null,
    };
  } catch {
    return {
      products: DEFAULT_PRODUCTS,
      orders: [],
      ownerAuth: null,
    };
  }
}

let store: PersistedStore = ensureStore();

function saveStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

// Active owner bearer tokens in memory (2-hour TTL)
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const activeSessions = new Map<string, number>();

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  const expiresAt = activeSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function extractBearerToken(req: Request): string | undefined {
  const auth = req.header('authorization');
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  next();
}

function constantTimeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasscodeScrypt(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function verifyClaimedPasscode(passcode: string, auth: OwnerAuthRecord): boolean {
  const candidateHex = hashPasscodeScrypt(passcode, auth.salt);
  const candidateBuf = Buffer.from(candidateHex, 'hex');
  const storedBuf = Buffer.from(auth.hash, 'hex');
  if (candidateBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, storedBuf);
}

function isSafeExternalWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname === '0.0.0.0' ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function getNotificationConfigs(): NotificationChannelConfig[] {
  const telegramReady = Boolean(
    process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim()
  );
  const webhookReady = Boolean(
    process.env.OWNER_WEBHOOK_URL?.trim() &&
      isSafeExternalWebhookUrl(process.env.OWNER_WEBHOOK_URL.trim())
  );
  const resendReady = Boolean(
    process.env.RESEND_API_KEY?.trim() && process.env.OWNER_EMAIL?.trim()
  );

  return [
    {
      id: 'telegram',
      label: 'Telegram Bot Instant Alert',
      configured: telegramReady,
      requiredEnvVars: ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'],
      setupSummary:
        'Create a bot with @BotFather on Telegram, obtain your numeric Chat ID, and set both secrets in environment settings.',
    },
    {
      id: 'webhook',
      label: 'Webhook / WhatsApp Bridge (Make, Zapier, n8n, Slack)',
      configured: webhookReady,
      requiredEnvVars: ['OWNER_WEBHOOK_URL'],
      setupSummary:
        'Connect an HTTPS webhook URL from Make, Zapier, n8n, or a WhatsApp Business API bridge to receive JSON payloads on every new order.',
    },
    {
      id: 'resend',
      label: 'Resend Email Order Alert',
      configured: resendReady,
      requiredEnvVars: ['RESEND_API_KEY', 'OWNER_EMAIL'],
      setupSummary:
        'Add your Resend API key and owner email address to receive formatted order receipts automatically.',
    },
  ];
}

function formatOrderPlainMessage(order: OrderRecord): string {
  const lines = [
    `NEW ORDER — ${BUSINESS_NAME}`,
    `Order ID: ${order.orderId}`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    `Delivery Slot: ${order.deliverySlot}`,
    `Address: ${order.deliveryAddress}`,
    '',
    'Items:',
    ...order.items.map(
      (item) => `- ${item.productName} (${item.variantLabel}) x ${item.quantity} = Rs. ${item.lineTotal}`
    ),
    '',
    `Subtotal: Rs. ${order.subtotal}`,
    `Delivery Fee: ${order.deliveryFee === 0 ? 'FREE' : `Rs. ${order.deliveryFee}`}`,
    `Total Payable: Rs. ${order.totalAmount}`,
  ];
  if (order.notes) {
    lines.push(`Notes: ${order.notes}`);
  }
  return lines.join('\n');
}

async function dispatchOwnerNotifications(order: OrderRecord): Promise<NotificationDispatchStatus> {
  const channels: ChannelDispatchResult[] = [];
  const messageText = formatOrderPlainMessage(order);

  // 1. Telegram Bot API
  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (tgToken && tgChatId) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${encodeURIComponent(tgToken)}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: messageText,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (response.ok) {
        channels.push({
          id: 'telegram',
          label: 'Telegram Bot',
          status: 'sent',
          detail: 'Owner notified via Telegram.',
        });
      } else {
        channels.push({
          id: 'telegram',
          label: 'Telegram Bot',
          status: 'failed',
          detail: `Telegram API returned status ${response.status}.`,
        });
      }
    } catch {
      channels.push({
        id: 'telegram',
        label: 'Telegram Bot',
        status: 'failed',
        detail: 'Network timeout or unreachable Telegram API.',
      });
    }
  } else {
    channels.push({
      id: 'telegram',
      label: 'Telegram Bot',
      status: 'not_configured',
      detail: 'TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are not set.',
    });
  }

  // 2. Custom Webhook
  const webhookUrl = process.env.OWNER_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    if (!isSafeExternalWebhookUrl(webhookUrl)) {
      channels.push({
        id: 'webhook',
        label: 'Webhook',
        status: 'failed',
        detail: 'OWNER_WEBHOOK_URL must be a public http(s) URL.',
      });
    } else {
      try {
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'order.created',
            business: BUSINESS_NAME,
            businessPhone: BUSINESS_PHONE,
            text: messageText,
            order,
          }),
          signal: AbortSignal.timeout(6000),
        });
        if (response.ok) {
          channels.push({
            id: 'webhook',
            label: 'Webhook',
            status: 'sent',
            detail: 'Order payload delivered to configured webhook.',
          });
        } else {
          channels.push({
            id: 'webhook',
            label: 'Webhook',
            status: 'failed',
            detail: `Webhook endpoint returned status ${response.status}.`,
          });
        }
      } catch {
        channels.push({
          id: 'webhook',
          label: 'Webhook',
          status: 'failed',
          detail: 'Webhook endpoint failed or timed out.',
        });
      }
    }
  } else {
    channels.push({
      id: 'webhook',
      label: 'Webhook',
      status: 'not_configured',
      detail: 'OWNER_WEBHOOK_URL is not set.',
    });
  }

  // 3. Resend Email
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const ownerEmail = process.env.OWNER_EMAIL?.trim();
  if (resendKey && ownerEmail) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: 'Sri Periyanayagi Amman Orders <onboarding@resend.dev>',
          to: [ownerEmail],
          subject: `New Batter Order ${order.orderId} — Rs. ${order.totalAmount}`,
          text: messageText,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (response.ok) {
        channels.push({
          id: 'resend',
          label: 'Email (Resend)',
          status: 'sent',
          detail: `Order email sent to ${ownerEmail}.`,
        });
      } else {
        channels.push({
          id: 'resend',
          label: 'Email (Resend)',
          status: 'failed',
          detail: `Resend API returned status ${response.status}.`,
        });
      }
    } catch {
      channels.push({
        id: 'resend',
        label: 'Email (Resend)',
        status: 'failed',
        detail: 'Resend API request failed or timed out.',
      });
    }
  } else {
    channels.push({
      id: 'resend',
      label: 'Email (Resend)',
      status: 'not_configured',
      detail: 'RESEND_API_KEY and OWNER_EMAIL are not set.',
    });
  }

  const configuredChannelsCount = channels.filter((c) => c.status !== 'not_configured').length;
  const delivered = channels.some((c) => c.status === 'sent');

  return {
    delivered,
    configuredChannelsCount,
    channels,
  };
}

function normalizeIndianPhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return digits;
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits.slice(2);
  }
  return null;
}

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = http.createServer(app);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public catalog & store metadata
  app.get('/api/products', (_req: Request, res: Response) => {
    const meta: StoreConfigMeta = {
      businessName: BUSINESS_NAME,
      contactNumber: BUSINESS_PHONE,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
      deliveryFee: STANDARD_DELIVERY_FEE,
      deliverySlots: DELIVERY_SLOTS,
    };
    res.json({ products: store.products, meta });
  });

  // Notification integration configuration status (never exposes secrets)
  app.get('/api/notifications/status', (_req: Request, res: Response) => {
    const configs = getNotificationConfigs();
    res.json({
      anyConfigured: configs.some((c) => c.configured),
      channels: configs,
    });
  });

  // Owner auth status
  app.get('/api/owner/status', (req: Request, res: Response) => {
    const envPasscodeSet = Boolean(process.env.OWNER_PASSCODE?.trim());
    const token = extractBearerToken(req);
    res.json({
      envPasscodeSet,
      hasClaimedPasscode: Boolean(store.ownerAuth),
      authenticated: isTokenValid(token),
    });
  });

  // One-time claim owner passcode if OWNER_PASSCODE env var is unset
  app.post('/api/owner/claim', (req: Request, res: Response) => {
    if (process.env.OWNER_PASSCODE?.trim()) {
      res.status(403).json({ error: 'Passcode is already managed by server environment configuration.' });
      return;
    }
    if (store.ownerAuth) {
      res.status(403).json({ error: 'Owner passcode has already been claimed. Please sign in.' });
      return;
    }
    const rawPasscode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (rawPasscode.length < 6 || rawPasscode.length > 64) {
      res.status(400).json({ error: 'Passcode must be between 6 and 64 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscodeScrypt(rawPasscode, salt);
    store.ownerAuth = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    saveStore();
    const token = createSessionToken();
    res.status(201).json({ token });
  });

  // Owner login
  app.post('/api/owner/login', (req: Request, res: Response) => {
    const rawPasscode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!rawPasscode) {
      res.status(400).json({ error: 'Please enter the owner passcode.' });
      return;
    }

    const envPasscode = process.env.OWNER_PASSCODE?.trim();
    if (envPasscode) {
      if (!constantTimeCompareStrings(rawPasscode, envPasscode)) {
        res.status(401).json({ error: 'Incorrect owner passcode.' });
        return;
      }
      res.json({ token: createSessionToken() });
      return;
    }

    if (!store.ownerAuth) {
      res.status(400).json({ error: 'No owner passcode set yet. Please claim your owner passcode first.' });
      return;
    }

    if (!verifyClaimedPasscode(rawPasscode, store.ownerAuth)) {
      res.status(401).json({ error: 'Incorrect owner passcode.' });
      return;
    }
    res.json({ token: createSessionToken() });
  });

  // Owner update prices for a product
  app.put('/api/products/:id/prices', requireOwnerAuth, (req: Request, res: Response) => {
    const productId = String(req.params.id || '');
    const product = store.products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const updates = req.body?.variants;
    if (!Array.isArray(updates) || updates.length === 0) {
      res.status(400).json({ error: 'Variant price updates are required.' });
      return;
    }

    const nextVariants = product.variants.map((variant) => {
      const match = updates.find(
        (u: unknown) => typeof u === 'object' && u !== null && (u as { id?: unknown }).id === variant.id
      ) as { price?: unknown } | undefined;
      if (!match) return variant;

      const parsedPrice = Number(match.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 5 || parsedPrice > 10000) {
        throw new Error(`Invalid price for ${variant.label}. Must be between Rs. 5 and Rs. 10,000.`);
      }
      return {
        ...variant,
        price: Math.round(parsedPrice),
      };
    });

    try {
      product.variants = nextVariants;
      saveStore();
      res.json({ product });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid price update.' });
    }
  });

  // Catch invalid price throw from map cleanly
  app.use('/api/products/:id/prices', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid price update.' });
  });

  // Owner view recent orders
  app.get('/api/orders', requireOwnerAuth, (_req: Request, res: Response) => {
    res.json({ orders: store.orders.slice(0, 50) });
  });

  // Customer submits a new order
  app.post('/api/orders', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const customerName = typeof body?.customerName === 'string' ? body.customerName.trim() : '';
    const normalizedPhone = normalizeIndianPhone(body?.customerPhone);
    const deliveryAddress = typeof body?.deliveryAddress === 'string' ? body.deliveryAddress.trim() : '';
    const deliverySlotRaw = typeof body?.deliverySlot === 'string' ? body.deliverySlot.trim() : '';
    const notes = typeof body?.notes === 'string' ? body.notes.trim().slice(0, 300) : '';
    const rawItems = Array.isArray(body?.items) ? body.items : [];

    if (customerName.length < 2 || customerName.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2 to 80 characters).' });
      return;
    }
    if (!normalizedPhone) {
      res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (deliveryAddress.length < 8 || deliveryAddress.length > 320) {
      res.status(400).json({ error: 'Please enter a complete delivery address with landmark or door number.' });
      return;
    }
    if (!DELIVERY_SLOTS.includes(deliverySlotRaw as DeliverySlot)) {
      res.status(400).json({ error: 'Please select a valid delivery time slot.' });
      return;
    }
    if (rawItems.length === 0 || rawItems.length > 20) {
      res.status(400).json({ error: 'Please select at least one batter packet to order.' });
      return;
    }

    const lineItems: OrderLineItem[] = [];
    for (const rawItem of rawItems) {
      if (typeof rawItem !== 'object' || rawItem === null) {
        res.status(400).json({ error: 'Invalid item format.' });
        return;
      }
      const { productId, variantId, quantity } = rawItem as {
        productId?: unknown;
        variantId?: unknown;
        quantity?: unknown;
      };
      const qty = Number(quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
        res.status(400).json({ error: 'Packet quantity must be a whole number between 1 and 50.' });
        return;
      }
      const product = store.products.find((p) => p.id === productId);
      const variant = product?.variants.find((v) => v.id === variantId);
      if (!product || !variant) {
        res.status(400).json({ error: 'Selected product or packet size was not found.' });
        return;
      }
      lineItems.push({
        productId: product.id,
        productName: product.name,
        variantId: variant.id,
        variantLabel: variant.label,
        unitPrice: variant.price,
        quantity: qty,
        lineTotal: variant.price * qty,
      });
    }

    const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    const totalAmount = subtotal + deliveryFee;

    const orderSequence = 1001 + store.orders.length;
    const orderId = `BM-${new Date().getFullYear()}-${orderSequence}`;

    const pendingOrder: OrderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      customerName,
      customerPhone: normalizedPhone,
      deliveryAddress,
      deliverySlot: deliverySlotRaw as DeliverySlot,
      notes,
      items: lineItems,
      subtotal,
      deliveryFee,
      totalAmount,
      notificationStatus: {
        delivered: false,
        configuredChannelsCount: 0,
        channels: [],
      },
    };

    const notificationStatus = await dispatchOwnerNotifications(pendingOrder);
    pendingOrder.notificationStatus = notificationStatus;

    store.orders.unshift(pendingOrder);
    if (store.orders.length > 200) {
      store.orders = store.orders.slice(0, 200);
    }
    saveStore();

    res.status(201).json({
      order: pendingOrder,
      notificationStatus,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Sri Periyanayagi Amman Idli and Dosa Maavu server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
