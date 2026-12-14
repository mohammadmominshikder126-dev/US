import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import { INITIAL_ARTICLES, VISIT_LINKS } from './src/data/newsData';
import { CategoryKey, ImageAssetKey, NewsArticle, VisitorStats } from './src/types/news';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Confined server-side data storage path
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'news-store.json');
if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store file path configuration');
}

// Ephemeral in-memory session signing secret fallback if SESSION_SECRET is unset
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const VALID_CATEGORIES = new Set<Exclude<CategoryKey, 'Home'>>([
  'National News',
  'World',
  'Business',
  'Technology',
  'Science',
  'Health',
  'Sports',
  'Entertainment',
  'Opinion',
]);

const VALID_IMAGES = new Set<ImageAssetKey>([
  'hero-gaza',
  'business-economy',
  'tech-chatgpt',
  'sports-argentina',
  'us-flag',
  'zelensky-briefing',
  'nextearn-kevin',
  'nextearn-poster',
  'google-play-launch',
  'nextearn-app',
  'amancio-ortega',
  'us-flag-official',
  'svg-market-chart',
  'svg-climate-globe',
  'svg-copa-final',
  'svg-science-lab',
  'svg-health-wellness',
  'svg-entertainment-stage',
]);

interface AdminCredential {
  salt: string;
  hash: string;
}

interface ServerStore {
  articles: NewsArticle[];
  visitorStats: VisitorStats & { dayKey: string };
  adminCredential: AdminCredential | null;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getNowLabel(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function createInitialStore(): ServerStore {
  return {
    articles: INITIAL_ARTICLES,
    visitorStats: {
      totalVisits: 14820,
      todayVisits: 342,
      articleViews: 39410,
      lastVisitAt: getNowLabel(),
      dayKey: getTodayKey(),
    },
    adminCredential: null,
  };
}

function loadStore(): ServerStore {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<ServerStore>;
      if (Array.isArray(parsed.articles) && parsed.articles.length > 0 && parsed.visitorStats) {
        return {
          articles: parsed.articles,
          visitorStats: {
            totalVisits: Number(parsed.visitorStats.totalVisits) || 14820,
            todayVisits: Number(parsed.visitorStats.todayVisits) || 342,
            articleViews: Number(parsed.visitorStats.articleViews) || 39410,
            lastVisitAt: parsed.visitorStats.lastVisitAt || getNowLabel(),
            dayKey: parsed.visitorStats.dayKey || getTodayKey(),
          },
          adminCredential: parsed.adminCredential || null,
        };
      }
    }
  } catch (err) {
    console.error('Failed to read store, falling back to defaults:', err);
  }
  const initial = createInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(nextStore: ServerStore): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = path.resolve(DATA_DIR, `news-store.${process.pid}.tmp`);
  if (!tempPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp store path');
  }
  fs.writeFileSync(tempPath, JSON.stringify(nextStore, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_FILE);
}

let store: ServerStore = loadStore();

// Helper: Validate http/https URLs strictly
function sanitizeHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL format');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are allowed');
  }
  return parsed.toString();
}

