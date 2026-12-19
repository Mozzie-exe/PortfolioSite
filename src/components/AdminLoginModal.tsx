import React, { useState } from 'react';
import { signInAdmin } from '../lib/firebase';
import { Mail, KeyRound, ShieldCheck, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { GlassModal } from './GlassModal';

interface AdminLoginModalProps {
  onClose: () => void;
  onSuccessLogin: (apiToken: string | null) => void;
}

const authErrorMessage = (code: string | undefined) => {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Email or password is incorrect.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a few minutes and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is turned off in Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'No connection to Firebase. Check your network and try again.';
    default:
      return 'Sign-in failed. Try again.';
  }
};

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ onClose, onSuccessLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setLoading(true);
    setErrorMsg(null);

    // 1. Firebase Auth checks the password on Google's servers.
    try {
      await signInAdmin(email.trim(), password);
    } catch (err: any) {
      setErrorMsg(authErrorMessage(err?.code));
      setLoading(false);
      return;
    }

    // 2. Optional: if the Express backend is deployed, get a token for uploads.
    let apiToken: string | null = null;
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data?.success && data.token) apiToken = data.token;
      }
    } catch {
      // Static hosting (GitHub Pages): no backend, Firestore-only mode.
    }

    setLoading(false);
    onSuccessLogin(apiToken);
  };

  const field = 'w-full rounded-2xl bg-white/80 border border-black/10 pl-11 pr-4 py-3 text-[16px] text-ink placeholder:text-ink-3 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/25';

  return (
    <GlassModal
      title="Admin sign-in"
      subtitle="Only the site owner can add or edit games."
      onClose={onClose}
      icon={<span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/80"><ShieldCheck className="w-5 h-5 text-accent-ink" /></span>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div role="alert" className="flex items-center gap-2.5 rounded-2xl bg-[#fde8e8] px-4 py-3 text-[14px] text-[#a12a2a]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div>
          <label htmlFor="admin-email" className="mb-1.5 block text-[14px] font-semibold text-ink-2">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3" />
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={field}
              autoFocus
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="admin-password" className="mb-1.5 block text-[14px] font-semibold text-ink-2">Password</label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3" />
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${field} !pr-11`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-3 hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="pill pill-soft">Cancel</button>
          <button type="submit" disabled={loading || !email.trim() || !password} className="pill pill-dark disabled:opacity-50">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </form>
    </GlassModal>
  );
};
