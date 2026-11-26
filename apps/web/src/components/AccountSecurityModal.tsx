import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Key,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  LogOut,
  Trash2,
  User,
  Save,
} from 'lucide-react';
import { api } from '../lib/api';

interface AccountSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  onLoginSuccess: (userData: any) => void;
  onLogout: () => void;
}

export const AccountSecurityModal: React.FC<AccountSecurityModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
  onLogout,
}) => {
  const [tab, setTab] = useState<'security' | 'profile' | 'password'>('security');
  const [fullName, setFullName] = useState('');
  const [homeCity, setHomeCity] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.full_name || '');
      setHomeCity(currentUser.home_city || '');
      setPhone(currentUser.phone || '');
      setBio(currentUser.bio || '');
    }
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  const parseError = (err: any, fallback: string) => {
    const raw = err?.message || '';
    try {
      const idx = raw.indexOf('{');
      if (idx !== -1) {
        const parsed = JSON.parse(raw.slice(idx));
        if (parsed?.detail) return parsed.detail;
      }
    } catch {
      // ignore
    }
    return fallback;
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const updated = await api.updateProfile({
        full_name: fullName,
        home_city: homeCity,
        phone,
        bio,
      });
      onLoginSuccess(updated);
      setSuccessMsg('Profile updated securely.');
    } catch (err: any) {
      setErrorMsg(parseError(err, 'Unable to update profile.'));
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setSuccessMsg(res.message || 'Password updated securely.');
    } catch (err: any) {
      setErrorMsg(parseError(err, 'Could not change password. Check your current password.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      await api.deleteAccount(deletePassword);
      setDeletePassword('');
      setShowDeleteConfirm(false);
      onLogout();
    } catch (err: any) {
      setErrorMsg(parseError(err, 'Password incorrect. Account was not deleted.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-ivory-50 border border-sandstone-400 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 adventure-shadow relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-slate-800 font-bold text-lg p-1"
          aria-label="Close account modal"
        >
          ✕
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 pb-4 border-b border-sandstone-300">
          <div className="w-12 h-12 rounded-2xl bg-forest-900 text-terracotta-400 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-terracotta-600 uppercase tracking-widest block">
              SAFAR PRIVATE ACCOUNT SHIELD
            </span>
            <h2 className="font-display font-extrabold text-2xl text-forest-900">
              Account & Hack-Proof Security
            </h2>
          </div>
        </div>

        {/* Logged-in User Banner */}
        {currentUser && (
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center shrink-0">
                {(currentUser.full_name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-emerald-950 truncate">{currentUser.full_name}</p>
                <p className="text-xs text-emerald-800 truncate">
                  {currentUser.email} · Private Session Active
                </p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-bold shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex bg-sandstone-200/70 p-1 rounded-xl gap-1">
          <button
            onClick={() => {
              setTab('security');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1 ${
              tab === 'security' ? 'bg-forest-900 text-white' : 'text-slate-700 hover:text-forest-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security</span>
          </button>
          <button
            onClick={() => {
              setTab('profile');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1 ${
              tab === 'profile' ? 'bg-forest-900 text-white' : 'text-slate-700 hover:text-forest-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
          <button
            onClick={() => {
              setTab('password');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1 ${
              tab === 'password' ? 'bg-terracotta-500 text-white' : 'text-slate-700 hover:text-forest-900'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Password</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs font-bold text-rose-900 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: SECURITY ARCHITECTURE & ACCOUNT DELETION */}
        {tab === 'security' && (
          <div className="space-y-4">
            <div className="bg-forest-900 text-ivory-100 rounded-2xl p-5 space-y-3 border border-forest-800">
              <div className="flex items-center space-x-2 text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
                <span className="font-bold text-xs uppercase tracking-wider">
                  Zero Data-Leak Security Guarantee
                </span>
              </div>
              <p className="text-xs text-sandstone-300 leading-relaxed">
                Your login credentials, emergency contacts, custom vehicles, and trip expenses are isolated to your signed JWT session and never shared or sold.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] pt-1">
                <div className="bg-forest-950/70 p-3 rounded-xl border border-forest-800">
                  <div className="flex items-center space-x-1.5 text-terracotta-400 font-bold mb-1">
                    <Key className="w-3.5 h-3.5" />
                    <span>Bcrypt-12 Hashing</span>
                  </div>
                  <p className="text-sandstone-300">Passwords salted & hashed with 12 rounds — irreversible even in database backups.</p>
                </div>
                <div className="bg-forest-950/70 p-3 rounded-xl border border-forest-800">
                  <div className="flex items-center space-x-1.5 text-emerald-400 font-bold mb-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Strict Private Isolation</span>
                  </div>
                  <p className="text-sandstone-300">Every private route validates your signed JWT and blocks unauthorized access with 401.</p>
                </div>
              </div>
            </div>

            {/* Danger Zone: Permanent Account Wipe */}
            <div className="border border-rose-200 bg-rose-50/50 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-rose-950">Permanent Account Deletion</p>
                  <p className="text-[11px] text-rose-800">
                    Erase your profile, vehicles, expenses, and emergency contacts permanently.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-bold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Account</span>
                </button>
              </div>

              {showDeleteConfirm && (
                <form onSubmit={handleDeleteAccount} className="space-y-2.5 pt-2 border-t border-rose-200">
                  <p className="text-[11px] font-semibold text-rose-900">
                    Confirm your password to permanently erase all your Safar data:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      required
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Enter your password"
                      className="flex-1 bg-white border border-rose-300 rounded-xl px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-xl text-xs"
                    >
                      Confirm Erase
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: EDIT PROFILE */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-forest-900 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-white border border-sandstone-400 rounded-xl px-3.5 py-2.5 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-forest-900 mb-1">Home City</label>
                <input
                  type="text"
                  value={homeCity}
                  onChange={(e) => setHomeCity(e.target.value)}
                  placeholder="e.g. Pune, Bengaluru"
                  className="w-full bg-white border border-sandstone-400 rounded-xl px-3.5 py-2.5 font-medium"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold text-forest-900 mb-1">Phone (Optional, Private)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 ..."
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3.5 py-2.5 font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-forest-900 mb-1">Traveller Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell fellow riders about your favourite highways or riding style..."
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3.5 py-2.5 font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold py-2.5 rounded-xl uppercase tracking-wider flex items-center justify-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving Profile...' : 'Save Private Profile'}</span>
            </button>
          </form>
        )}

        {/* TAB 3: CHANGE PASSWORD */}
        {tab === 'password' && (
          <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-forest-900 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3.5 py-2.5 font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-forest-900 mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter strong new password"
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3.5 py-2.5 font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-forest-900 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3.5 py-2.5 font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider"
            >
              {loading ? 'Updating Encryption...' : 'Update Password Securely'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
