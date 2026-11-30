import { useState, useEffect, useCallback, useId } from 'react';
import {
  UserPlus,
  ShieldCheck,
  UserCheck,
  Trash2,
  RefreshCw,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import {
  AdminUserRecord,
  UserRole,
  fetchAdminUsers,
  createAdminUser,
  updateAdminUserRole,
  deleteAdminUser,
} from '../../utils/apiClient';

interface UserAccessManagerProps {
  token: string;
  currentAdminEmail: string | null;
  onUserCountChange?: (count: number) => void;
}

export function UserAccessManager({
  token,
  currentAdminEmail,
  onUserCountChange,
}: UserAccessManagerProps) {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [configuredByEnv, setConfiguredByEnv] = useState(false);
  const [envAdminEmail, setEnvAdminEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('client');
  const [creating, setCreating] = useState(false);
  const [createdRecovery, setCreatedRecovery] = useState<{
    email: string;
    role: UserRole;
    code: string;
  } | null>(null);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const roleId = useId();

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminUsers(token);
      setUsers(res.users);
      setConfiguredByEnv(res.configuredByEnv);
      setEnvAdminEmail(res.envAdminEmail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load user accounts.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!loading) {
      onUserCountChange?.(users.length);
    }
  }, [loading, users.length, onUserCountChange]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    setCreatedRecovery(null);

    if (fullName.trim().length < 2) {
      setError('Please enter the user’s full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setCreating(true);
    try {
      const res = await createAdminUser(token, {
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });
      setUsers((prev) => [res.user, ...prev]);
      setCreatedRecovery(
        res.recoveryCode
          ? { email: res.user.email, role: res.user.role, code: res.recoveryCode }
          : null
      );
      setStatusMsg(`User "${res.user.fullName}" added with ${res.user.role} access.`);
      setFullName('');
      setEmail('');
      setPassword('');
      setRole('client');
      setShowAddForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create user.');
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (user: AdminUserRecord, nextRole: UserRole) => {
    if (nextRole === user.role) return;
    setError(null);
    setStatusMsg(null);
    setUpdatingId(user.id);
    try {
      const res = await updateAdminUserRole(token, user.id, nextRole);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.user : u)));
      setStatusMsg(
        `Updated access for ${user.email} to ${nextRole === 'admin' ? 'Admin' : 'Client'}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update role.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (user: AdminUserRecord) => {
    setError(null);
    setStatusMsg(null);
    setUpdatingId(user.id);
    try {
      await deleteAdminUser(token, user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setConfirmDeleteId(null);
      setStatusMsg(`Removed user account ${user.email}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete user.');
    } finally {
      setUpdatingId(null);
    }
  };

  const isLockedRow = (u: AdminUserRecord) => {
    const isSelf =
      Boolean(currentAdminEmail) &&
      u.email.toLowerCase() === currentAdminEmail!.trim().toLowerCase();
    return Boolean(u.isEnvAdmin) || u.id === 'ENV-ADMIN' || u.id === 'LEGACY-ADMIN' || isSelf;
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#271316]/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#271316] font-normal">
            User Access &amp; Roles
          </h2>
          <p className="text-xs text-[#66585A] mt-0.5">
            Grant or revoke Admin Portal &amp; Website CMS access, or add team members and clients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadUsers}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#271316]/20 text-[#271316] hover:border-[#681420] rounded-[3px]"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Refresh Users</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAddForm((v) => !v);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#681420] hover:bg-[#7A1A27] text-white rounded-[3px]"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showAddForm ? 'Close Form' : 'Add User'}</span>
          </button>
        </div>
      </div>

      {configuredByEnv && (
        <div className="p-4 bg-[#FCFBF9] border border-[#681420]/20 text-xs text-[#271316] flex items-start gap-2.5">
          <KeyRound className="w-4 h-4 text-[#681420] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">Server Environment Admin Active</p>
            <p className="text-[#66585A] mt-0.5">
              {envAdminEmail
                ? `Primary Admin (${envAdminEmail}) is protected by server ADMIN_PASSCODE.`
                : 'Server ADMIN_PASSCODE is enabled.'}{' '}
              Team accounts added below can also be given Admin or Client portal roles.
            </p>
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="p-3.5 bg-[#F2FBF4] border border-[#216E39]/30 text-xs text-[#216E39] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {createdRecovery && (
        <div className="p-4 bg-[#FFFDF7] border border-[#B07A28]/35 text-xs text-[#271316] space-y-1">
          <p className="font-semibold">
            One-Time Password Recovery Code for {createdRecovery.email} ({createdRecovery.role})
          </p>
          <p className="font-mono text-sm font-bold tracking-wider text-[#681420]">
            {createdRecovery.code}
          </p>
          <p className="text-[#66585A]">
            Share this code privately with the user so they can reset their password anytime.
          </p>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-[#FFF5F5] border border-[#9E1B2B]/30 text-xs text-[#9E1B2B]">
          {error}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleCreateUser}
          className="bg-white border border-[#681420]/25 p-6 space-y-4"
        >
          <h3 className="font-serif text-xl text-[#271316] font-normal">
            Create New Portal Account
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor={nameId} className="block text-xs font-medium text-[#271316] mb-1">
                Full Name
              </label>
              <input
                id={nameId}
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Tariq Mahmood"
                className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor={emailId} className="block text-xs font-medium text-[#271316] mb-1">
                Email Address
              </label>
              <input
                id={emailId}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@laaldeenandsons.com"
                className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor={passwordId}
                className="block text-xs font-medium text-[#271316] mb-1"
              >
                Temporary Password (min 8 chars)
              </label>
              <input
                id={passwordId}
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor={roleId} className="block text-xs font-medium text-[#271316] mb-1">
                Access Level
              </label>
              <select
                id={roleId}
                value={role}
                onChange={(e) => setRole(e.target.value === 'admin' ? 'admin' : 'client')}
                className="w-full px-3 py-2 text-xs bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
              >
                <option value="client">Client (Own Enquiries Only)</option>
                <option value="admin">Admin (Full CMS, Users &amp; Enquiries)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-medium border border-[#271316]/20 text-[#66585A] hover:text-[#271316] rounded-[3px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2 text-xs font-semibold bg-[#681420] hover:bg-[#7A1A27] disabled:opacity-60 text-white rounded-[3px]"
            >
              {creating ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="bg-white border border-[#271316]/12 p-10 text-center text-sm text-[#66585A]">
          Loading user accounts...
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white border border-[#271316]/12 p-10 text-center text-sm text-[#66585A]">
          No registered user accounts yet. Click &ldquo;Add User&rdquo; to invite a team member or
          client.
        </div>
      ) : (
        <div className="bg-white border border-[#271316]/12 overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead className="bg-[#FCFBF9] border-b border-[#271316]/10 text-[#66585A]">
              <tr>
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Email Address</th>
                <th className="py-3 px-4 font-medium">Access Level</th>
                <th className="py-3 px-4 font-medium">Created</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#271316]/10">
              {users.map((u) => {
                const locked = isLockedRow(u);
                const isSelf =
                  Boolean(currentAdminEmail) &&
                  u.email.toLowerCase() === currentAdminEmail!.trim().toLowerCase();
                const createdLabel =
                  u.createdAt && new Date(u.createdAt).getFullYear() > 1975
                    ? new Date(u.createdAt).toLocaleDateString()
                    : 'Server Env';

                return (
                  <tr key={`${u.id}-${u.email}`} className="hover:bg-[#FCFBF9]/60">
                    <td className="py-3.5 px-4 font-medium text-[#271316]">
                      <div className="flex items-center gap-2">
                        <span>{u.fullName || 'Portal User'}</span>
                        {isSelf && (
                          <span className="px-1.5 py-0.5 text-[10px] bg-[#681420]/10 text-[#681420] rounded-[2px]">
                            You
                          </span>
                        )}
                        {u.isEnvAdmin && (
                          <span className="px-1.5 py-0.5 text-[10px] bg-[#271316]/10 text-[#271316] rounded-[2px]">
                            ENV
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#271316]">{u.email}</td>
                    <td className="py-3.5 px-4">
                      {u.role === 'admin' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#681420] text-white rounded-[2px]">
                          <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                          <span>Admin</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#FCFBF9] border border-[#271316]/15 text-[#66585A] rounded-[2px]">
                          <UserCheck className="w-3 h-3" aria-hidden="true" />
                          <span>Client</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#66585A] tabular-nums">{createdLabel}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <label htmlFor={`role-${u.id}`} className="sr-only">
                          Role for {u.email}
                        </label>
                        <select
                          id={`role-${u.id}`}
                          aria-label={`Role for ${u.email}`}
                          disabled={locked || updatingId === u.id}
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(
                              u,
                              e.target.value === 'admin' ? 'admin' : 'client'
                            )
                          }
                          className="px-2.5 py-1.5 text-xs bg-[#FCFBF9] border border-[#271316]/20 disabled:opacity-50"
                        >
                          <option value="client">Client</option>
                          <option value="admin">Admin</option>
                        </select>

                        {confirmDeleteId === u.id ? (
                          <div className="inline-flex items-center gap-1.5 px-2 py-1 border border-[#9E1B2B]/35 bg-[#FFF5F5] rounded-[2px]">
                            <button
                              type="button"
                              disabled={updatingId === u.id}
                              onClick={() => handleDeleteUser(u)}
                              className="text-[11px] font-semibold text-[#9E1B2B] hover:underline"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[11px] text-[#66585A] hover:underline"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={locked || updatingId === u.id}
                            onClick={() => setConfirmDeleteId(u.id)}
                            aria-label={`Delete user ${u.email}`}
                            className="p-1.5 border border-[#271316]/15 text-[#66585A] hover:text-[#9E1B2B] hover:border-[#9E1B2B]/40 disabled:opacity-40 disabled:pointer-events-none"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