function validateArticlePayload(
  body: Record<string, unknown>,
  existing?: NewsArticle
): NewsArticle {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
  if (title.length < 3 || title.length > 260) {
    throw new Error('Headline must be between 3 and 260 characters.');
  }
  if (summary.length < 3 || summary.length > 700) {
    throw new Error('Summary must be between 3 and 700 characters.');
  }

  let content: string[] = [];
  if (Array.isArray(body.content)) {
    content = body.content
      .filter((p): p is string => typeof p === 'string')
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 40)
      .map((p) => p.slice(0, 5000));
  }
  if (content.length === 0) {
    content = [summary];
  }

  const rawCategory = body.category;
  const category: Exclude<CategoryKey, 'Home'> =
    typeof rawCategory === 'string' && VALID_CATEGORIES.has(rawCategory as Exclude<CategoryKey, 'Home'>)
      ? (rawCategory as Exclude<CategoryKey, 'Home'>)
      : existing?.category || 'National News';

  const rawImage = body.image;
  const image: ImageAssetKey =
    typeof rawImage === 'string' && VALID_IMAGES.has(rawImage as ImageAssetKey)
      ? (rawImage as ImageAssetKey)
      : existing?.image || 'us-flag-official';

  const customImageUrl = sanitizeHttpUrl(body.customImageUrl);
  const sourceUrl = sanitizeHttpUrl(body.sourceUrl) ?? (existing ? existing.sourceUrl : VISIT_LINKS.defaultPost);

  const date =
    typeof body.date === 'string' && body.date.trim()
      ? body.date.trim().slice(0, 40)
      : existing?.date ||
        new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

  const time =
    typeof body.time === 'string' && body.time.trim()
      ? body.time.trim().slice(0, 40)
      : existing?.time || getNowLabel();

  const readTime =
    typeof body.readTime === 'string' && body.readTime.trim()
      ? body.readTime.trim().slice(0, 30)
      : existing?.readTime || '2 min read';

  const views =
    typeof body.views === 'string' && body.views.trim()
      ? body.views.trim().slice(0, 30)
      : existing?.views || '48K Views';

  const author =
    typeof body.author === 'string' && body.author.trim()
      ? body.author.trim().slice(0, 80)
      : existing?.author || 'UsNewstoday Desk';

  const authorRole =
    typeof body.authorRole === 'string' && body.authorRole.trim()
      ? body.authorRole.trim().slice(0, 80)
      : existing?.authorRole || 'Newsroom Correspondent';

  const id =
    existing?.id ||
    (typeof body.id === 'string' && /^[a-zA-Z0-9_-]{4,64}$/.test(body.id)
      ? body.id
      : `post-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`);

  return {
    ...(existing || {}),
    id,
    title,
    summary,
    content,
    category,
    subCategory:
      typeof body.subCategory === 'string' && body.subCategory.trim()
        ? body.subCategory.trim().slice(0, 60)
        : existing?.subCategory,
    date,
    time,
    readTime,
    views,
    author,
    authorRole,
    image,
    customImageUrl,
    sourceUrl,
    isBreaking: Boolean(body.isBreaking),
    isFeaturedSlider: Boolean(body.isBreaking),
    isTopStory: Boolean(body.isTopStory),
  };
}

// HMAC-SHA256 Bearer session tokens
function signAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: expiresAt, nonce: crypto.randomBytes(8).toString('hex') })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Unauthorized: Admin sign-in required.' });
    return;
  }
  next();
}

