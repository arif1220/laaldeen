import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AppStore,
  createSessionToken,
  verifySessionToken,
  type EnquiryStatus,
  type IncomingImagePayload,
} from './server/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, 'data');

const store = new AppStore(DATA_DIR);

const VALID_STATUSES: ReadonlySet<EnquiryStatus> = new Set([
  'New',
  'Survey Scheduled',
  'Quoted',
  'Completed',
]);

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  res.locals.adminEmail = session.email;
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const allowedOrigin = process.env.ALLOWED_ORIGIN?.trim();
    const reqOrigin = req.headers.origin;
    if (allowedOrigin && reqOrigin) {
      const allowedList = allowedOrigin.split(',').map((s) => s.trim());
      if (allowedList.includes(reqOrigin)) {
        res.setHeader('Access-Control-Allow-Origin', reqOrigin);
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      }
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '35mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: "LAALDEEN & SON'S / Tiles Crafts API" });
  });

  // Public: Submit a site survey or contact enquiry
  app.post('/api/enquiries', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const fullName = String(body.fullName ?? '');
      const email = String(body.email ?? '');
      const phone = String(body.phone ?? '');
      const location = String(body.location ?? '');
      const area = String(body.area ?? '');
      const surveyDate = String(body.surveyDate ?? '');
      const serviceRequired = String(body.serviceRequired ?? '');
      const propertyType = String(body.propertyType ?? '');
      const message = String(body.message ?? '');
      const images = Array.isArray(body.images)
        ? (body.images as IncomingImagePayload[])
        : [];

      if (fullName.trim().length < 2) {
        res.status(400).json({ error: 'Please enter your full name.' });
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        res.status(400).json({ error: 'Please enter a valid phone number.' });
        return;
      }
      if (!location.trim()) {
        res.status(400).json({ error: 'Please specify the project location.' });
        return;
      }
      if (!serviceRequired.trim()) {
        res.status(400).json({ error: 'Please select a service.' });
        return;
      }

      const record = await store.createEnquiry({
        fullName,
        email,
        phone,
        location,
        area,
        surveyDate,
        serviceRequired,
        propertyType,
        message,
        images,
      });

      res.status(201).json({ enquiry: record });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save enquiry.';
      res.status(400).json({ error: msg });
    }
  });

  // Public: Subscribe to newsletter
  app.post('/api/newsletter', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const email = String(body.email ?? '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      const result = await store.subscribeNewsletter(email);
      res.status(201).json(result);
    } catch {
      res.status(500).json({ error: 'Unable to save subscription.' });
    }
  });

  // Auth: Status check
  app.get('/api/auth/status', (req, res) => {
    const status = store.getAuthStatus();
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    res.json({
      needsSetup: status.needsSetup,
      configuredByEnv: status.configuredByEnv,
      authenticated: session !== null,
      email: session?.email ?? null,
    });
  });

  // Auth: One-time first-run admin setup
  app.post('/api/auth/setup', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = String(body.email ?? '');
    const password = String(body.password ?? '');
    const result = await store.claimInitialAdmin(email, password);
    if (!result.ok) {
      res.status(403).json({ error: result.error ?? 'Setup unavailable.' });
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    const token = createSessionToken(cleanEmail);
    res.status(201).json({ token, email: cleanEmail });
  });

  // Auth: Sign in
  app.post('/api/auth/login', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = String(body.email ?? '');
    const password = String(body.password ?? '');
    const check = store.verifyAdminCredentials(email, password);
    if (!check.ok || !check.adminEmail) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = createSessionToken(check.adminEmail);
    res.json({ token, email: check.adminEmail });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // Admin: List all enquiries
  app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
    res.json({ enquiries: store.listEnquiries() });
  });

  // Admin: Update enquiry status
  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    const id = String(req.params.id ?? '');
    const body = (req.body ?? {}) as Record<string, unknown>;
    const status = String(body.status ?? '') as EnquiryStatus;
    if (!VALID_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const updated = await store.updateEnquiryStatus(id, status);
    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ enquiry: updated });
  });

  // Admin: Delete enquiry
  app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    const id = String(req.params.id ?? '');
    const deleted = await store.deleteEnquiry(id);
    if (!deleted) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Admin: List newsletter subscribers
  app.get('/api/admin/newsletter', requireAdmin, (_req, res) => {
    res.json({ subscribers: store.listNewsletter() });
  });

  // Admin: Serve uploaded project image safely
  app.get('/api/admin/uploads/:filename', requireAdmin, (req, res) => {
    const resolved = store.resolveSafeUploadPath(String(req.params.filename ?? ''));
    if (!resolved) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.sendFile(resolved);
  });

  // Serve frontend (Vite dev middleware in dev, dist/ static SPA in production)
  const distDir = path.join(__dirname, 'dist');
  const isDevRunner =
    process.env.NODE_ENV === 'development' ||
    process.env.npm_lifecycle_event === 'dev' ||
    process.execArgv.some((arg) => arg.includes('tsx')) ||
    process.argv.some((arg) => arg.includes('tsx'));
  const isProd =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start' ||
    path.basename(__filename) === 'server.js' ||
    (!isDevRunner && fs.existsSync(path.join(distDir, 'index.html')));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
