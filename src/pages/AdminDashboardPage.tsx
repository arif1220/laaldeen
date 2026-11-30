import { useState, useEffect, useCallback } from 'react';
import {
  Trash2,
  RefreshCw,
  LogOut,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  Image as ImageIcon,
  SlidersHorizontal,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  EnquiryRecord,
  EnquiryStatus,
  NewsletterRecord,
  UserRole,
  fetchAuthStatus,
  fetchAdminEnquiries,
  fetchAdminNewsletter,
  fetchAdminUsers,
  fetchClientEnquiries,
  updateAdminEnquiryStatus,
  deleteAdminEnquiry,
  getAdminUploadUrl,
  loginAdmin,
} from '../utils/apiClient';
import { CmsManager } from '../components/admin/CmsManager';
import { UserAccessManager } from '../components/admin/UserAccessManager';

interface AdminDashboardPageProps {
  token: string | null;
  adminEmail: string | null;
  role: UserRole;
  onAuthSuccess?: (token: string, email: string, role: UserRole) => void;
  onSignOut: () => void;
  onNavigate: (path: string) => void;
}

const STATUS_OPTIONS: EnquiryStatus[] = [
  'New',
  'Survey Scheduled',
  'Quoted',
  'Completed',
];

function SecureAttachmentPreview({
  filename,
  originalName,
  token,
}: {
  filename: string;
  originalName: string;
  token: string;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    fetch(getAdminUploadUrl(filename), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (active && blob) {
          objectUrl = URL.createObjectURL(blob);
          setBlobUrl(objectUrl);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [filename, token]);

  if (!blobUrl) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#FCFBF9] border border-[#271316]/15 text-[#66585A]">
        <ImageIcon className="w-3 h-3" />
        <span>{originalName}</span>
      </span>
    );
  }

  return (
    <a
      href={blobUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={originalName}
      className="block w-16 h-16 overflow-hidden border border-[#271316]/15 bg-[#ECE6DF]"
    >
      <img src={blobUrl} alt={originalName} className="w-full h-full object-cover" />
    </a>
  );
}

export function AdminDashboardPage({
  token,
  adminEmail,
  role,
  onAuthSuccess,
  onSignOut,
  onNavigate,
}: AdminDashboardPageProps) {
  const isAdmin = role === 'admin';
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterRecord[]>([]);
  const [userCount, setUserCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'enquiries' | 'newsletter' | 'cms' | 'users'>('enquiries');
  const [showAdminUnlock, setShowAdminUnlock] = useState(false);
  const [unlockEmail, setUnlockEmail] = useState('');
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [authDiagnostics, setAuthDiagnostics] = useState<{
    configuredByEnv: boolean;
    hasEnvEmail: boolean;
    adminEmailHint: string | null;
  } | null>(null);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      if (isAdmin) {
        const [enqRes, newsRes, usersRes] = await Promise.all([
          fetchAdminEnquiries(token),
          fetchAdminNewsletter(token),
          fetchAdminUsers(token),
        ]);
        setEnquiries(enqRes.enquiries);
        setSubscribers(newsRes.subscribers);
        setUserCount(usersRes.users.length);
      } else {
        const [enqRes, statusRes] = await Promise.all([
          fetchClientEnquiries(token),
          fetchAuthStatus(token).catch(() => null),
        ]);
        setEnquiries(enqRes.enquiries);
        setSubscribers([]);
        setUserCount(0);
        if (statusRes) {
          setAuthDiagnostics({
            configuredByEnv: Boolean(statusRes.configuredByEnv),
            hasEnvEmail: Boolean(statusRes.hasEnvEmail),
            adminEmailHint: statusRes.adminEmailHint ?? null,
          });
          if (statusRes.configuredByEnv && !statusRes.hasEnvEmail && adminEmail) {
            setUnlockEmail((prev) => prev || adminEmail);
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portal data.');
    } finally {
      setLoading(false);
    }
  }, [token, isAdmin, adminEmail]);

  useEffect(() => {
    if (!token) {
      onNavigate('/sign-in');
      return;
    }
    loadData();
  }, [token, loadData, onNavigate]);

  if (!token) {
    return null;
  }

  const handleStatusChange = async (id: string, status: EnquiryStatus) => {
    if (!isAdmin) return;
    try {
      const { enquiry } = await updateAdminEnquiryStatus(token, id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? enquiry : e)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleAdminUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (!unlockEmail.trim() || !unlockPassword) {
      setUnlockError('Please enter your Admin Email and Admin Password.');
      return;
    }
    setUnlocking(true);
    try {
      const res = await loginAdmin(unlockEmail.trim(), unlockPassword);
      if (res.role !== 'admin') {
        setUnlockError(
          authDiagnostics?.configuredByEnv
            ? 'This password belongs to a Client account. Enter your server ADMIN_PASSCODE (not your Client signup password) to open the Admin Console & Website CMS.'
            : `This account only has Client access. Sign in with the Admin account (${
                authDiagnostics?.adminEmailHint ?? 'claimed Admin'
              }), or configure ADMIN_EMAIL & ADMIN_PASSCODE in server environment variables.`
        );
        return;
      }
      setUnlockPassword('');
      setShowAdminUnlock(false);
      if (onAuthSuccess) {
        onAuthSuccess(res.token, res.email, res.role);
        onNavigate('/admin');
      }
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Invalid admin credentials.');
    } finally {
      setUnlocking(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    try {
      await deleteAdminEnquiry(token, id);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#271316]/12 pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#771926] font-medium">
            {isAdmin ? "LAALDEEN & SON'S · Operations Console" : "LAALDEEN & SON'S · Client Portal"}
          </p>
          <h1 className="font-serif text-4xl text-[#271316] font-normal mt-1">
            {isAdmin ? 'Site Survey & Enquiry Manager' : 'My Site Survey Enquiries'}
          </h1>
          {adminEmail && (
            <p className="text-xs text-[#66585A] mt-1">
              Signed in as {adminEmail} ({isAdmin ? 'Admin' : 'Client'})
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('/tiles-crafts/book-survey')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#681420] text-xs font-medium text-[#681420] hover:bg-[#681420]/5"
            >
              <span>Book New Survey</span>
            </button>
          )}
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#271316]/20 text-xs font-medium text-[#271316] hover:border-[#681420]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#681420] text-white text-xs font-medium hover:bg-[#7A1A27]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      {isAdmin && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`px-4 py-2 text-xs font-medium rounded-[4px] border ${
              activeTab === 'enquiries'
                ? 'bg-[#681420] text-white border-[#681420]'
                : 'bg-white text-[#271316] border-[#271316]/15 hover:border-[#681420]/50'
            }`}
          >
            Site Survey Enquiries ({enquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('newsletter')}
            className={`px-4 py-2 text-xs font-medium rounded-[4px] border ${
              activeTab === 'newsletter'
                ? 'bg-[#681420] text-white border-[#681420]'
                : 'bg-white text-[#271316] border-[#271316]/15 hover:border-[#681420]/50'
            }`}
          >
            Newsletter Subscribers ({subscribers.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cms')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[4px] border ${
              activeTab === 'cms'
                ? 'bg-[#681420] text-white border-[#681420]'
                : 'bg-white text-[#271316] border-[#271316]/15 hover:border-[#681420]/50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Website Content &amp; Logo (CMS)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[4px] border ${
              activeTab === 'users'
                ? 'bg-[#681420] text-white border-[#681420]'
                : 'bg-white text-[#271316] border-[#271316]/15 hover:border-[#681420]/50'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>User Access ({userCount})</span>
          </button>
        </div>
      )}

      {!isAdmin && (
        <div className="mt-6 bg-white border border-[#681420]/25 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#681420] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#271316]">
                  Viewing Client Portal — Website CMS &amp; All Enquiries Require Admin Sign-in
                </h2>
                <p className="text-xs text-[#66585A] mt-0.5">
                  You are signed in with a Client account. Looking for Website Content CMS, Logo
                  Upload, User Access, or all customer enquiries? Switch to the Admin account below.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAdminUnlock((prev) => !prev)}
              className="px-4 py-2 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium shrink-0"
            >
              {showAdminUnlock ? 'Close' : 'Switch to Admin'}
            </button>
          </div>

          {showAdminUnlock && (
            <div className="pt-4 border-t border-[#271316]/10 space-y-4">
              {authDiagnostics && (
                <div className="p-3 bg-[#FCFBF9] border border-[#271316]/12 text-xs text-[#271316] leading-relaxed space-y-1">
                  {authDiagnostics.configuredByEnv ? (
                    authDiagnostics.hasEnvEmail ? (
                      <p>
                        <strong>Server Admin mode active:</strong> Sign in with your configured{' '}
                        <code>ADMIN_EMAIL</code> (
                        <strong className="font-mono">{authDiagnostics.adminEmailHint}</strong>) and{' '}
                        <code>ADMIN_PASSCODE</code>. Do not enter your Client signup password.
                      </p>
                    ) : (
                      <p>
                        <strong>Server ADMIN_PASSCODE is active:</strong> Enter your email and the
                        server <code>ADMIN_PASSCODE</code> (not your Client signup password).
                      </p>
                    )
                  ) : (
                    <>
                      <p>
                        <strong>ADMIN_PASSCODE is not set in server environment variables.</strong>{' '}
                        Admin access is currently locked to{' '}
                        <strong className="font-mono">
                          {authDiagnostics.adminEmailHint ?? 'an existing Admin account'}
                        </strong>
                        .
                      </p>
                      <p className="text-[#66585A]">
                        If you are the site owner and want <strong>{adminEmail ?? 'your email'}</strong>{' '}
                        to be Admin: add{' '}
                        <code className="text-[#271316]">
                          ADMIN_EMAIL={adminEmail ?? 'your-email@example.com'}
                        </code>{' '}
                        and <code className="text-[#271316]">ADMIN_PASSCODE=YourStrongPassword</code>{' '}
                        in Hostinger Environment Variables and redeploy.
                      </p>
                    </>
                  )}
                </div>
              )}

              <form
                onSubmit={handleAdminUnlock}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
              >
                <div>
                  <label htmlFor="admin-unlock-email" className="block text-xs font-medium mb-1">
                    Admin Email
                  </label>
                  <input
                    id="admin-unlock-email"
                    type="email"
                    value={unlockEmail}
                    onChange={(e) => setUnlockEmail(e.target.value)}
                    placeholder={
                      authDiagnostics?.adminEmailHint
                        ? `e.g. ${authDiagnostics.adminEmailHint}`
                        : 'admin@laaldeenandsons.com'
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15"
                  />
                </div>
                <div>
                  <label htmlFor="admin-unlock-pass" className="block text-xs font-medium mb-1">
                    {authDiagnostics?.configuredByEnv
                      ? 'Admin Password (ADMIN_PASSCODE)'
                      : 'Admin Password'}
                  </label>
                  <input
                    id="admin-unlock-pass"
                    type="password"
                    value={unlockPassword}
                    onChange={(e) => setUnlockPassword(e.target.value)}
                    placeholder={
                      authDiagnostics?.configuredByEnv
                        ? 'Enter server ADMIN_PASSCODE'
                        : 'Enter Admin account password'
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15"
                  />
                </div>
                <button
                  type="submit"
                  disabled={unlocking}
                  className="py-2.5 px-4 rounded-full bg-[#681420] hover:bg-[#7A1A27] disabled:opacity-60 text-white text-xs font-medium"
                >
                  {unlocking ? 'Verifying...' : 'Unlock Admin Console'}
                </button>
                {unlockError && (
                  <p className="sm:col-span-3 text-xs text-[#9E1B2B]">{unlockError}</p>
                )}
              </form>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 bg-[#FFF5F5] border border-[#9E1B2B]/30 text-xs text-[#9E1B2B]">
          {error}
        </div>
      )}

      {isAdmin && activeTab === 'cms' ? (
        <div className="mt-6">
          <CmsManager token={token} onNavigate={onNavigate} />
        </div>
      ) : isAdmin && activeTab === 'users' ? (
        <div className="mt-6">
          <UserAccessManager
            token={token}
            currentAdminEmail={adminEmail}
            onUserCountChange={setUserCount}
          />
        </div>
      ) : loading ? (
        <div className="mt-8 bg-white border border-[#271316]/12 p-10 text-center text-sm text-[#66585A]">
          Loading backend records...
        </div>
      ) : activeTab === 'enquiries' ? (
        enquiries.length === 0 ? (
          <div className="mt-8 bg-white border border-[#271316]/12 p-10 text-center">
            <p className="text-sm text-[#66585A]">
              No enquiries submitted yet. Requests submitted via Book a Site Survey or Contact Us
              will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {enquiries.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#271316]/12 p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#271316]/10 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#66585A]">
                      <span className="font-semibold text-[#771926] tabular-nums">{item.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.serviceRequired}</span>
                      {item.propertyType && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.propertyType}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl text-[#271316] font-normal mt-1">
                      {item.fullName}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3">
                    {isAdmin ? (
                      <>
                        <label htmlFor={`status-${item.id}`} className="sr-only">
                          Status for {item.fullName}
                        </label>
                        <select
                          id={`status-${item.id}`}
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value as EnquiryStatus)
                          }
                          className="px-3 py-1.5 text-xs bg-[#FCFBF9] border border-[#271316]/20"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Delete enquiry ${item.id}`}
                          className="p-2 border border-[#271316]/15 text-[#66585A] hover:text-[#9E1B2B] hover:border-[#9E1B2B]/40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <span className="px-3 py-1 text-xs font-medium bg-[#FCFBF9] border border-[#271316]/15 text-[#771926]">
                        {item.status}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#271316]">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#771926] shrink-0" />
                    <a href={`tel:${item.phone}`} className="hover:underline tabular-nums">
                      {item.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#771926] shrink-0" />
                    <a href={`mailto:${item.email}`} className="hover:underline truncate">
                      {item.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#771926] shrink-0" />
                    <span>
                      {item.location}
                      {item.area ? ` (${item.area})` : ''}
                    </span>
                  </div>
                </div>

                {item.surveyDate && (
                  <p className="text-xs text-[#66585A]">
                    Preferred Survey Date:{' '}
                    <strong className="text-[#271316] tabular-nums">{item.surveyDate}</strong>
                  </p>
                )}

                {item.message && (
                  <p className="text-xs text-[#271316] bg-[#FCFBF9] border border-[#271316]/10 p-3 leading-relaxed">
                    {item.message}
                  </p>
                )}

                {item.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.images.map((img) => (
                      <SecureAttachmentPreview
                        key={img.filename}
                        filename={img.filename}
                        originalName={img.originalName}
                        token={token}
                      />
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <a
                    href={`https://wa.me/92${item.phone.replace(/\D/g, '').replace(/^0/, '')}?text=${encodeURIComponent(
                      `Assalam o Alaikum ${item.fullName}, regarding your Tiles Crafts enquiry ${item.id} for ${item.serviceRequired} in ${item.location}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#771926] hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Reply on WhatsApp</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )
      ) : subscribers.length === 0 ? (
        <div className="mt-8 bg-white border border-[#271316]/12 p-10 text-center">
          <p className="text-sm text-[#66585A]">No newsletter subscribers yet.</p>
        </div>
      ) : (
        <div className="mt-6 bg-white border border-[#271316]/12 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FCFBF9] border-b border-[#271316]/10 text-[#66585A]">
              <tr>
                <th className="py-3 px-4 font-medium">Email Address</th>
                <th className="py-3 px-4 font-medium">Subscribed At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#271316]/10">
              {subscribers.map((sub) => (
                <tr key={sub.email}>
                  <td className="py-3 px-4 font-medium text-[#271316]">{sub.email}</td>
                  <td className="py-3 px-4 text-[#66585A] tabular-nums">
                    {new Date(sub.subscribedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