function constantTimeMatch(input: string, secret: string): boolean {
  const digestA = crypto.createHash('sha256').update(input).digest();
  const digestB = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

// Simple in-memory rate limiter for auth endpoints
const authAttempts = new Map<string, { count: number; resetAt: number }>();
function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = authAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    authAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 15) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '512kb' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  interface TrackedClient {
    ws: WebSocket;
    isAlive: boolean;
  }
  const clients = new Set<TrackedClient>();

  function getStatsPayload(): VisitorStats {
    return {
      totalVisits: store.visitorStats.totalVisits,
      todayVisits: store.visitorStats.todayVisits,
      articleViews: store.visitorStats.articleViews,
      lastVisitAt: store.visitorStats.lastVisitAt,
      onlineUsers: clients.size,
    };
  }

  function broadcast(payload: Record<string, unknown>): void {
    const serialized = JSON.stringify(payload);
    for (const client of clients) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(serialized);
      }
    }
  }

  wss.on('connection', (ws) => {
    const tracked: TrackedClient = { ws, isAlive: true };
    clients.add(tracked);

    ws.on('pong', () => {
      tracked.isAlive = true;
    });

    // Send full initial state to newly connected client
    ws.send(
      JSON.stringify({
        type: 'init',
        articles: store.articles,
        visitorStats: getStatsPayload(),
      })
    );

    // Notify all connected panels about updated live reader count
    broadcast({
      type: 'presence:count',
      onlineUsers: clients.size,
    });

    ws.on('close', () => {
      clients.delete(tracked);
      broadcast({
        type: 'presence:count',
        onlineUsers: clients.size,
      });
    });

    ws.on('error', () => {
      clients.delete(tracked);
    });
  });

  const heartbeatInterval = setInterval(() => {
    for (const client of clients) {
      if (!client.isAlive) {
        clients.delete(client);
        client.ws.terminate();
        continue;
      }
      client.isAlive = false;
      client.ws.ping();
    }
  }, 30000);

  wss.on('close', () => clearInterval(heartbeatInterval));

  // ================= PUBLIC API ROUTES =================
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, onlineUsers: clients.size, articleCount: store.articles.length });
  });

  app.get('/api/articles', (_req, res) => {
    res.json({
      articles: store.articles,
      visitorStats: getStatsPayload(),
    });
  });

  app.post('/api/visit', (_req, res) => {
    const todayKey = getTodayKey();
    const sameDay = store.visitorStats.dayKey === todayKey;
    store.visitorStats = {
      totalVisits: store.visitorStats.totalVisits + 1,
      todayVisits: sameDay ? store.visitorStats.todayVisits + 1 : 1,
      articleViews: store.visitorStats.articleViews,
      lastVisitAt: getNowLabel(),
      dayKey: todayKey,
    };
    saveStore(store);
    const stats = getStatsPayload();
    broadcast({ type: 'stats:updated', visitorStats: stats });
    res.json({ visitorStats: stats });
  });

  app.post('/api/articles/:id/read', (req, res) => {
    const id = String(req.params.id || '');
    const exists = store.articles.some((a) => a.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    store.visitorStats.articleViews += 1;
    store.visitorStats.lastVisitAt = getNowLabel();
    saveStore(store);
    const stats = getStatsPayload();
    broadcast({ type: 'stats:updated', visitorStats: stats });
    res.json({ visitorStats: stats });
  });

  // ================= ADMIN AUTH ROUTES =================
  app.get('/api/admin/status', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const mode = envPasscode
      ? 'env'
      : store.adminCredential
      ? 'claimed'
      : 'unclaimed';
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifyAdminToken(token));
    res.json({
      configured: mode !== 'unclaimed',
      mode,
      authenticated,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode || store.adminCredential) {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
    store.adminCredential = { salt, hash };
    saveStore(store);

    const session = signAdminToken();
    res.status(201).json(session);
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      if (!constantTimeMatch(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid admin passcode.' });
        return;
      }
      res.json(signAdminToken());
      return;
    }

    if (!store.adminCredential) {
      res.status(409).json({ error: 'Admin passcode has not been set up yet.' });
      return;
    }

    const derived = crypto.scryptSync(passcode, store.adminCredential.salt, 64);
    const storedHash = Buffer.from(store.adminCredential.hash, 'hex');
    if (derived.length !== storedHash.length || !crypto.timingSafeEqual(derived, storedHash)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    res.json(signAdminToken());
  });

  // ================= PROTECTED ADMIN CRUD + REALTIME BROADCAST =================
  app.post('/api/articles', requireAdmin, (req, res) => {
    try {
      const article = validateArticlePayload((req.body || {}) as Record<string, unknown>);
      store.articles = [article, ...store.articles.filter((a) => a.id !== article.id)];
      saveStore(store);
      broadcast({ type: 'article:created', article });
      res.status(201).json({ article });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid article data.' });
    }
  });

  app.put('/api/articles/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '');
    const idx = store.articles.findIndex((a) => a.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    try {
      const updated = validateArticlePayload(
        (req.body || {}) as Record<string, unknown>,
        store.articles[idx]
      );
      store.articles[idx] = updated;
      saveStore(store);
      broadcast({ type: 'article:updated', article: updated });
      res.json({ article: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid article data.' });
    }
  });

  app.delete('/api/articles/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '');
    if (store.articles.length <= 5) {
      res.status(400).json({ error: 'At least 5 stories must remain published.' });
      return;
    }
    const exists = store.articles.some((a) => a.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    store.articles = store.articles.filter((a) => a.id !== id);
    saveStore(store);
    broadcast({ type: 'article:deleted', id });
    res.json({ ok: true, id });
  });

  app.post('/api/articles/reset', requireAdmin, (_req, res) => {
    store.articles = INITIAL_ARTICLES;
    saveStore(store);
    broadcast({ type: 'articles:reset', articles: store.articles });
    res.json({ articles: store.articles });
  });

  // ================= VITE / STATIC FRONTEND SERVING =================
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path === '/ws') {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`UsNewstoday full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
