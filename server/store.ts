import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContent,
} from '../src/data/siteContentSchema.ts';

export type EnquiryStatus = 'New' | 'Survey Scheduled' | 'Quoted' | 'Completed';
export type UserRole = 'admin' | 'client';

export interface UploadedImageMeta {
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface EnquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  area: string;
  surveyDate: string;
  serviceRequired: string;
  propertyType: string;
  message: string;
  status: EnquiryStatus;
  images: UploadedImageMeta[];
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterRecord {
  email: string;
  subscribedAt: string;
}

export interface AdminAccountRecord {
  email: string;
  passwordHash: string;
  salt: string;
  claimedAt: string;
}

export interface UserAccountRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  salt: string;
  recoveryCodeHash: string;
  resetCodeHash?: string | null;
  resetCodeExpiresAt?: string | null;
  createdAt: string;
}

export interface PublicUserRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
  isEnvAdmin?: boolean;
}

export interface DatabaseState {
  enquiries: EnquiryRecord[];
  newsletter: NewsletterRecord[];
  admin: AdminAccountRecord | null;
  users: UserAccountRecord[];
  siteContent?: SiteContent | null;
}

export interface IncomingImagePayload {
  name: string;
  mimeType: string;
  dataBase64: string;
}

const RUNTIME_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : RUNTIME_SESSION_SECRET;
}


export function hashPassword(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHashHex: string, saltHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const stored = Buffer.from(storedHashHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value.trim().toUpperCase(), 'utf8').digest('hex');
}

