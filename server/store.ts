import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type EnquiryStatus = 'New' | 'Survey Scheduled' | 'Quoted' | 'Completed';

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

export interface DatabaseState {
  enquiries: EnquiryRecord[];
  newsletter: NewsletterRecord[];
  admin: AdminAccountRecord | null;
}

export interface IncomingImagePayload {
  name: string;
  mimeType: string;
  dataBase64: string;
}

let RUNTIME_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

export function initSessionSecret(dataDir: string): void {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return;
  const secretPath = path.join(path.resolve(dataDir), '.session_secret');
  try {
    if (fs.existsSync(secretPath)) {
      const stored = fs.readFileSync(secretPath, 'utf8').trim();
      if (stored.length >= 32) {
        RUNTIME_SESSION_SECRET = stored;
        return;
      }
    }
    fs.mkdirSync(path.dirname(secretPath), { recursive: true });
    fs.writeFileSync(secretPath, RUNTIME_SESSION_SECRET, { encoding: 'utf8', mode: 0o600 });
  } catch {
    // fallback to in-memory runtime secret
  }
}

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

export function createSessionToken(email: string, ttlSeconds = 60 * 60 * 12): string {
  const payload = {
    sub: email,
    role: 'admin',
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

export function verifySessionToken(token: string): { email: string } | null {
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
      exp?: number;
    };
    if (
      !parsed.sub ||
      parsed.role !== 'admin' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { email: parsed.sub };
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
    initSessionSecret(this.dataDir);
    if (!fs.existsSync(this.dbPath)) {
      const initial: DatabaseState = {
        enquiries: [],
        newsletter: [],
        admin: null,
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
      };
    } catch {
      return { enquiries: [], newsletter: [], admin: null };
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

  public getAuthStatus(): { needsSetup: boolean; configuredByEnv: boolean; adminEmail: string | null } {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      return {
        needsSetup: false,
        configuredByEnv: true,
        adminEmail: process.env.ADMIN_EMAIL?.trim() || 'admin@laaldeenandsons.com',
      };
    }
    const state = this.readState();
    return {
      needsSetup: state.admin === null,
      configuredByEnv: false,
      adminEmail: state.admin?.email ?? null,
    };
  }

  public async claimInitialAdmin(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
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
      if (state.admin !== null) {
        return { ok: false, error: 'Admin account has already been claimed.' };
      }
      const { hash, salt } = hashPassword(password);
      state.admin = {
        email: cleanEmail,
        passwordHash: hash,
        salt,
        claimedAt: new Date().toISOString(),
      };
      return { ok: true };
    });
  }

  public verifyAdminCredentials(email: string, password: string): { ok: boolean; adminEmail?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      const explicitEnvEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      if (explicitEnvEmail && cleanEmail !== explicitEnvEmail) {
        return { ok: false };
      }
      if (constantTimeStringEqual(password, envPass)) {
        return { ok: true, adminEmail: explicitEnvEmail || cleanEmail || 'admin@laaldeenandsons.com' };
      }
      return { ok: false };
    }

    const state = this.readState();
    if (!state.admin) return { ok: false };
    if (cleanEmail !== state.admin.email.toLowerCase()) return { ok: false };
    const valid = verifyPassword(password, state.admin.passwordHash, state.admin.salt);
    return valid ? { ok: true, adminEmail: state.admin.email } : { ok: false };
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
}
