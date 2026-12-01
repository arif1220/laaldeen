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
  type UserRole,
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

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  res.locals.userEmail = session.email;
  res.locals.userRole = session.role;
  res.locals.userName = session.fullName;
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (session.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required.' });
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
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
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

  // Public: Load live CMS site content (merged with defaults)
  app.get('/api/content', (_req, res) => {
    res.json({ content: store.getSiteContent() });
  });

  // Public: Serve public CMS media (logo / gallery / section images prefixed with cms-)
  app.get('/api/media/:filename', (req, res) => {
    const resolved = store.resolveSafePublicMediaPath(String(req.params.filename ?? ''));
    if (!resolved) {
      res.status(404).json({ error: 'Media file not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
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

  // Public Client Auth: Status check (strictly client session state — no Admin hints)
  app.get('/api/auth/status', (req, res) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    const isClient = session !== null && session.role === 'client';
    res.json({
      authenticated: isClient,
      email: isClient ? session.email : null,
      role: isClient ? 'client' : null,
      fullName: isClient ? session.fullName ?? null : null,
    });
  });

  // Public Client Auth: Create Account (strictly creates 'client' accounts)
  app.post('/api/auth/register', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const fullName = String(body.fullName ?? '');
    const email = String(body.email ?? '');
    const password = String(body.password ?? '');
    const result = await store.registerUser({ fullName, email, password });
    if (!result.ok || !result.user) {
      res.status(400).json({ error: result.error ?? 'Unable to create account.' });
      return;
    }
    const token = createSessionToken(
      result.user.email,
      60 * 60 * 12,
      'client',
      result.user.fullName
    );
    res.status(201).json({
      token,
      email: result.user.email,
      role: 'client',
      fullName: result.user.fullName,
      recoveryCode: result.recoveryCode,
    });
  });

  // Public Client Auth: Sign in (strictly client accounts — Admin signs in via /api/admin/auth/login)
  app.post('/api/auth/login', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = String(body.email ?? '');
    const password = String(body.password ?? '');
    const check = store.verifyClientCredentials(email, password);
    if (!check.ok || !check.email) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = createSessionToken(check.email, 60 * 60 * 12, 'client', check.fullName);
    res.json({
      token,
      email: check.email,
      role: 'client',
      fullName: check.fullName ?? null,
    });
  });

  // Public Client Auth: Forgot Password — generates one-time reset code & emails if RESEND_API_KEY is configured
  app.post('/api/auth/forgot-password', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = String(body.email ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const issued = await store.createPasswordResetCode(email);
    let emailSent = false;

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'LAALDEEN & SONS <onboarding@resend.dev>';
    if (issued.created && issued.code && issued.email && resendKey) {
      try {
        const mailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [issued.email],
            subject: "LAALDEEN & SON'S — Password Reset Code",
            text: `Your password reset code is: ${issued.code}\n\nThis code expires in 15 minutes.`,
          }),
        });
        emailSent = mailRes.ok;
      } catch {
        emailSent = false;
      }
    }

    res.json({
      ok: true,
      emailSent,
      message: emailSent
        ? 'If an account exists for that email, a 15-minute reset code has been sent.'
        : 'Reset request processed. Enter your email, your personal Recovery Code (saved at signup), and a new password below.',
    });
  });

  // Public Client Auth: Reset Password using recovery code or emailed reset code
  app.post('/api/auth/reset-password', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = String(body.email ?? '');
    const code = String(body.code ?? '');
    const newPassword = String(body.newPassword ?? '');

    const result = await store.resetPasswordWithCode({ email, code, newPassword });
    if (!result.ok) {
      res.status(400).json({ error: result.error ?? 'Unable to reset password.' });
      return;
    }
    res.json({ ok: true, message: 'Password updated successfully. You can now sign in.' });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // Dedicated Admin Auth: Status check
  app.get('/api/admin/auth/status', (req, res) => {
    const status = store.getAuthStatus();
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    const isAdmin = session !== null && session.role === 'admin';
    res.json({
      needsSetup: status.needsSetup,
      configuredByEnv: status.configuredByEnv,
      overriddenFromEnv: status.overriddenFromEnv,
      hasEnvEmail: status.hasEnvEmail,
      authenticated: isAdmin,
      email: isAdmin ? session.email : null,
      role: isAdmin ? 'admin' : null,
    });
  });

  // Dedicated Admin Auth: First-run Admin credentials creation (supports Admin Username or Email)
  app.post('/api/admin/auth/setup', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const identifier = String(body.identifier ?? body.email ?? '');
    const password = String(body.password ?? '');
    const result = await store.claimInitialAdmin(identifier, password);
    if (!result.ok || !result.email) {
      res.status(403).json({ error: result.error ?? 'Admin setup unavailable.' });
      return;
    }
    const token = createSessionToken(result.email, 60 * 60 * 12, 'admin', 'Portal Owner');
    res.status(201).json({
      token,
      email: result.email,
      role: 'admin',
      fullName: 'Portal Owner',
      recoveryCode: result.recoveryCode,
    });
  });

  // Dedicated Admin Auth: Sign in (strictly Admin credentials — never Client accounts)
  app.post('/api/admin/auth/login', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const identifier = String(body.identifier ?? body.email ?? '');
    const password = String(body.password ?? '');
    const check = store.verifyAdminCredentials(identifier, password);
    if (!check.ok || !check.adminEmail) {
      res.status(401).json({ error: 'Invalid Admin username/email or password.' });
      return;
    }
    const token = createSessionToken(check.adminEmail, 60 * 60 * 12, 'admin', 'Portal Owner');
    res.json({
      token,
      email: check.adminEmail,
      role: 'admin',
      fullName: 'Portal Owner',
    });
  });

  // Dedicated Admin Auth: Reset Admin password using Admin Recovery Code
  app.post('/api/admin/auth/reset-password', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const identifier = String(body.identifier ?? body.email ?? '');
    const code = String(body.code ?? '');
    const newPassword = String(body.newPassword ?? '');
    const result = await store.resetAdminPasswordWithCode({ identifier, code, newPassword });
    if (!result.ok) {
      res.status(400).json({ error: result.error ?? 'Unable to reset Admin password.' });
      return;
    }
    res.json({ ok: true, message: 'Admin password updated successfully. You can now sign in.' });
  });

  // Dedicated Admin Auth: Update Admin username/email & password while signed in
  app.put('/api/admin/auth/credentials', requireAdmin, async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const currentPassword = String(body.currentPassword ?? '');
    const newIdentifier = String(body.newIdentifier ?? body.identifier ?? body.email ?? '');
    const newPassword = String(body.newPassword ?? '');
    const actingEmail = String(res.locals.adminEmail ?? '');

    const result = await store.updateAdminCredentials({
      actingAdminEmail: actingEmail,
      currentPassword,
      newIdentifier,
      newPassword,
    });

    if (!result.ok || !result.email) {
      res.status(400).json({ error: result.error ?? 'Unable to update Admin credentials.' });
      return;
    }

    const token = createSessionToken(result.email, 60 * 60 * 12, 'admin', 'Portal Owner');
    res.json({
      ok: true,
      token,
      email: result.email,
      role: 'admin',
      ...(result.recoveryCode ? { recoveryCode: result.recoveryCode } : {}),
      message: 'Admin username/email and password updated successfully.',
    });
  });

  // Client: View only own submitted enquiries
  app.get('/api/client/enquiries', requireAuth, (_req, res) => {
    const userEmail = String(res.locals.userEmail ?? '');
    res.json({ enquiries: store.listClientEnquiries(userEmail) });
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

  // Admin: Update full site CMS content
  app.put('/api/admin/content', requireAdmin, async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const payload = body.content !== undefined ? body.content : body;
      const content = await store.updateSiteContent(payload);
      res.json({ content });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save site content.';
      res.status(400).json({ error: msg });
    }
  });

  // Admin: Reset site CMS content to defaults
  app.post('/api/admin/content/reset', requireAdmin, async (_req, res) => {
    try {
      const content = await store.resetSiteContent();
      res.json({ content });
    } catch {
      res.status(500).json({ error: 'Unable to reset site content.' });
    }
  });

  // Admin: Upload a public CMS image or site logo
  app.post('/api/admin/media', requireAdmin, (req, res) => {
    try {
      const body = (req.body ?? {}) as IncomingImagePayload;
      const meta = store.saveCmsMedia(body);
      res.status(201).json({
        ...meta,
        url: `/api/media/${meta.filename}`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to upload media file.';
      res.status(400).json({ error: msg });
    }
  });

  // Admin: List registered user accounts (never exposing password/recovery hashes)
  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    const status = store.getAuthStatus();
    const configuredByEnv = status.configuredByEnv;
    const envAdminEmail = configuredByEnv ? process.env.ADMIN_EMAIL?.trim() || null : null;
    res.json({
      users: store.listUsers(),
      configuredByEnv,
      envAdminEmail,
    });
  });

  // Admin: Create or invite a user account with chosen role
  app.post('/api/admin/users', requireAdmin, async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const fullName = String(body.fullName ?? '');
    const email = String(body.email ?? '');
    const password = String(body.password ?? '');
    const role: UserRole = body.role === 'admin' ? 'admin' : 'client';

    const result = await store.adminCreateUser({ fullName, email, password, role });
    if (!result.ok || !result.user) {
      res.status(400).json({ error: result.error ?? 'Unable to create user.' });
      return;
    }
    res.status(201).json({
      user: result.user,
      recoveryCode: result.recoveryCode,
    });
  });

  // Admin: Update a user's access role ('admin' | 'client')
  app.patch('/api/admin/users/:id', requireAdmin, async (req, res) => {
    const id = String(req.params.id ?? '');
    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawRole = String(body.role ?? '');
    if (rawRole !== 'admin' && rawRole !== 'client') {
      res.status(400).json({ error: 'Role must be admin or client.' });
      return;
    }
    const actingEmail = String(res.locals.adminEmail ?? '');
    const result = await store.updateUserRole(id, rawRole, actingEmail);
    if (!result.ok || !result.user) {
      res.status(400).json({ error: result.error ?? 'Unable to update user role.' });
      return;
    }
    res.json({ user: result.user });
  });

  // Admin: Delete a user account
  app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
    const id = String(req.params.id ?? '');
    const actingEmail = String(res.locals.adminEmail ?? '');
    const result = await store.deleteUser(id, actingEmail);
    if (!result.ok) {
      res.status(400).json({ error: result.error ?? 'Unable to delete user.' });
      return;
    }
    res.json({ ok: true });
  });

  // Ensure unknown /api/* requests always return JSON 404 instead of SPA HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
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