export function generateRecoveryCode(): string {
  const part1 = crypto.randomBytes(2).toString('hex').toUpperCase();
  const part2 = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${part1}-${part2}`;
}

export function maskEmail(email: string): string {
  const clean = email.trim().toLowerCase();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 0) return '';
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);
  const visible = local.length >= 3 ? local.slice(0, 2) : local.slice(0, 1);
  return `${visible}***@${domain}`;
}

export function createSessionToken(
  email: string,
  ttlSeconds = 60 * 60 * 12,
  role: UserRole = 'admin',
  fullName?: string
): string {
  const payload = {
    sub: email,
    role,
    name: fullName || undefined,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    jti: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string
): { email: string; role: UserRole; fullName?: string } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  if (!constantTimeStringEqual(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      name?: string;
      exp?: number;
    };
    if (
      !parsed.sub ||
      (parsed.role !== 'admin' && parsed.role !== 'client') ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { email: parsed.sub, role: parsed.role, fullName: parsed.name };
  } catch {
    return null;
  }
}

export function detectImageMimeFromMagicBytes(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WEBP: "RIFF" .... "WEBP"
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

const MIME_TO_EXT: Record<'image/jpeg' | 'image/png' | 'image/webp', string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export class AppStore {
  private readonly dataDir: string;
  private readonly dbPath: string;
  private readonly uploadsDir: string;
  private writeChain: Promise<void> = Promise.resolve();

  constructor(baseDataDir: string) {
    this.dataDir = path.resolve(baseDataDir);
    this.dbPath = path.join(this.dataDir, 'db.json');
    this.uploadsDir = path.join(this.dataDir, 'uploads');
    fs.mkdirSync(this.dataDir, { recursive: true });
    fs.mkdirSync(this.uploadsDir, { recursive: true });
    if (!fs.existsSync(this.dbPath)) {
      const initial: DatabaseState = {
        enquiries: [],
        newsletter: [],
        admin: null,
        users: [],
      };
      fs.writeFileSync(this.dbPath, JSON.stringify(initial, null, 2), 'utf8');
    }
  }

  private readState(): DatabaseState {
    try {
      const raw = fs.readFileSync(this.dbPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseState>;
      return {
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
        admin: parsed.admin ?? null,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        siteContent: parsed.siteContent ?? null,
      };
    } catch {
      return { enquiries: [], newsletter: [], admin: null, users: [], siteContent: null };
    }
  }

  private async mutateState<T>(fn: (state: DatabaseState) => T): Promise<T> {
    let result!: T;
    const next = this.writeChain.then(() => {
      const state = this.readState();
      result = fn(state);
      const tmpPath = `${this.dbPath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
      fs.renameSync(tmpPath, this.dbPath);
    });
    this.writeChain = next.catch(() => undefined);
    await next;
    return result;
  }

  public getAuthStatus(): {
    needsSetup: boolean;
    configuredByEnv: boolean;
    hasEnvEmail: boolean;
    adminEmailHint: string | null;
  } {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
      return {
        needsSetup: false,
        configuredByEnv: true,
        hasEnvEmail: Boolean(envEmail),
        adminEmailHint: envEmail ? maskEmail(envEmail) : null,
      };
    }
    const state = this.readState();
    const adminUser = state.users.find((u) => u.role === 'admin');
    const hasAdmin = state.admin !== null || adminUser !== undefined;
    const rawEmail = state.admin?.email ?? adminUser?.email ?? null;
    return {
      needsSetup: !hasAdmin,
      configuredByEnv: false,
      hasEnvEmail: false,
      adminEmailHint: rawEmail ? maskEmail(rawEmail) : null,
    };
  }

  public async claimInitialAdmin(
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string; recoveryCode?: string }> {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      return { ok: false, error: 'Admin password is already configured via server environment.' };
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please provide a valid admin email address.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Admin password must be at least 8 characters.' };
    }

    return this.mutateState((state) => {
      if (state.admin !== null || state.users.some((u) => u.role === 'admin')) {
        return { ok: false, error: 'Admin account has already been claimed.' };
      }
      const { hash, salt } = hashPassword(password);
      const recoveryCode = generateRecoveryCode();
      state.admin = {
        email: cleanEmail,
        passwordHash: hash,
        salt,
        claimedAt: new Date().toISOString(),
      };
      if (!state.users.some((u) => u.email === cleanEmail)) {
        state.users.push({
          id: `USR-${crypto.randomBytes(6).toString('hex')}`,
          fullName: 'Portal Owner',
          email: cleanEmail,
          role: 'admin',
          passwordHash: hash,
          salt,
          recoveryCodeHash: sha256Hex(recoveryCode),
          createdAt: new Date().toISOString(),
        });
      }
      return { ok: true, recoveryCode };
    });
  }

  public async registerUser(input: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<{
    ok: boolean;
    error?: string;
    user?: { email: string; role: UserRole; fullName: string };
    recoveryCode?: string;
  }> {
    const fullName = input.fullName.trim().slice(0, 120);
    const cleanEmail = input.email.trim().toLowerCase().slice(0, 160);
    const password = input.password;

    if (fullName.length < 2) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters.' };
    }

    const envAdminExists = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const explicitEnvEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';

    return this.mutateState((state) => {
      const hasAdmin =
        envAdminExists || state.admin !== null || state.users.some((u) => u.role === 'admin');
      if (hasAdmin && explicitEnvEmail && cleanEmail === explicitEnvEmail) {
        return {
          ok: false,
          error:
            'This email is reserved for the Portal Admin. Please switch to Sign in and enter your Admin Password.',
        };
      }

      const emailTaken =
        state.users.some((u) => u.email === cleanEmail) ||
        (state.admin?.email.toLowerCase() === cleanEmail);
      if (emailTaken) {
        return { ok: false, error: 'An account with this email already exists. Please sign in.' };
      }

      const role: UserRole = hasAdmin ? 'client' : 'admin';
      const { hash, salt } = hashPassword(password);
      const recoveryCode = generateRecoveryCode();
      const now = new Date().toISOString();

      state.users.push({
        id: `USR-${crypto.randomBytes(6).toString('hex')}`,
        fullName,
        email: cleanEmail,
        role,
        passwordHash: hash,
        salt,
        recoveryCodeHash: sha256Hex(recoveryCode),
        createdAt: now,
      });

      if (role === 'admin') {
        state.admin = {
          email: cleanEmail,
          passwordHash: hash,
          salt,
          claimedAt: now,
        };
      }

      return {
        ok: true,
        user: { email: cleanEmail, role, fullName },
        recoveryCode,
      };
    });
  }

  public verifyUserCredentials(
    email: string,
    password: string
  ): { ok: boolean; email?: string; role?: UserRole; fullName?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const state = this.readState();
    const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    const envPass = process.env.ADMIN_PASSCODE?.trim();

    if (envPass) {
      const explicitEnvEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
      if (explicitEnvEmail) {
        if (cleanEmail === explicitEnvEmail) {
          if (constantTimeStringEqual(password, envPass)) {
            return {
              ok: true,
              email: explicitEnvEmail,
              role: 'admin',
              fullName: 'Portal Owner',
            };
          }
          // Do not drop the configured Admin email into a stale client record
          return { ok: false };
        }
      } else if (constantTimeStringEqual(password, envPass)) {
        return {
          ok: true,
          email: cleanEmail || 'admin@laaldeenandsons.com',
          role: 'admin',
          fullName: 'Portal Owner',
        };
      }
    }

    if (user && verifyPassword(password, user.passwordHash, user.salt)) {
      return { ok: true, email: user.email, role: user.role, fullName: user.fullName };
    }

    if (state.admin && cleanEmail === state.admin.email.toLowerCase()) {
      const valid = verifyPassword(password, state.admin.passwordHash, state.admin.salt);
      if (valid) {
        return { ok: true, email: state.admin.email, role: 'admin', fullName: 'Portal Owner' };
      }
    }

    return { ok: false };
  }

  public verifyAdminCredentials(email: string, password: string): { ok: boolean; adminEmail?: string } {
    const res = this.verifyUserCredentials(email, password);
    if (res.ok && res.role === 'admin' && res.email) {
      return { ok: true, adminEmail: res.email };
    }
    return { ok: false };
  }

  public async createPasswordResetCode(email: string): Promise<{ created: boolean; code?: string; email?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return { created: false };

    return this.mutateState((state) => {
      const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!user) {
        return { created: false };
      }
      const code = generateRecoveryCode();
      user.resetCodeHash = sha256Hex(code);
      user.resetCodeExpiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      return { created: true, code, email: user.email };
    });
  }

  public async resetPasswordWithCode(input: {
    email: string;
    code: string;
    newPassword: string;
  }): Promise<{ ok: boolean; error?: string }> {
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanCode = input.code.trim().toUpperCase();
    const newPassword = input.newPassword;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!cleanCode) {
      return { ok: false, error: 'Please enter your recovery or reset code.' };
    }
    if (newPassword.length < 8) {
      return { ok: false, error: 'New password must be at least 8 characters.' };
    }

    const providedHash = sha256Hex(cleanCode);

    return this.mutateState((state) => {
      const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!user) {
        return { ok: false, error: 'Invalid email or recovery/reset code.' };
      }

      const recoveryMatch = constantTimeStringEqual(providedHash, user.recoveryCodeHash);
      const resetNotExpired =
        Boolean(user.resetCodeExpiresAt) && new Date(user.resetCodeExpiresAt!).getTime() >= Date.now();
      const resetMatch =
        Boolean(user.resetCodeHash) &&
        resetNotExpired &&
        constantTimeStringEqual(providedHash, user.resetCodeHash!);

      if (!recoveryMatch && !resetMatch) {
        return { ok: false, error: 'Invalid or expired recovery/reset code.' };
      }

      const { hash, salt } = hashPassword(newPassword);
      user.passwordHash = hash;
      user.salt = salt;
      user.resetCodeHash = null;
      user.resetCodeExpiresAt = null;

      if (user.role === 'admin' && state.admin && state.admin.email.toLowerCase() === cleanEmail) {
        state.admin.passwordHash = hash;
        state.admin.salt = salt;
      }

      return { ok: true };
    });
  }

  public listUsers(): PublicUserRecord[] {
    const state = this.readState();
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    const envEmail = envPass ? process.env.ADMIN_EMAIL?.trim().toLowerCase() || '' : '';
    const list: PublicUserRecord[] = [];
    const seenEmails = new Set<string>();

    if (envEmail) {
      seenEmails.add(envEmail);
      const matched = state.users.find((u) => u.email.toLowerCase() === envEmail);
      list.push({
        id: matched?.id ?? 'ENV-ADMIN',
        fullName: matched?.fullName || 'Portal Owner',
        email: envEmail,
        role: 'admin',
        createdAt: matched?.createdAt ?? new Date(0).toISOString(),
        isEnvAdmin: true,
      });
    }

    for (const u of state.users) {
      const lower = u.email.toLowerCase();
      if (seenEmails.has(lower)) continue;
      seenEmails.add(lower);
      list.push({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
      });
    }

    if (state.admin && !seenEmails.has(state.admin.email.toLowerCase())) {
      list.push({
        id: 'LEGACY-ADMIN',
        fullName: 'Portal Owner',
        email: state.admin.email,
        role: 'admin',
        createdAt: state.admin.claimedAt,
      });
    }

    return list;
  }

  public async adminCreateUser(input: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
  }): Promise<{ ok: boolean; error?: string; user?: PublicUserRecord; recoveryCode?: string }> {
    const fullName = input.fullName.trim().slice(0, 120);
    const cleanEmail = input.email.trim().toLowerCase().slice(0, 160);
    const password = input.password;
    const role: UserRole = input.role === 'admin' ? 'admin' : 'client';

    if (fullName.length < 2) {
      return { ok: false, error: 'Please enter the user’s full name (at least 2 characters).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters.' };
    }

    const envEmail = process.env.ADMIN_PASSCODE?.trim()
      ? process.env.ADMIN_EMAIL?.trim().toLowerCase() || ''
      : '';

    return this.mutateState((state) => {
      if (envEmail && cleanEmail === envEmail) {
        return {
          ok: false,
          error: 'This email is already configured as the server environment Admin.',
        };
      }
      const exists =
        state.users.some((u) => u.email.toLowerCase() === cleanEmail) ||
        state.admin?.email.toLowerCase() === cleanEmail;
      if (exists) {
        return { ok: false, error: 'A user with this email already exists.' };
      }

      const { hash, salt } = hashPassword(password);
      const recoveryCode = generateRecoveryCode();
      const now = new Date().toISOString();
      const record: UserAccountRecord = {
        id: `USR-${crypto.randomBytes(6).toString('hex')}`,
        fullName,
        email: cleanEmail,
        role,
        passwordHash: hash,
        salt,
        recoveryCodeHash: sha256Hex(recoveryCode),
        createdAt: now,
      };
      state.users.unshift(record);

      return {
        ok: true,
        user: {
          id: record.id,
          fullName: record.fullName,
          email: record.email,
          role: record.role,
          createdAt: record.createdAt,
        },
        recoveryCode,
      };
    });
  }

  public async updateUserRole(
    id: string,
    role: UserRole,
    actingAdminEmail?: string
  ): Promise<{ ok: boolean; error?: string; user?: PublicUserRecord }> {
    if (role !== 'admin' && role !== 'client') {
      return { ok: false, error: 'Role must be admin or client.' };
    }
    const envAdminConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const envEmail = envAdminConfigured ? process.env.ADMIN_EMAIL?.trim().toLowerCase() || '' : '';
    const actingLower = actingAdminEmail?.trim().toLowerCase() || '';

    return this.mutateState((state) => {
      const target = state.users.find((u) => u.id === id);
      if (!target) {
        return { ok: false, error: 'User account not found.' };
      }
      const targetLower = target.email.toLowerCase();
      if (envEmail && targetLower === envEmail && role !== 'admin') {
        return {
          ok: false,
          error: 'The server environment Admin account cannot be demoted.',
        };
      }
      if (actingLower && targetLower === actingLower && role !== 'admin') {
        return {
          ok: false,
          error: 'You cannot remove your own active Admin access.',
        };
      }
      if (target.role === 'admin' && role === 'client' && !envAdminConfigured) {
        const otherAdmin =
          state.users.some((u) => u.id !== id && u.role === 'admin') ||
          Boolean(state.admin && state.admin.email.toLowerCase() !== targetLower);
        if (!otherAdmin) {
          return {
            ok: false,
            error: 'Cannot demote the only Admin account.',
          };
        }
      }

      target.role = role;
      if (role === 'client' && state.admin && state.admin.email.toLowerCase() === targetLower) {
        const replacementAdmin = state.users.find((u) => u.id !== id && u.role === 'admin');
        state.admin = replacementAdmin
          ? {
              email: replacementAdmin.email,
              passwordHash: replacementAdmin.passwordHash,
              salt: replacementAdmin.salt,
              claimedAt: replacementAdmin.createdAt,
            }
          : null;
      }

      return {
        ok: true,
        user: {
          id: target.id,
          fullName: target.fullName,
          email: target.email,
          role: target.role,
          createdAt: target.createdAt,
        },
      };
    });
  }

  public async deleteUser(
    id: string,
    actingAdminEmail?: string
  ): Promise<{ ok: boolean; error?: string }> {
    const envAdminConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const envEmail = envAdminConfigured ? process.env.ADMIN_EMAIL?.trim().toLowerCase() || '' : '';
    const actingLower = actingAdminEmail?.trim().toLowerCase() || '';

    return this.mutateState((state) => {
      const idx = state.users.findIndex((u) => u.id === id);
      if (idx === -1) {
        return { ok: false, error: 'User account not found.' };
      }
      const target = state.users[idx];
      const targetLower = target.email.toLowerCase();

      if (envEmail && targetLower === envEmail) {
        return {
          ok: false,
          error: 'The server environment Admin account cannot be deleted here.',
        };
      }
      if (actingLower && targetLower === actingLower) {
        return {
          ok: false,
          error: 'You cannot delete your own active Admin account.',
        };
      }
      if (target.role === 'admin' && !envAdminConfigured) {
        const otherAdmin =
          state.users.some((u) => u.id !== id && u.role === 'admin') ||
          Boolean(state.admin && state.admin.email.toLowerCase() !== targetLower);
        if (!otherAdmin) {
          return {
            ok: false,
            error: 'Cannot delete the only remaining Admin account.',
          };
        }
      }

      state.users.splice(idx, 1);
      if (state.admin && state.admin.email.toLowerCase() === targetLower) {
        const replacementAdmin = state.users.find((u) => u.role === 'admin');
        state.admin = replacementAdmin
          ? {
              email: replacementAdmin.email,
              passwordHash: replacementAdmin.passwordHash,
              salt: replacementAdmin.salt,
              claimedAt: replacementAdmin.createdAt,
            }
          : null;
      }

      return { ok: true };
    });
  }

  public listClientEnquiries(email: string): EnquiryRecord[] {
    const clean = email.trim().toLowerCase();
    return this.readState().enquiries.filter((e) => e.email.toLowerCase() === clean);
  }

  public saveUploadedImages(images: IncomingImagePayload[]): UploadedImageMeta[] {
    if (!Array.isArray(images) || images.length === 0) return [];
    if (images.length > 5) {
      throw new Error('Maximum 5 images allowed per enquiry.');
    }

    const saved: UploadedImageMeta[] = [];
    for (const img of images) {
      if (!img || typeof img.dataBase64 !== 'string') {
        throw new Error('Invalid image attachment payload.');
      }
      const cleanBase64 = img.dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      const buf = Buffer.from(cleanBase64, 'base64');
      if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
        throw new Error('Each image must be between 1 byte and 5 MB.');
      }
      const detectedMime = detectImageMimeFromMagicBytes(buf);
      if (!detectedMime) {
        throw new Error('Only valid JPG, PNG, or WebP images are accepted.');
      }
      const ext = MIME_TO_EXT[detectedMime];
      const safeFilename = `${crypto.randomUUID()}${ext}`;
      const targetPath = path.resolve(this.uploadsDir, safeFilename);
      if (!targetPath.startsWith(this.uploadsDir + path.sep)) {
        throw new Error('Invalid upload target path.');
      }
      fs.writeFileSync(targetPath, buf);
      saved.push({
        filename: safeFilename,
        originalName: path.basename(String(img.name || `upload${ext}`)).slice(0, 120),
        mimeType: detectedMime,
        sizeBytes: buf.length,
      });
    }
    return saved;
  }

  public resolveSafeUploadPath(filename: string): string | null {
    const clean = path.basename(filename);
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(clean)) {
      return null;
    }
    const resolved = path.resolve(this.uploadsDir, clean);
    if (!resolved.startsWith(this.uploadsDir + path.sep)) {
      return null;
    }
    if (!fs.existsSync(resolved)) {
      return null;
    }
    return resolved;
  }

  public async createEnquiry(input: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    area: string;
    surveyDate: string;
    serviceRequired: string;
    propertyType: string;
    message: string;
    images?: IncomingImagePayload[];
  }): Promise<EnquiryRecord> {
    const savedImages = this.saveUploadedImages(input.images ?? []);
    const now = new Date().toISOString();
    const record: EnquiryRecord = {
      id: `TC-${crypto.randomInt(100000, 999999)}`,
      fullName: input.fullName.trim().slice(0, 120),
      email: input.email.trim().toLowerCase().slice(0, 160),
      phone: input.phone.trim().slice(0, 40),
      location: input.location.trim().slice(0, 160),
      area: input.area.trim().slice(0, 80),
      surveyDate: input.surveyDate.trim().slice(0, 40),
      serviceRequired: input.serviceRequired.trim().slice(0, 160),
      propertyType: input.propertyType.trim().slice(0, 60),
      message: input.message.trim().slice(0, 2000),
      status: 'New',
      images: savedImages,
      createdAt: now,
      updatedAt: now,
    };

    await this.mutateState((state) => {
      state.enquiries.unshift(record);
    });
    return record;
  }

  public listEnquiries(): EnquiryRecord[] {
    return this.readState().enquiries;
  }

  public async updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<EnquiryRecord | null> {
    return this.mutateState((state) => {
      const target = state.enquiries.find((e) => e.id === id);
      if (!target) return null;
      target.status = status;
      target.updatedAt = new Date().toISOString();
      return target;
    });
  }

  public async deleteEnquiry(id: string): Promise<boolean> {
    return this.mutateState((state) => {
      const idx = state.enquiries.findIndex((e) => e.id === id);
      if (idx === -1) return false;
      const [removed] = state.enquiries.splice(idx, 1);
      for (const img of removed.images) {
        const filePath = this.resolveSafeUploadPath(img.filename);
        if (filePath && fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch {
            // ignore unlink errors
          }
        }
      }
      return true;
    });
  }

  public async subscribeNewsletter(email: string): Promise<{ record: NewsletterRecord; alreadySubscribed: boolean }> {
    const cleanEmail = email.trim().toLowerCase().slice(0, 160);
    return this.mutateState((state) => {
      const existing = state.newsletter.find((n) => n.email === cleanEmail);
      if (existing) {
        return { record: existing, alreadySubscribed: true };
      }
      const record: NewsletterRecord = {
        email: cleanEmail,
        subscribedAt: new Date().toISOString(),
      };
      state.newsletter.unshift(record);
      return { record, alreadySubscribed: false };
    });
  }

  public listNewsletter(): NewsletterRecord[] {
    return this.readState().newsletter;
  }

  public getSiteContent(): SiteContent {
    return mergeSiteContent(this.readState().siteContent);
  }

  public async updateSiteContent(incoming: unknown): Promise<SiteContent> {
    const normalized = mergeSiteContent(incoming);
    await this.mutateState((state) => {
      state.siteContent = normalized;
    });
    return normalized;
  }

  public async resetSiteContent(): Promise<SiteContent> {
    await this.mutateState((state) => {
      delete state.siteContent;
    });
    return structuredClone(DEFAULT_SITE_CONTENT);
  }

  public saveCmsMedia(img: IncomingImagePayload): UploadedImageMeta {
    if (!img || typeof img.dataBase64 !== 'string') {
      throw new Error('Invalid image payload.');
    }
    const cleanBase64 = img.dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const buf = Buffer.from(cleanBase64, 'base64');
    if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
      throw new Error('Image must be between 1 byte and 5 MB.');
    }
    const detectedMime = detectImageMimeFromMagicBytes(buf);
    if (!detectedMime) {
      throw new Error('Only valid JPG, PNG, or WebP images are accepted.');
    }
    const ext = MIME_TO_EXT[detectedMime];
    const safeFilename = `cms-${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(this.uploadsDir, safeFilename);
    if (!targetPath.startsWith(this.uploadsDir + path.sep)) {
      throw new Error('Invalid upload target path.');
    }
    fs.writeFileSync(targetPath, buf);
    return {
      filename: safeFilename,
      originalName: path.basename(String(img.name || `media${ext}`)).slice(0, 120),
      mimeType: detectedMime,
      sizeBytes: buf.length,
    };
  }

  public resolveSafePublicMediaPath(filename: string): string | null {
    const clean = path.basename(filename);
    if (!/^cms-[a-f0-9-]+\.(jpg|png|webp)$/i.test(clean)) {
      return null;
    }
    const resolved = path.resolve(this.uploadsDir, clean);
    if (!resolved.startsWith(this.uploadsDir + path.sep)) {
      return null;
    }
    if (!fs.existsSync(resolved)) {
      return null;
    }
    return resolved;
  }
}
