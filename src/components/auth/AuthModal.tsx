import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Eye,
  EyeOff,
  Zap,
  ExternalLink,
  CheckCircle2,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  embedded?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, embedded = false }) => {
  const {
    loginAsGuest,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
    loginWithGoogle,
    loginWithGoogleRedirect,
    enableDemoMode,
  } = useAuth();

  // Active tab: 'quick' | 'google' | 'email' | 'reset'
  const [activeTab, setActiveTab] = useState<'quick' | 'google' | 'email' | 'reset'>('quick');
  const [emailSubMode, setEmailSubMode] = useState<'signin' | 'register'>('signin');

  // Form states
  const [quickName, setQuickName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');

  // Inline field validation errors
  const [quickNameError, setQuickNameError] = useState<string | null>(null);
  const [displayNameError, setDisplayNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [providerNotAllowed, setProviderNotAllowed] = useState(false);
  const [showDomainHelp, setShowDomainHelp] = useState(false);

  const currentHostname =
    typeof window !== 'undefined' && window.location.hostname
      ? window.location.hostname
      : 'habitflow-delta-eight.vercel.app';

  if (!isOpen) return null;

  const clearFieldErrors = () => {
    setQuickNameError(null);
    setDisplayNameError(null);
    setEmailError(null);
    setPasswordError(null);
  };

  // Handle Instant Guest / Commander Launch with inline empty callsign validation
  const handleQuickLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setProviderNotAllowed(false);

    const trimmed = quickName.trim();
    if (!trimmed) {
      setQuickNameError('Please enter a callsign or choose a preset below.');
      return;
    }

    setQuickNameError(null);
    setSubmitting(true);

    try {
      await loginAsGuest(trimmed);
    } catch (err: unknown) {
      console.warn('Quick launch fallback:', err);
      enableDemoMode(trimmed);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Email / Password authentication with inline validation
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setProviderNotAllowed(false);
    clearFieldErrors();

    let hasError = false;
    if (emailSubMode === 'register' && !displayName.trim()) {
      setDisplayNameError('Please choose your name or callsign.');
      hasError = true;
    }
    if (!email.trim()) {
      setEmailError('Please enter your email address.');
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Please enter a valid email address.');
      hasError = true;
    }
    if (!password) {
      setPasswordError('Please enter your password.');
      hasError = true;
    } else if (emailSubMode === 'register' && password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      hasError = true;
    }

    if (hasError) return;

    setSubmitting(true);
    try {
      if (emailSubMode === 'signin') {
        await loginWithEmail(email.trim(), password);
      } else {
        await registerWithEmail(email.trim(), password, displayName.trim());
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/operation-not-allowed') || msg.includes('operation-not-allowed')) {
        setProviderNotAllowed(true);
        setError('Firebase Authentication: Email/Password sign-in provider is disabled in Firebase Console.');
      } else if (
        msg.includes('auth/invalid-credential') ||
        msg.includes('auth/wrong-password') ||
        msg.includes('auth/user-not-found')
      ) {
        setError('Incorrect email or password. Verify credentials or register a new account.');
      } else if (msg.includes('auth/email-already-in-use')) {
        setError('An account with this email already exists. Switch to Sign In.');
      } else if (msg.includes('auth/weak-password')) {
        setPasswordError('Password should be at least 6 characters long.');
      } else if (msg.includes('auth/invalid-email')) {
        setEmailError('Please enter a valid email address.');
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle password reset
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setEmailError(null);

    if (!email.trim()) {
      setEmailError('Please enter your email to receive a password reset link.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(email.trim());
      setInfoMessage('Password reset link sent to your inbox. Check your email!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/operation-not-allowed')) {
        setProviderNotAllowed(true);
        setError('Firebase Authentication: Email provider is disabled in Firebase Console.');
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Quick Google Sign-In helper
  const handleGoogleSignIn = async (useRedirect = false) => {
    setError(null);
    setProviderNotAllowed(false);
    setSubmitting(true);
    try {
      if (useRedirect) {
        await loginWithGoogleRedirect();
      } else {
        await loginWithGoogle();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/unauthorized-domain')) {
        setShowDomainHelp(true);
        setError(`Domain Authorization Required: "${currentHostname}" must be added to your Firebase Authorized Domains.`);
      } else if (msg.includes('auth/popup-closed-by-user')) {
        setError('Sign-in popup was closed.');
      } else if (msg.includes('Cross-Origin-Opener-Policy') || msg.includes('window.closed')) {
        setError('Browser popup interaction blocked. Try "Sign in with Google (Redirect)" below or use Quick Launch.');
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const cardBody = (
    <div
      className={`relative w-full max-w-md rounded-3xl border border-[var(--border-subtle)] p-6 sm:p-8 text-[var(--text-primary)] transition-all ${
        embedded ? '' : 'my-6'
      }`}
      style={{
        background: 'var(--bg-card)',
        boxShadow: 'var(--shadow-hero)',
      }}
    >
      {/* Brand Header */}
      <div className="text-center space-y-2 mb-6 relative">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#7C5CFC] via-[#36C5F0] to-[#35D49A] p-0.5 mx-auto shadow-lg shadow-[#7C5CFC]/25 flex items-center justify-center">
          <div className="w-full h-full bg-[#080B12] rounded-[14px] flex items-center justify-center">
            <span className="font-black text-base tracking-wider bg-gradient-to-r from-[#7C5CFC] via-[#36C5F0] to-[#35D49A] bg-clip-text text-transparent">
              HF
            </span>
          </div>
        </div>
        <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-primary)]">
          HabitFlow Station
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          {activeTab === 'quick' && 'Enter your callsign for immediate station entry'}
          {activeTab === 'google' && 'Sign in using your Google account for cloud sync'}
          {activeTab === 'email' &&
            (emailSubMode === 'signin'
              ? 'Sign in with your email credentials'
              : 'Create a new HabitFlow account')}
          {activeTab === 'reset' && 'Reset your password credentials'}
        </p>
      </div>

      {/* Navigation Tabs */}
      {activeTab !== 'reset' && (
        <div className="flex rounded-xl bg-[var(--bg-secondary)] p-1 border border-[var(--border-subtle)] mb-5 text-xs font-semibold gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('quick');
              setError(null);
              clearFieldErrors();
              setProviderNotAllowed(false);
            }}
            className={`flex-1 py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              activeTab === 'quick'
                ? 'bg-[#7C5CFC] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span>Quick Entry</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('google');
              setError(null);
              clearFieldErrors();
              setProviderNotAllowed(false);
            }}
            className={`flex-1 py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              activeTab === 'google'
                ? 'bg-[#7C5CFC] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('email');
              setError(null);
              clearFieldErrors();
              setProviderNotAllowed(false);
            }}
            className={`flex-1 py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              activeTab === 'email'
                ? 'bg-[#7C5CFC] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>Email</span>
          </button>
        </div>
      )}

      {/* OPERATION NOT ALLOWED EXPLANATION */}
      {providerNotAllowed && (
        <div className="p-4 mb-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 text-[var(--accent-warning-text)] text-xs space-y-3">
          <div className="flex items-center gap-2 font-bold">
            <Settings className="w-4 h-4 shrink-0" />
            <span>Firebase Auth Provider Disabled</span>
          </div>

          <p className="text-[11px] leading-relaxed">
            In your Firebase Project (<span className="font-mono font-semibold">inspired-tape-pg02f</span>), Email/Password and Anonymous sign-in methods are currently turned off. Only Google Sign-In is configured by default.
          </p>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => enableDemoMode(quickName.trim() || displayName.trim() || 'Commander')}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#7C5CFC] to-[#36C5F0] hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Launch Instant Station (No setup needed)</span>
            </button>

            <a
              href="https://console.firebase.google.com/project/inspired-tape-pg02f/authentication/providers"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 font-semibold text-xs flex items-center justify-center gap-1.5 transition text-center"
            >
              <span>Enable Providers in Firebase Console</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>
      )}

      {/* DOMAIN AUTHORIZATION HELP */}
      {showDomainHelp && (
        <div className="p-4 mb-4 rounded-2xl bg-sky-500/10 border border-sky-500/35 text-[var(--accent-cyan-text)] text-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-bold">
              <HelpCircle className="w-4 h-4" />
              <span>Authorize Domain</span>
            </div>
            <button
              type="button"
              onClick={() => setShowDomainHelp(false)}
              className="text-[11px] hover:underline"
            >
              Dismiss
            </button>
          </div>

          <p className="text-[11px] leading-relaxed">
            To use Google OAuth on your deployed site, add <strong className="font-mono">{currentHostname}</strong> to Firebase Authorized Domains:
          </p>

          <a
            href="https://console.firebase.google.com/project/inspired-tape-pg02f/authentication/settings"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <span>Add Domain in Firebase Settings</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      )}

      {/* Regular Feedback Message */}
      {error && !providerNotAllowed && (
        <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/35 text-[var(--accent-danger-text)] text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 text-[11px] leading-relaxed">{error}</div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-bold shrink-0 ml-1"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {infoMessage && (
        <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-[var(--accent-success-text)] text-xs flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1 text-[11px] leading-relaxed">{infoMessage}</div>
        </div>
      )}

      {/* TAB 1: QUICK ENTRY */}
      {activeTab === 'quick' && (
        <form onSubmit={handleQuickLaunch} noValidate className="space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <Sparkles className="w-4 h-4 text-[var(--accent-cyan-text)]" />
              <span>Instant Command Station Entry</span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              Launch without creating a password. Your open loops, non-negotiables, and streaks save automatically.
            </p>

            <div>
              <label
                htmlFor="quick-callsign"
                className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1"
              >
                Choose Callsign / Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  id="quick-callsign"
                  type="text"
                  value={quickName}
                  onChange={(e) => {
                    setQuickName(e.target.value);
                    if (quickNameError && e.target.value.trim()) {
                      setQuickNameError(null);
                    }
                  }}
                  placeholder="e.g. Madhan, Alex, Phoenix"
                  aria-invalid={!!quickNameError}
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[var(--bg-input)] border text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition ${
                    quickNameError
                      ? 'border-rose-500 focus:border-rose-500'
                      : 'border-[var(--border-strong)] focus:border-[#7C5CFC]'
                  }`}
                />
              </div>
              {quickNameError && (
                <p role="alert" className="mt-1.5 text-[11px] font-medium text-[var(--accent-danger-text)] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{quickNameError}</span>
                </p>
              )}
            </div>

            {/* Callsign Quick Pickers */}
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className="text-[10px] text-[var(--text-muted)]">Presets:</span>
              {['Commander', 'Madhan', 'Navigator', 'Apex', 'Titan'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setQuickName(preset);
                    setQuickNameError(null);
                  }}
                  className={`px-2 py-0.5 rounded-md border text-[10px] font-medium transition ${
                    quickName === preset
                      ? 'bg-[#7C5CFC]/15 border-[#7C5CFC]/45 text-[var(--accent-primary-text)]'
                      : 'bg-[var(--bg-card)] hover:bg-[#7C5CFC]/15 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-primary-text)]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-gradient-to-r from-[#7C5CFC] via-[#6848F2] to-[#36C5F0] hover:brightness-110 active:scale-[0.99] text-xs font-bold text-white flex items-center justify-center gap-2 transition shadow-lg shadow-[#7C5CFC]/25 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Launching Station...</span>
              </>
            ) : (
              <>
                <span>Launch Command Station</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Concise Perks */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] text-[var(--text-secondary)] text-center">
            <div className="p-2 rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]">
              <div className="text-[var(--accent-success-text)] font-bold mb-0.5">Instant</div>
              <div>Zero setup delay</div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]">
              <div className="text-[var(--accent-cyan-text)] font-bold mb-0.5">Persistent</div>
              <div>Saves all loops</div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]">
              <div className="text-[var(--accent-primary-text)] font-bold mb-0.5">Responsive</div>
              <div>Phone to desktop</div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: GOOGLE SIGN IN */}
      {activeTab === 'google' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google Cloud Authentication</span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              Connect using your Google account to sync habits, non-negotiables, tasks, and ideas across devices.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleGoogleSignIn(false)}
            disabled={submitting}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)] border border-[var(--border-strong)] hover:border-[#7C5CFC]/60 text-xs font-semibold text-[var(--text-primary)] flex items-center justify-center gap-3 transition shadow-sm disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{submitting ? 'Connecting...' : 'Continue with Google (Popup)'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleGoogleSignIn(true)}
            disabled={submitting}
            className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-transparent hover:bg-[var(--hover-surface)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-2 transition"
          >
            <span>Popups blocked? Try Google Redirect</span>
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setShowDomainHelp((prev) => !prev)}
              className="text-[11px] text-[var(--accent-cyan-text)] hover:underline"
            >
              {showDomainHelp ? 'Hide Domain Instructions' : 'Custom Domain Setup Info'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: EMAIL / PASSWORD */}
      {activeTab === 'email' && (
        <form onSubmit={handleEmailAuth} noValidate className="space-y-3.5">
          {/* Submode Switcher */}
          <div className="flex border-b border-[var(--border-subtle)] pb-2 mb-3">
            <button
              type="button"
              onClick={() => {
                setEmailSubMode('signin');
                setError(null);
                clearFieldErrors();
                setProviderNotAllowed(false);
              }}
              className={`flex-1 text-xs font-bold pb-1 border-b-2 transition ${
                emailSubMode === 'signin'
                  ? 'border-[#7C5CFC] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setEmailSubMode('register');
                setError(null);
                clearFieldErrors();
                setProviderNotAllowed(false);
              }}
              className={`flex-1 text-xs font-bold pb-1 border-b-2 transition ${
                emailSubMode === 'register'
                  ? 'border-[#7C5CFC] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Create Account
            </button>
          </div>

          {emailSubMode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Your Name / Callsign
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder="e.g. Madhan Kumar, Alex"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (displayNameError && e.target.value.trim()) setDisplayNameError(null);
                  }}
                  aria-invalid={!!displayNameError}
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[var(--bg-input)] border text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                    displayNameError
                      ? 'border-rose-500 focus:border-rose-500'
                      : 'border-[var(--border-strong)] focus:border-[#7C5CFC]'
                  }`}
                />
              </div>
              {displayNameError && (
                <p role="alert" className="mt-1 text-[11px] font-medium text-[var(--accent-danger-text)]">
                  {displayNameError}
                </p>
              )}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Email Address
              </label>
            </div>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="email"
                placeholder="commander@habitflow.app"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError && e.target.value.trim()) setEmailError(null);
                }}
                aria-invalid={!!emailError}
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[var(--bg-input)] border text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                  emailError
                    ? 'border-rose-500 focus:border-rose-500'
                    : 'border-[var(--border-strong)] focus:border-[#7C5CFC]'
                }`}
              />
            </div>
            {emailError && (
              <p role="alert" className="mt-1 text-[11px] font-medium text-[var(--accent-danger-text)]">
                {emailError}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Password
              </label>
              {emailSubMode === 'signin' && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('reset');
                    setError(null);
                    clearFieldErrors();
                  }}
                  className="text-[10px] text-[var(--accent-cyan-text)] hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError && e.target.value) setPasswordError(null);
                }}
                aria-invalid={!!passwordError}
                className={`w-full pl-9 pr-10 py-2.5 rounded-xl bg-[var(--bg-input)] border text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                  passwordError
                    ? 'border-rose-500 focus:border-rose-500'
                    : 'border-[var(--border-strong)] focus:border-[#7C5CFC]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordError && (
              <p role="alert" className="mt-1 text-[11px] font-medium text-[var(--accent-danger-text)]">
                {passwordError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] mt-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C5CFC] to-[#6342E8] hover:brightness-110 active:scale-[0.99] text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-[#7C5CFC]/25 transition disabled:opacity-50"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>{emailSubMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}

      {/* TAB 4: PASSWORD RESET */}
      {activeTab === 'reset' && (
        <form onSubmit={handleResetPassword} noValidate className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Enter your account email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="email"
                placeholder="commander@habitflow.app"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError && e.target.value.trim()) setEmailError(null);
                }}
                aria-invalid={!!emailError}
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[var(--bg-input)] border text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                  emailError
                    ? 'border-rose-500 focus:border-rose-500'
                    : 'border-[var(--border-strong)] focus:border-[#7C5CFC]'
                }`}
              />
            </div>
            {emailError && (
              <p role="alert" className="mt-1 text-[11px] font-medium text-[var(--accent-danger-text)]">
                {emailError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C5CFC] to-[#6342E8] hover:brightness-110 text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-[#7C5CFC]/25 transition disabled:opacity-50"
          >
            <span>{submitting ? 'Sending...' : 'Send Reset Link'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('email');
                setError(null);
                clearFieldErrors();
              }}
              className="text-xs text-[var(--accent-cyan-text)] hover:underline"
            >
              ← Back to Sign In
            </button>
          </div>
        </form>
      )}

      {/* Bottom Station Launcher Shortcut */}
      <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
        <span>Explore immediately?</span>
        <button
          type="button"
          onClick={() => enableDemoMode('Commander')}
          className="text-[var(--accent-success-text)] hover:underline font-semibold flex items-center gap-1 whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Open Demo Sandbox</span>
        </button>
      </div>
    </div>
  );

  if (embedded) {
    return cardBody;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-lg overflow-y-auto">
      {cardBody}
    </div>
  );
};
