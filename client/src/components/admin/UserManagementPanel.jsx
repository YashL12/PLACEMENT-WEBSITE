import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Plus,
  Search,
  Edit,
  KeyRound,
  UserCheck,
  UserX,
  Activity,
  X,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Wand2,
} from 'lucide-react';
import { api } from '../../services/api';

function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#';
  let out = '';
  for (let i = 0; i < 10; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function formatDate(dt) {
  if (!dt) return 'Never';
  return new Date(dt).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const UserManagementPanel = ({ onNotify }) => {
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, active: 0, inactive: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Create / Edit User modal
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    enrollmentNumber: '',
    password: '',
    mustChangePassword: true,
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reset Password modal
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetMustChange, setResetMustChange] = useState(true);
  const [resetError, setResetError] = useState('');
  const [resetting, setResetting] = useState(false);

  // User Activity modal
  const [activityTarget, setActivityTarget] = useState(null);
  const [activityData, setActivityData] = useState(null);
  const [activityLoading, setActivityLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getUsers({ search, status: statusFilter, limit: 100 });
      if (res.success && res.data) {
        setUsers(res.data.users || []);
        setSummary(res.data.summary || { total: 0, active: 0, inactive: 0 });
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm({
      fullName: '',
      email: '',
      mobile: '',
      enrollmentNumber: '',
      password: generateTempPassword(),
      mustChangePassword: true,
    });
    setFormError('');
    setShowUserModal(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setForm({
      fullName: u.fullName || '',
      email: u.email || '',
      mobile: u.mobile || '',
      enrollmentNumber: u.enrollmentNumber || '',
      password: '',
      mustChangePassword: Boolean(u.mustChangePassword),
    });
    setFormError('');
    setShowUserModal(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.fullName.trim()) {
      setFormError('Full name is required');
      return;
    }
    if (!form.email.trim() && !form.mobile.trim() && !form.enrollmentNumber.trim()) {
      setFormError('Provide at least one identifier: Email, Mobile Number, or Enrollment Number');
      return;
    }
    if (!editingUser && (!form.password || form.password.length < 6)) {
      setFormError('Password must be at least 6 characters long');
      return;
    }

    try {
      setSubmitting(true);
      if (editingUser) {
        const res = await api.updateUser(editingUser._id, {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          enrollmentNumber: form.enrollmentNumber.trim(),
        });
        if (res.success) {
          onNotify?.(`Updated user '${form.fullName.trim()}'`);
          setShowUserModal(false);
          loadUsers();
        }
      } else {
        const res = await api.createUser({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          enrollmentNumber: form.enrollmentNumber.trim(),
          password: form.password,
          mustChangePassword: form.mustChangePassword,
        });
        if (res.success) {
          onNotify?.(`Created user '${form.fullName.trim()}'`);
          setShowUserModal(false);
          loadUsers();
        }
      }
    } catch (err) {
      setFormError(err.message || 'Failed to save user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (u) => {
    try {
      const next = !u.isActive;
      const res = await api.toggleUserStatus(u._id, next);
      if (res.success) {
        setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, isActive: next } : x)));
        onNotify?.(`User '${u.fullName}' ${next ? 'activated' : 'deactivated'}`);
      }
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  const openResetModal = (u) => {
    setResetTarget(u);
    setResetPassword(generateTempPassword());
    setResetMustChange(true);
    setResetError('');
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!resetPassword || resetPassword.length < 6) {
      setResetError('New password must be at least 6 characters');
      return;
    }

    try {
      setResetting(true);
      const res = await api.resetUserPassword(resetTarget._id, {
        newPassword: resetPassword,
        mustChangePassword: resetMustChange,
      });
      if (res.success) {
        onNotify?.(`Password reset for '${resetTarget.fullName}'`);
        setResetTarget(null);
        loadUsers();
      }
    } catch (err) {
      setResetError(err.message || 'Failed to reset password');
    } finally {
      setResetting(false);
    }
  };

  const openActivityModal = async (u) => {
    setActivityTarget(u);
    setActivityData(null);
    setActivityLoading(true);
    try {
      const res = await api.getUserActivity(u._id);
      if (res.success) {
        setActivityData(res.data);
      }
    } catch (err) {
      console.error('Failed to load user activity:', err);
    } finally {
      setActivityLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
      {/* Header & Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute inset-y-0 left-3 my-auto text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, mobile, enrollment..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 text-xs">
            {[
              { id: 'all', label: `All (${summary.total})` },
              { id: 'active', label: `Active (${summary.active})` },
              { id: 'inactive', label: `Inactive (${summary.inactive})` },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setStatusFilter(s.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                  statusFilter === s.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadUsers}
            className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 cursor-pointer"
            title="Refresh users"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openCreateModal}
            className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create User</span>
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
              <th className="py-3 px-4">Student / User</th>
              <th className="py-3 px-4">Login Identifiers</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Created</th>
              <th className="py-3 px-4">Last Login</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  No user accounts found. Click &ldquo;Create User&rdquo; to add a student account.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{u.fullName}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold">
                        Normal User
                      </span>
                      {u.mustChangePassword && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                          Temp Password
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 space-y-0.5">
                    {u.email && <div className="text-slate-700">Email: {u.email}</div>}
                    {u.mobile && <div className="text-slate-700 font-mono">Mobile: {u.mobile}</div>}
                    {u.enrollmentNumber && (
                      <div className="text-slate-700 font-mono">Enroll: {u.enrollmentNumber}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                        u.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {formatDate(u.createdAt)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {formatDate(u.lastLogin)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openActivityModal(u)}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                        title="View user activity"
                      >
                        <Activity className="w-3.5 h-3.5 text-indigo-600" />
                      </button>
                      <button
                        onClick={() => openEditModal(u)}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                        title="Edit user details"
                      >
                        <Edit className="w-3.5 h-3.5 text-blue-600" />
                      </button>
                      <button
                        onClick={() => openResetModal(u)}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                        title="Reset password"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          u.isActive
                            ? 'border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700'
                            : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                        }`}
                        title={u.isActive ? 'Deactivate user' : 'Activate user'}
                      >
                        {u.isActive ? (
                          <UserX className="w-3.5 h-3.5" />
                        ) : (
                          <UserCheck className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit User Modal */}
      {showUserModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setShowUserModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingUser ? 'Edit User Account' : 'Create Normal User Account'}
              </h3>
              <button
                onClick={() => setShowUserModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Aarav Patel"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="text-[11px] font-semibold text-slate-600">
                  Login Identifiers (at least one required):
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Email Address (optional)</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="student@gecr.ac.in"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Mobile Number (optional)</label>
                  <input
                    type="text"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="9876543210 or 919876543210"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Enrollment Number (optional)</label>
                  <input
                    type="text"
                    value={form.enrollmentNumber}
                    onChange={(e) => setForm({ ...form, enrollmentNumber: e.target.value })}
                    placeholder="e.g. 220200107001"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              {!editingUser && (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-slate-700">Temporary Password *</label>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, password: generateTempPassword() })}
                        className="text-blue-700 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <Wand2 className="w-3 h-3" /> Generate
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      minLength={6}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.mustChangePassword}
                      onChange={(e) => setForm({ ...form, mustChangePassword: e.target.checked })}
                    />
                    <span>Require password change on first login</span>
                  </label>
                </>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingUser ? 'Save Changes' : 'Create User'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setResetTarget(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-sm p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Reset Password
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Set a new temporary password for <strong>{resetTarget.fullName}</strong>. Existing passwords are never visible.
            </p>

            {resetError && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {resetError}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-3 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">New Temporary Password *</label>
                  <button
                    type="button"
                    onClick={() => setResetPassword(generateTempPassword())}
                    className="text-blue-700 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <Wand2 className="w-3 h-3" /> Generate
                  </button>
                </div>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={resetMustChange}
                  onChange={(e) => setResetMustChange(e.target.checked)}
                />
                <span>Require password change on next login</span>
              </label>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetting}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {resetting ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Activity Modal */}
      {activityTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setActivityTarget(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">{activityTarget.fullName} — Activity</h3>
                <p className="text-xs text-slate-500">
                  Last login: {formatDate(activityTarget.lastLogin)} · Last active: {formatDate(activityTarget.lastActiveAt)}
                </p>
              </div>
              <button
                onClick={() => setActivityTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activityLoading ? (
              <div className="py-10 text-center text-xs text-slate-400">Loading activity...</div>
            ) : activityData ? (
              <div className="overflow-y-auto space-y-2 text-xs flex-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Total Recorded Page Visits</span>
                  <span className="font-bold text-slate-900 text-sm">{activityData.totalPageViews}</span>
                </div>
                {activityData.recentPages?.length > 0 ? (
                  activityData.recentPages.map((pv) => (
                    <div key={pv._id} className="p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 truncate">{pv.pageTitle || pv.pageUrl}</div>
                        <div className="text-[11px] text-slate-400 font-mono truncate">{pv.pageUrl}</div>
                      </div>
                      <div className="text-[11px] text-slate-500 whitespace-nowrap">
                        {formatDate(pv.enteredAt)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-slate-400">No page visits recorded for this user yet.</div>
                )}
              </div>
            ) : (
              <div className="py-6 text-center text-slate-400">Unable to load activity.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementPanel;

