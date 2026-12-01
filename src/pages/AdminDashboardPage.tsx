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
  Users,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import {
  EnquiryRecord,
  EnquiryStatus,
  NewsletterRecord,
  UserRole,
  fetchAdminAuthStatus,
  setupDedicatedAdmin,
  loginDedicatedAdmin,
  resetDedicatedAdminPassword,
  updateAdminCredentials,
  fetchAdminEnquiries,
  fetchAdminNewsletter,
  fetchAdminUsers,
  fetchClientEnquiries,
  updateAdminEnquiryStatus,
  deleteAdminEnquiry,
  getAdminUploadUrl,
} from '../utils/apiClient';
import { CmsManager } from '../components/admin/CmsManager';
import { UserAccessManager } from '../components/admin/UserAccessManager';

interface AdminDashboardPageProps {
  portalMode?: 'admin' | 'client';
  token: string | null;
  adminEmail: string | null;
  role: UserRole | null;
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

function DedicatedAdminLoginView({
  onAuthSuccess,
  onNavigate,
}: {
  onAuthSuccess?: (token: string, email: string, role: UserRole) => void;
  onNavigate: (path: string) => void;
}) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [configuredByEnv, setConfiguredByEnv] = useState(false);
  const [mode, setMode] = useState<'login' | 'setup' | 'forgot'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryInput, setRecoveryInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [issuedRecovery, setIssuedRecovery] = useState<{
    code: string;
    token: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminAuthStatus(null)
      .then((res) => {
        if (!active) return;
        setNeedsSetup(res.needsSetup);
        setConfiguredByEnv(res.configuredByEnv);
        if (res.needsSetup) {
          setMode('setup');
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to reach Admin authentication service.');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const cleanId = identifier.trim();
    if (cleanId.length < 3) {
      setError('Please enter your Admin username or email (at least 3 characters).');
      return;
    }

    if (mode === 'setup') {
      if (password.length < 8) {
        setError('Admin password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await setupDedicatedAdmin(cleanId, password);
        if (res.recoveryCode) {
          setIssuedRecovery({
            code: res.recoveryCode,
            token: res.token,
            email: res.email,
          });
        } else if (onAuthSuccess) {
          onAuthSuccess(res.token, res.email, 'admin');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to create Admin account.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'forgot') {
      if (!recoveryInput.trim()) {
        setError('Please enter your Admin Recovery Code.');
        return;
      }
      if (password.length < 8) {
        setError('New password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await resetDedicatedAdminPassword(cleanId, recoveryInput.trim(), password);
        setPassword('');
        setConfirmPassword('');
        setRecoveryInput('');
        setMode('login');
        setNotice(res.message);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to reset Admin password.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your Admin password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await loginDedicatedAdmin(cleanId, password);
      if (onAuthSuccess) {
        onAuthSuccess(res.token, res.email, 'admin');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid Admin username/email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (issuedRecovery) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-[#271316]/15 shadow-lg p-8 space-y-5">
          <div className="flex items-center gap-2 text-[#771926]">
            <ShieldCheck className="w-5 h-5" />
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold">
              Admin Credentials Created
            </p>
          </div>
          <h1 className="font-serif text-3xl text-[#271316] font-normal">
            Save Your Admin Recovery Code
          </h1>
          <p className="text-xs text-[#66585A] leading-relaxed">
            Keep this private recovery code safe. If you ever forget your Admin password for{' '}
            <strong className="text-[#271316]">{issuedRecovery.email}</strong>, you can reset it
            directly on this Admin page using this code.
          </p>
          <div className="p-4 bg-[#FCFBF9] border border-[#681420]/30 text-center">
            <span className="font-mono text-lg tracking-widest font-semibold text-[#681420]">
              {issuedRecovery.code}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onAuthSuccess) {
                onAuthSuccess(issuedRecovery.token, issuedRecovery.email, 'admin');
              }
            }}
            className="w-full py-3 rounded-full bg-[#681420] hover:bg-[#7A1A27] text-white text-xs font-medium"
          >
            Enter Admin Console
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-[#271316]/15 shadow-[0_24px_60px_-20px_rgba(39,19,22,0.16)] p-8">
        <div className="flex items-center gap-2 text-[#771926]">
          <Lock className="w-4 h-4" />
          <p className="text-[11px] uppercase tracking-[0.18em] font-semibold">
            Restricted Admin Portal
          </p>
        </div>
        <h1 className="font-serif text-3xl text-[#271316] font-normal mt-2">
          {mode === 'setup'
            ? 'Create Admin Login & Password'
            : mode === 'forgot'
              ? 'Reset Admin Password'
              : 'Admin Sign In'}
        </h1>
        <p className="mt-1.5 text-xs text-[#66585A] leading-relaxed">
          {mode === 'setup'
            ? 'Set up your dedicated Admin username or email and password (completely separate from customer accounts). You can change both anytime inside the Admin Console.'
            : mode === 'forgot'
              ? 'Enter your Admin username or email along with your saved Admin Recovery Code.'
              : 'Sign in with your dedicated Admin username or email and Admin password to manage enquiries, content, logo, and team access.'}
        </p>

        {!needsSetup && (
          <div className="mt-4 flex flex-wrap gap-2 border-b border-[#271316]/10 pb-3 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setNotice(null);
              }}
              className={`px-3 py-1 rounded-[3px] ${
                mode === 'login'
                  ? 'bg-[#681420] text-white font-medium'
                  : 'text-[#66585A] hover:text-[#271316]'
              }`}
            >
              Admin Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('forgot');
                setError(null);
                setNotice(null);
              }}
              className={`px-3 py-1 rounded-[3px] ${
                mode === 'forgot'
                  ? 'bg-[#681420] text-white font-medium'
                  : 'text-[#66585A] hover:text-[#271316]'
              }`}
            >
              Reset with Recovery Code
            </button>
          </div>
        )}

        {mode === 'forgot' && configuredByEnv && !needsSetup && (
          <p className="mt-3 text-[11px] text-[#66585A] bg-[#FCFBF9] border border-[#271316]/10 p-3 leading-relaxed">
            Use your saved Admin Recovery Code to reset any dashboard-managed Admin password. If you
            still sign in using your initial server passcode and forgot it, sign in inside the Admin
            Console to rotate it or update your server environment settings.
          </p>
        )}

        {statusLoading ? (
          <p className="mt-6 text-xs text-[#66585A]">Checking Admin portal status...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="admin-identifier" className="block text-xs font-medium mb-1">
                Admin Username or Email
              </label>
              <input
                id="admin-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. laaldeen_admin or owner@laaldeenandsons.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
              />
            </div>

            {mode === 'forgot' && (
              <div>
                <label htmlFor="admin-recovery-code" className="block text-xs font-medium mb-1">
                  Admin Recovery Code
                </label>
                <input
                  id="admin-recovery-code"
                  type="text"
                  value={recoveryInput}
                  onChange={(e) => setRecoveryInput(e.target.value)}
                  placeholder="e.g. A1B2-C3D4"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 uppercase focus:border-[#681420] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium mb-1">
                {mode === 'setup'
                  ? 'Choose Admin Password (min 8 chars)'
                  : mode === 'forgot'
                    ? 'New Admin Password (min 8 chars)'
                    : 'Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
              />
            </div>

            {(mode === 'setup' || mode === 'forgot') && (
              <div>
                <label htmlFor="admin-confirm-password" className="block text-xs font-medium mb-1">
                  Confirm Admin Password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
                />
              </div>
            )}

            {notice && (
              <p className="text-xs text-[#271316] bg-[#FCFBF9] border border-[#271316]/15 p-3">
                {notice}
              </p>
            )}
            {error && <p className="text-xs text-[#9E1B2B]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#681420] hover:bg-[#7A1A27] disabled:opacity-60 text-white text-xs font-medium transition-colors"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'setup'
                  ? 'Save Admin Login & Enter Console'
                  : mode === 'forgot'
                    ? 'Update Admin Password'
                    : 'Sign in to Admin Console'}
            </button>

            <div className="pt-2 text-center">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="text-[11px] text-[#66585A] hover:text-[#271316] underline underline-offset-4"
              >
                Return to Website
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function AdminSecurityManager({
  token,
  currentAdminEmail,
  onCredentialsUpdated,
}: {
  token: string;
  currentAdminEmail: string | null;
  onCredentialsUpdated: (nextToken: string, nextEmail: string) => void;
}) {
  const [configuredByEnv, setConfiguredByEnv] = useState(false);
  const [overriddenFromEnv, setOverriddenFromEnv] = useState(false);
  const [newIdentifier, setNewIdentifier] = useState(currentAdminEmail ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [issuedRecoveryCode, setIssuedRecoveryCode] = useState<string | null>(null);

  useEffect(() => {
    setNewIdentifier(currentAdminEmail ?? '');
  }, [currentAdminEmail]);

  useEffect(() => {
    fetchAdminAuthStatus(token)
      .then((res) => {
        setConfiguredByEnv(res.configuredByEnv);
        setOverriddenFromEnv(Boolean(res.overriddenFromEnv));
      })
      .catch(() => undefined);
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanId = newIdentifier.trim().toLowerCase();
    if (cleanId.length < 3) {
      setError('Admin username or email must be at least 3 characters.');
      return;
    }
    if (!currentPassword) {
      setError('Please enter your current Admin password to confirm changes.');
      return;
    }
    if (newPassword && newPassword.length < 8) {
      setError('New Admin password must be at least 8 characters.');
      return;
    }
    if (newPassword && newPassword !== confirmNewPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await updateAdminCredentials(token, {
        currentPassword,
        newIdentifier: cleanId,
        newPassword: newPassword || undefined,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setConfiguredByEnv(false);
      if (configuredByEnv) {
        setOverriddenFromEnv(true);
      }
      if (res.recoveryCode) {
        setIssuedRecoveryCode(res.recoveryCode);
      }
      onCredentialsUpdated(res.token, res.email);
      setSuccessMsg(`Admin credentials updated. Active Admin ID: ${res.email}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update Admin credentials.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-[#271316]/12 p-6 sm:p-8 max-w-2xl space-y-6">
      <div className="flex items-start gap-3 border-b border-[#271316]/10 pb-5">
        <KeyRound className="w-5 h-5 text-[#771926] shrink-0 mt-0.5" />
        <div>
          <h2 className="font-serif text-2xl text-[#271316] font-normal">
            Admin Username &amp; Password Settings
          </h2>
          <p className="text-xs text-[#66585A] mt-1 leading-relaxed">
            Your Admin login ID and password are completely isolated from customer accounts. Update
            your Admin username/email or rotate your Admin password below anytime.
          </p>
        </div>
      </div>

      {configuredByEnv && (
        <div className="p-4 bg-[#FCFBF9] border border-[#681420]/25 text-xs text-[#271316] leading-relaxed">
          <strong>Initial Server Passcode Active:</strong> Enter your current server passcode below
          to switch to a custom dashboard Admin Username/Email &amp; Password and generate a
          private Recovery Code.
        </div>
      )}

      {overriddenFromEnv && !configuredByEnv && (
        <div className="p-4 bg-[#FCFBF9] border border-[#271316]/15 text-xs text-[#66585A] leading-relaxed">
          <strong className="text-[#271316]">Custom Dashboard Credentials Active:</strong> Your
          updated Admin login and password now override the initial server passcode.
        </div>
      )}

      {issuedRecoveryCode && (
        <div className="p-4 bg-[#FFFDF7] border border-[#B07A28]/40 text-xs text-[#271316] space-y-1.5">
          <p className="font-semibold">Save Your New Admin Recovery Code</p>
          <p className="font-mono text-base font-bold tracking-widest text-[#681420]">
            {issuedRecoveryCode}
          </p>
          <p className="text-[#66585A]">
            Keep this private code safe. If you ever forget your Admin password, use &ldquo;Reset
            with Recovery Code&rdquo; on the Admin Sign In page.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="sec-admin-id" className="block text-xs font-medium text-[#271316] mb-1">
            Admin Username or Email
          </label>
          <input
            id="sec-admin-id"
            type="text"
            value={newIdentifier}
            onChange={(e) => setNewIdentifier(e.target.value)}
            placeholder="e.g. laaldeen_admin or owner@laaldeenandsons.com"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="sec-current-pass"
            className="block text-xs font-medium text-[#271316] mb-1"
          >
            Current Admin Password (required)
          </label>
          <input
            id="sec-current-pass"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="sec-new-pass" className="block text-xs font-medium text-[#271316] mb-1">
              New Admin Password (min 8 chars)
            </label>
            <input
              id="sec-new-pass"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="sec-confirm-pass"
              className="block text-xs font-medium text-[#271316] mb-1"
            >
              Confirm New Admin Password
            </label>
            <input
              id="sec-confirm-pass"
              type="password"
              autoComplete="new-password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Re-type new password"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
            />
          </div>
        </div>

        {successMsg && (
          <p className="flex items-center gap-2 text-xs text-[#1B5E20] bg-[#F1F8E9] border border-[#1B5E20]/20 p-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </p>
        )}
        {error && <p className="text-xs text-[#9E1B2B]">{error}</p>}

        <div className="pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-[#681420] hover:bg-[#7A1A27] disabled:opacity-60 text-white text-xs font-medium transition-colors"
          >
            {saving ? 'Updating Credentials...' : 'Save Admin Login & Password'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AdminDashboardPage({
  portalMode = 'admin',
  token,
  adminEmail,
  role,
  onAuthSuccess,
  onSignOut,
  onNavigate,
}: AdminDashboardPageProps) {
  const isAdminSession = Boolean(token && role === 'admin');
  const isClientSession = Boolean(token && role === 'client');

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterRecord[]>([]);
  const [userCount, setUserCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'enquiries' | 'newsletter' | 'cms' | 'users' | 'security'
  >('enquiries');

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      if (portalMode === 'admin' && isAdminSession) {
        const [enqRes, newsRes, usersRes] = await Promise.all([
          fetchAdminEnquiries(token),
          fetchAdminNewsletter(token),
          fetchAdminUsers(token),
        ]);
        setEnquiries(enqRes.enquiries);
        setSubscribers(newsRes.subscribers);
        setUserCount(usersRes.users.length);
      } else if (portalMode === 'client' && isClientSession) {
        const enqRes = await fetchClientEnquiries(token);
        setEnquiries(enqRes.enquiries);
        setSubscribers([]);
        setUserCount(0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portal data.');
    } finally {
      setLoading(false);
    }
  }, [token, portalMode, isAdminSession, isClientSession]);

  useEffect(() => {
    if (portalMode === 'client') {
      if (!isClientSession) {
        onNavigate('/sign-in');
        return;
      }
      loadData();
      return;
    }

    if (isAdminSession) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [portalMode, isAdminSession, isClientSession, loadData, onNavigate]);

  if (portalMode === 'client' && !isClientSession) {
    return null;
  }

  // Dedicated Admin Portal Gate — completely separate from public /sign-in
  if (portalMode === 'admin' && !isAdminSession) {
    return <DedicatedAdminLoginView onAuthSuccess={onAuthSuccess} onNavigate={onNavigate} />;
  }

  const handleStatusChange = async (id: string, status: EnquiryStatus) => {
    if (!isAdminSession || !token) return;
    try {
      const { enquiry } = await updateAdminEnquiryStatus(token, id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? enquiry : e)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdminSession || !token) return;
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
            {isAdminSession ? "LAALDEEN & SON'S · Admin Console" : "LAALDEEN & SON'S · Client Portal"}
          </p>
          <h1 className="font-serif text-4xl text-[#271316] font-normal mt-1">
            {isAdminSession ? 'Site Survey & Website Console' : 'My Site Survey Enquiries'}
          </h1>
          {adminEmail && (
            <p className="text-xs text-[#66585A] mt-1">
              Signed in as {adminEmail} ({isAdminSession ? 'Admin' : 'Client'})
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!isAdminSession && (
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

      {/* Admin Tabs */}
      {isAdminSession && (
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
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-[4px] border ${
              activeTab === 'security'
                ? 'bg-[#681420] text-white border-[#681420]'
                : 'bg-white text-[#271316] border-[#271316]/15 hover:border-[#681420]/50'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Admin Login &amp; Password</span>
          </button>
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 bg-[#FFF5F5] border border-[#9E1B2B]/30 text-xs text-[#9E1B2B]">
          {error}
        </div>
      )}

      {isAdminSession && activeTab === 'cms' && token ? (
        <div className="mt-6">
          <CmsManager token={token} onNavigate={onNavigate} />
        </div>
      ) : isAdminSession && activeTab === 'users' && token ? (
        <div className="mt-6">
          <UserAccessManager
            token={token}
            currentAdminEmail={adminEmail}
            onUserCountChange={setUserCount}
          />
        </div>
      ) : isAdminSession && activeTab === 'security' && token ? (
        <div className="mt-6">
          <AdminSecurityManager
            token={token}
            currentAdminEmail={adminEmail}
            onCredentialsUpdated={(nextToken, nextEmail) => {
              if (onAuthSuccess) {
                onAuthSuccess(nextToken, nextEmail, 'admin');
              }
            }}
          />
        </div>
      ) : loading ? (
        <div className="mt-8 bg-white border border-[#271316]/12 p-10 text-center text-sm text-[#66585A]">
          Loading backend records...
        </div>
      ) : activeTab === 'enquiries' || !isAdminSession ? (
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
                    {isAdminSession ? (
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

                {item.images.length > 0 && token && (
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
