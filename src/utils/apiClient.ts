import {
  mergeSiteContent,
  sanitizeAssetUrl,
  type SiteContent,
} from '../data/siteContentSchema';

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

export interface IncomingImagePayload {
  name: string;
  mimeType: string;
  dataBase64: string;
}

export function normalizeApiBase(rawBase?: string): string {
  const cleaned = (rawBase ?? '').trim().replace(/\/+$/, '');
  if (!cleaned || !/^https?:\/\//i.test(cleaned)) {
    const withoutLeadingApi = cleaned.replace(/^\/?api$/i, '');
    if (!withoutLeadingApi) return '';
    return withoutLeadingApi.startsWith('/') ? withoutLeadingApi.replace(/\/api$/i, '') : '';
  }
  return cleaned.replace(/\/api$/i, '');
}

const API_BASE = normalizeApiBase(
  typeof import.meta !== 'undefined' ? (import.meta as { env?: { VITE_API_BASE?: string } }).env?.VITE_API_BASE : ''
);

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function submitEnquiry(payload: {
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
}): Promise<{ enquiry: EnquiryRecord }> {
  return requestJson<{ enquiry: EnquiryRecord }>('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function subscribeNewsletter(
  email: string
): Promise<{ record: NewsletterRecord; alreadySubscribed: boolean }> {
  return requestJson<{ record: NewsletterRecord; alreadySubscribed: boolean }>(
    '/api/newsletter',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    }
  );
}

export type UserRole = 'admin' | 'client';

export async function fetchAuthStatus(token: string | null): Promise<{
  authenticated: boolean;
  email: string | null;
  role: UserRole | null;
  fullName: string | null;
}> {
  return requestJson('/api/auth/status', { method: 'GET' }, token);
}

export async function registerAccount(
  fullName: string,
  email: string,
  password: string
): Promise<{ token: string; email: string; role: UserRole; fullName: string; recoveryCode?: string }> {
  return requestJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  });
}

export async function loginClient(
  email: string,
  password: string
): Promise<{ token: string; email: string; role: UserRole; fullName?: string | null }> {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchAdminAuthStatus(token: string | null): Promise<{
  needsSetup: boolean;
  configuredByEnv: boolean;
  overriddenFromEnv?: boolean;
  hasEnvEmail?: boolean;
  authenticated: boolean;
  email: string | null;
  role: UserRole | null;
}> {
  return requestJson('/api/admin/auth/status', { method: 'GET' }, token);
}

export async function setupDedicatedAdmin(
  identifier: string,
  password: string
): Promise<{ token: string; email: string; role: UserRole; fullName?: string; recoveryCode?: string }> {
  return requestJson('/api/admin/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
}

export async function loginDedicatedAdmin(
  identifier: string,
  password: string
): Promise<{ token: string; email: string; role: UserRole; fullName?: string | null }> {
  return requestJson('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
}

export async function resetDedicatedAdminPassword(
  identifier: string,
  code: string,
  newPassword: string
): Promise<{ ok: boolean; message: string }> {
  return requestJson('/api/admin/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ identifier, code, newPassword }),
  });
}

export async function updateAdminCredentials(
  token: string,
  payload: { currentPassword: string; newIdentifier: string; newPassword?: string }
): Promise<{
  ok: boolean;
  token: string;
  email: string;
  role: UserRole;
  recoveryCode?: string;
  message: string;
}> {
  return requestJson(
    '/api/admin/auth/credentials',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function requestPasswordReset(
  email: string
): Promise<{ ok: boolean; emailSent: boolean; message: string }> {
  return requestJson('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPasswordWithCode(
  email: string,
  code: string,
  newPassword: string
): Promise<{ ok: boolean; message: string }> {
  return requestJson('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, code, newPassword }),
  });
}

export async function fetchClientEnquiries(
  token: string
): Promise<{ enquiries: EnquiryRecord[] }> {
  return requestJson('/api/client/enquiries', { method: 'GET' }, token);
}

export async function fetchAdminEnquiries(
  token: string
): Promise<{ enquiries: EnquiryRecord[] }> {
  return requestJson('/api/admin/enquiries', { method: 'GET' }, token);
}

export async function updateAdminEnquiryStatus(
  token: string,
  id: string,
  status: EnquiryStatus
): Promise<{ enquiry: EnquiryRecord }> {
  return requestJson(
    `/api/admin/enquiries/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    token
  );
}

export async function deleteAdminEnquiry(
  token: string,
  id: string
): Promise<{ ok: boolean }> {
  return requestJson(
    `/api/admin/enquiries/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

export async function fetchAdminNewsletter(
  token: string
): Promise<{ subscribers: NewsletterRecord[] }> {
  return requestJson('/api/admin/newsletter', { method: 'GET' }, token);
}

export function getAdminUploadUrl(filename: string): string {
  return `${API_BASE}/api/admin/uploads/${encodeURIComponent(filename)}`;
}

export function resolveMediaUrl(src?: string | null): string {
  const clean = sanitizeAssetUrl(src ?? '');
  if (!clean) return '';
  if (clean.startsWith('/api/') && API_BASE) {
    return `${API_BASE}${clean}`;
  }
  return clean;
}

export async function fetchSiteContent(): Promise<SiteContent> {
  const data = await requestJson<{ content?: unknown }>('/api/content', { method: 'GET' });
  return mergeSiteContent(data.content);
}

export async function saveAdminSiteContent(
  token: string,
  content: SiteContent
): Promise<SiteContent> {
  const data = await requestJson<{ content?: unknown }>(
    '/api/admin/content',
    {
      method: 'PUT',
      body: JSON.stringify({ content }),
    },
    token
  );
  return mergeSiteContent(data.content);
}

export async function resetAdminSiteContent(token: string): Promise<SiteContent> {
  const data = await requestJson<{ content?: unknown }>(
    '/api/admin/content/reset',
    { method: 'POST' },
    token
  );
  return mergeSiteContent(data.content);
}

export async function uploadAdminMedia(
  token: string,
  payload: IncomingImagePayload
): Promise<{
  filename: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}> {
  return requestJson(
    '/api/admin/media',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
  isEnvAdmin?: boolean;
}

export async function fetchAdminUsers(token: string): Promise<{
  users: AdminUserRecord[];
  configuredByEnv: boolean;
  envAdminEmail: string | null;
}> {
  return requestJson('/api/admin/users', { method: 'GET' }, token);
}

export async function createAdminUser(
  token: string,
  payload: { fullName: string; email: string; password: string; role: UserRole }
): Promise<{ user: AdminUserRecord; recoveryCode?: string }> {
  return requestJson(
    '/api/admin/users',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function updateAdminUserRole(
  token: string,
  id: string,
  role: UserRole
): Promise<{ user: AdminUserRecord }> {
  return requestJson(
    `/api/admin/users/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    },
    token
  );
}

export async function deleteAdminUser(
  token: string,
  id: string
): Promise<{ ok: boolean }> {
  return requestJson(
    `/api/admin/users/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}
