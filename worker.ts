import { INITIAL_ARTICLES, VISIT_LINKS } from './src/data/newsData';
import { CategoryKey, ImageAssetKey, NewsArticle, VisitorStats } from './src/types/news';

interface WorkerEnv {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  ADMIN_PASSCODE?: string;
  SESSION_SECRET?: string;
}

interface CfWebSocket extends WebSocket {
  accept?: () => void;
}

type CfWebSocketPairCtor = new () => { 0: CfWebSocket; 1: CfWebSocket };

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

let articles: NewsArticle[] = [...INITIAL_ARTICLES];
let visitorStats: VisitorStats & { dayKey: string } = {
  totalVisits: 14820,
  todayVisits: 342,
  articleViews: 39410,
  lastVisitAt: '10:45 AM',
  dayKey: new Date().toISOString().slice(0, 10),
};
let adminCredential: { saltHex: string; hashHex: string } | null = null;
let fallbackSessionSecret: string | null = null;
const connectedSockets = new Set<CfWebSocket>();

function getSessionSecret(env: WorkerEnv): string {
  if (env.SESSION_SECRET && env.SESSION_SECRET.trim().length >= 16) {
    return env.SESSION_SECRET.trim();
  }
  if (!fallbackSessionSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    fallbackSessionSecret = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return fallbackSessionSecret;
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

function getStatsPayload(): VisitorStats {
  return {
    totalVisits: visitorStats.totalVisits,
    todayVisits: visitorStats.todayVisits,
    articleViews: visitorStats.articleViews,
    lastVisitAt: visitorStats.lastVisitAt,
    onlineUsers: Math.max(1, connectedSockets.size),
  };
}

function broadcast(payload: Record<string, unknown>): void {
  const text = JSON.stringify(payload);
  for (const sock of connectedSockets) {
    try {
      sock.send(text);
    } catch {
      connectedSockets.delete(sock);
    }
  }
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function toHex(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function base64UrlEncode(data: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < data.length; i += 1) {
    binary += String.fromCharCode(data[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(value: string): Promise<Uint8Array> {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return new Uint8Array(digest);
}

async function derivePasscodeHash(passcode: string, salt: Uint8Array): Promise<Uint8Array> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passcode),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as unknown as BufferSource, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return new Uint8Array(bits);
}

async function signAdminToken(env: WorkerEnv): Promise<{ token: string; expiresAt: number }> {
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  const nonceBytes = new Uint8Array(8);
  crypto.getRandomValues(nonceBytes);
  const payloadObj = { role: 'admin', exp: expiresAt, nonce: toHex(nonceBytes) };
  const payload = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payloadObj)));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(getSessionSecret(env)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return { token: `${payload}.${base64UrlEncode(new Uint8Array(sig))}`, expiresAt };
}

async function verifyAdminToken(token: string, env: WorkerEnv): Promise<boolean> {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(getSessionSecret(env)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const expectedSig = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))
  );
  let providedSig: Uint8Array;
  try {
    providedSig = base64UrlDecode(sig);
  } catch {
    return false;
  }
  if (!constantTimeEqual(providedSig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(new TextDecoder().decode(base64UrlDecode(payload))) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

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
  if (content.length === 0) content = [summary];

  const category: Exclude<CategoryKey, 'Home'> =
    typeof body.category === 'string' && VALID_CATEGORIES.has(body.category as Exclude<CategoryKey, 'Home'>)
      ? (body.category as Exclude<CategoryKey, 'Home'>)
      : existing?.category || 'National News';

  const image: ImageAssetKey =
    typeof body.image === 'string' && VALID_IMAGES.has(body.image as ImageAssetKey)
      ? (body.image as ImageAssetKey)
      : existing?.image || 'us-flag-official';

  const customImageUrl = sanitizeHttpUrl(body.customImageUrl);
  const sourceUrl = sanitizeHttpUrl(body.sourceUrl) ?? (existing ? existing.sourceUrl : VISIT_LINKS.defaultPost);

  const randomSuffixBytes = new Uint8Array(3);
  crypto.getRandomValues(randomSuffixBytes);

  return {
    ...(existing || {}),
    id:
      existing?.id ||
      (typeof body.id === 'string' && /^[a-zA-Z0-9_-]{4,64}$/.test(body.id)
        ? body.id
        : `post-${Date.now()}-${toHex(randomSuffixBytes)}`),
    title,
    summary,
    content,
    category,
    subCategory:
      typeof body.subCategory === 'string' && body.subCategory.trim()
        ? body.subCategory.trim().slice(0, 60)
        : existing?.subCategory,
    date:
      typeof body.date === 'string' && body.date.trim()
        ? body.date.trim().slice(0, 40)
        : existing?.date || 'Dec 13, 2026',
    time:
      typeof body.time === 'string' && body.time.trim()
        ? body.time.trim().slice(0, 40)
        : existing?.time || getNowLabel(),
    readTime:
      typeof body.readTime === 'string' && body.readTime.trim()
        ? body.readTime.trim().slice(0, 30)
        : existing?.readTime || '2 min read',
    views:
      typeof body.views === 'string' && body.views.trim()
        ? body.views.trim().slice(0, 30)
        : existing?.views || '48K Views',
    author:
      typeof body.author === 'string' && body.author.trim()
        ? body.author.trim().slice(0, 80)
        : existing?.author || 'UsNewstoday Desk',
    authorRole:
      typeof body.authorRole === 'string' && body.authorRole.trim()
        ? body.authorRole.trim().slice(0, 80)
        : existing?.authorRole || 'Newsroom Correspondent',
    image,
    customImageUrl,
    sourceUrl,
    isBreaking: Boolean(body.isBreaking),
    isFeaturedSlider: Boolean(body.isBreaking),
    isTopStory: Boolean(body.isTopStory),
  };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // WebSocket real-time endpoint
    if (pathname === '/ws') {
      const upgradeHeader = request.headers.get('Upgrade');
      const PairCtor = (globalThis as unknown as { WebSocketPair?: CfWebSocketPairCtor }).WebSocketPair;
      if (!upgradeHeader || upgradeHeader.toLowerCase() !== 'websocket' || !PairCtor) {
        return new Response('Expected WebSocket upgrade', { status: 426 });
      }
      const pair = new PairCtor();
      const client = pair[0];
      const server = pair[1];
      server.accept?.();
      connectedSockets.add(server);

      server.send(
        JSON.stringify({
          type: 'init',
          articles,
          visitorStats: getStatsPayload(),
        })
      );
      broadcast({ type: 'presence:count', onlineUsers: connectedSockets.size });

      server.addEventListener('close', () => {
        connectedSockets.delete(server);
        broadcast({ type: 'presence:count', onlineUsers: Math.max(1, connectedSockets.size) });
      });
      server.addEventListener('error', () => {
        connectedSockets.delete(server);
      });

      return new Response(null, {
        status: 101,
        webSocket: client,
      } as ResponseInit & { webSocket: WebSocket });
    }

    // Public API routes
    if (pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({
        ok: true,
        onlineUsers: Math.max(1, connectedSockets.size),
        articleCount: articles.length,
      });
    }

    if (pathname === '/api/articles' && request.method === 'GET') {
      return jsonResponse({ articles, visitorStats: getStatsPayload() });
    }

    if (pathname === '/api/visit' && request.method === 'POST') {
      const todayKey = getTodayKey();
      const sameDay = visitorStats.dayKey === todayKey;
      visitorStats = {
        totalVisits: visitorStats.totalVisits + 1,
        todayVisits: sameDay ? visitorStats.todayVisits + 1 : 1,
        articleViews: visitorStats.articleViews,
        lastVisitAt: getNowLabel(),
        dayKey: todayKey,
      };
      const stats = getStatsPayload();
      broadcast({ type: 'stats:updated', visitorStats: stats });
      return jsonResponse({ visitorStats: stats });
    }

    const readMatch = pathname.match(/^\/api\/articles\/([^/]+)\/read$/);
    if (readMatch && request.method === 'POST') {
      const id = decodeURIComponent(readMatch[1]);
      if (!articles.some((a) => a.id === id)) {
        return jsonResponse({ error: 'Article not found.' }, 404);
      }
      visitorStats.articleViews += 1;
      visitorStats.lastVisitAt = getNowLabel();
      const stats = getStatsPayload();
      broadcast({ type: 'stats:updated', visitorStats: stats });
      return jsonResponse({ visitorStats: stats });
    }

    // Admin auth routes
    if (pathname === '/api/admin/status' && request.method === 'GET') {
      const envPasscode = (env.ADMIN_PASSCODE || '').trim();
      const mode = envPasscode ? 'env' : adminCredential ? 'claimed' : 'unclaimed';
      const token = extractBearerToken(request);
      const authenticated = Boolean(token && (await verifyAdminToken(token, env)));
      return jsonResponse({ configured: mode !== 'unclaimed', mode, authenticated });
    }

    if (pathname === '/api/admin/claim' && request.method === 'POST') {
      const envPasscode = (env.ADMIN_PASSCODE || '').trim();
      if (envPasscode || adminCredential) {
        return jsonResponse({ error: 'Admin passcode is already configured.' }, 409);
      }
      const body = (await request.json().catch(() => ({}))) as { passcode?: unknown };
      const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      if (passcode.length < 6 || passcode.length > 128) {
        return jsonResponse({ error: 'Passcode must be between 6 and 128 characters.' }, 400);
      }
      const salt = new Uint8Array(16);
      crypto.getRandomValues(salt);
      const hash = await derivePasscodeHash(passcode, salt);
      adminCredential = { saltHex: toHex(salt), hashHex: toHex(hash) };
      return jsonResponse(await signAdminToken(env), 201);
    }

    if (pathname === '/api/admin/login' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as { passcode?: unknown };
      const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      if (!passcode) {
        return jsonResponse({ error: 'Passcode is required.' }, 400);
      }
      const envPasscode = (env.ADMIN_PASSCODE || '').trim();
      if (envPasscode) {
        const a = await sha256Bytes(passcode);
        const b = await sha256Bytes(envPasscode);
        if (!constantTimeEqual(a, b)) {
          return jsonResponse({ error: 'Invalid admin passcode.' }, 401);
        }
        return jsonResponse(await signAdminToken(env));
      }
      if (!adminCredential) {
        return jsonResponse({ error: 'Admin passcode has not been set up yet.' }, 409);
      }
      const derived = await derivePasscodeHash(passcode, fromHex(adminCredential.saltHex));
      if (!constantTimeEqual(derived, fromHex(adminCredential.hashHex))) {
        return jsonResponse({ error: 'Invalid admin passcode.' }, 401);
      }
      return jsonResponse(await signAdminToken(env));
    }

    // Protected admin CRUD
    if (pathname === '/api/articles' && request.method === 'POST') {
      const token = extractBearerToken(request);
      if (!token || !(await verifyAdminToken(token, env))) {
        return jsonResponse({ error: 'Unauthorized: Admin sign-in required.' }, 401);
      }
      try {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const article = validateArticlePayload(body);
        articles = [article, ...articles.filter((a) => a.id !== article.id)];
        broadcast({ type: 'article:created', article });
        return jsonResponse({ article }, 201);
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Invalid article data.' },
          400
        );
      }
    }

    if (pathname === '/api/articles/reset' && request.method === 'POST') {
      const token = extractBearerToken(request);
      if (!token || !(await verifyAdminToken(token, env))) {
        return jsonResponse({ error: 'Unauthorized: Admin sign-in required.' }, 401);
      }
      articles = [...INITIAL_ARTICLES];
      broadcast({ type: 'articles:reset', articles });
      return jsonResponse({ articles });
    }

    const articleIdMatch = pathname.match(/^\/api\/articles\/([^/]+)$/);
    if (articleIdMatch && (request.method === 'PUT' || request.method === 'DELETE')) {
      const token = extractBearerToken(request);
      if (!token || !(await verifyAdminToken(token, env))) {
        return jsonResponse({ error: 'Unauthorized: Admin sign-in required.' }, 401);
      }
      const id = decodeURIComponent(articleIdMatch[1]);
      if (request.method === 'PUT') {
        const idx = articles.findIndex((a) => a.id === id);
        if (idx === -1) return jsonResponse({ error: 'Article not found.' }, 404);
        try {
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          const updated = validateArticlePayload(body, articles[idx]);
          articles[idx] = updated;
          broadcast({ type: 'article:updated', article: updated });
          return jsonResponse({ article: updated });
        } catch (err) {
          return jsonResponse(
            { error: err instanceof Error ? err.message : 'Invalid article data.' },
            400
          );
        }
      }
      if (articles.length <= 5) {
        return jsonResponse({ error: 'At least 5 stories must remain published.' }, 400);
      }
      if (!articles.some((a) => a.id === id)) {
        return jsonResponse({ error: 'Article not found.' }, 404);
      }
      articles = articles.filter((a) => a.id !== id);
      broadcast({ type: 'article:deleted', id });
      return jsonResponse({ ok: true, id });
    }

    return env.ASSETS.fetch(request);
  },
};
