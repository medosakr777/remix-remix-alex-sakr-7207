import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { Eye, EyeOff, Globe, Lock, LogIn, Mail, Phone, Trophy, User, UserPlus } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { BRAND_LOGO_URL, SPLASH_BACKDROP_URL, SUPPORT_PHONE } from '../data/demoData';
import { auth, googleProvider } from '../firebase';
import { Translations } from '../i18n';
import { Language } from '../types';
import { sanitizeImageUrl } from '../utils/security';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import { PWAInstallButton } from './PWAInstallButton';

interface AuthGateProps {
  brandName: string;
  logoUrl?: string;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onRegisteredName?: (name: string) => void;
  t: Translations;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthGate({
  brandName,
  logoUrl,
  lang,
  onChangeLang,
  onRegisteredName,
  t,
}: AuthGateProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const effectiveLogo = sanitizeImageUrl(logoUrl) || BRAND_LOGO_URL;

  useEffect(() => {
    setLogoFailed(false);
  }, [effectiveLogo]);

  const mapAuthError = (code: string): string => {
    switch (code) {
      case 'auth/email-already-in-use':
        return t.welcome.authErrorEmailInUse;
      case 'auth/invalid-email':
        return t.welcome.authErrorInvalidEmail;
      case 'auth/weak-password':
        return t.welcome.authErrorWeakPassword;
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return t.welcome.authErrorInvalidCreds;
      case 'auth/operation-not-allowed':
        return t.welcome.authErrorProviderDisabled;
      case 'auth/popup-blocked':
      case 'auth/cancelled-popup-request':
        return t.welcome.authPopupBlocked;
      default:
        return t.welcome.authErrorGeneric;
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = displayName.trim().slice(0, 60);
    const trimmedEmail = email.trim();

    if (mode === 'signup' && !trimmedName) {
      setErrorMsg(t.welcome.authErrorNameRequired);
      return;
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      setErrorMsg(t.welcome.authErrorInvalidEmail);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(t.welcome.authErrorWeakPassword);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, { displayName: trimmedName });
        onRegisteredName?.(trimmedName);
        void sendEmailVerification(cred.user).catch(() => {
          // Verification email failure should not block sign-up completion
        });
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        if (cred.user.displayName) {
          onRegisteredName?.(cred.user.displayName.slice(0, 60));
        }
      }
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      setErrorMsg(mapAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (code !== 'auth/popup-closed-by-user') {
        setErrorMsg(mapAuthError(code));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#060D1F] via-[#08132B] to-[#050A14] px-5 py-10 text-white">
      <img
        src={SPLASH_BACKDROP_URL}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060D1F]/80 via-[#08132B]/75 to-[#050A14]/95"
      />

      {/* Top language switcher */}
      <div className="absolute top-5 end-5 z-10 flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/35 p-1 backdrop-blur-md">
        <Globe className="ms-1.5 h-3.5 w-3.5 text-white/70" aria-hidden="true" />
        {(['ar', 'en', 'fr'] as Language[]).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => onChangeLang(code)}
            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
              lang === code ? 'bg-amber-500 text-[#0B0F14]' : 'text-white/75 hover:text-white'
            }`}
          >
            {code === 'ar' ? 'العربية' : code.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Registration Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-amber-400/30 bg-[#0B1220]/90 p-7 text-center shadow-2xl backdrop-blur-md sm:p-8">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-amber-400/50 bg-[#08132B] shadow-[0_0_45px_rgba(245,158,11,0.28)]">
          {!logoFailed ? (
            <img
              src={effectiveLogo}
              alt={brandName}
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <Trophy className="h-9 w-9 text-amber-400" aria-hidden="true" />
          )}
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white">{brandName}</h1>
        <p className="mt-1.5 text-sm font-semibold text-amber-300">{t.welcome.authGateTitle}</p>

        {/* Mode toggle: Create account / Sign in */}
        <div
          role="tablist"
          className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#060D1F]/80 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
              mode === 'signup'
                ? 'bg-amber-500 text-[#0B0F14]'
                : 'text-white/70 hover:text-white'
            }`}
          >
            {t.welcome.authTabSignUp}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
              mode === 'signin'
                ? 'bg-amber-500 text-[#0B0F14]'
                : 'text-white/70 hover:text-white'
            }`}
          >
            {t.welcome.authTabSignIn}
          </button>
        </div>

        <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-3 text-start" noValidate>
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="mb-1 block text-xs font-medium text-white/80">
                {t.welcome.authNameLabel}
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-white/45"
                  aria-hidden="true"
                />
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  maxLength={60}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t.welcome.authNamePlaceholder}
                  className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#060D1F]/80 ps-9 pe-3 text-sm text-white placeholder:text-white/35 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1 block text-xs font-medium text-white/80">
              {t.welcome.authEmailLabel}
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-white/45"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.welcome.authEmailPlaceholder}
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#060D1F]/80 ps-9 pe-3 text-start font-mono text-sm text-white placeholder:text-white/35 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1 block text-xs font-medium text-white/80">
              {t.welcome.authPasswordLabel}
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-white/45"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                minLength={6}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.welcome.authPasswordPlaceholder}
                className="min-h-[42px] w-full rounded-xl border border-white/15 bg-[#060D1F]/80 ps-9 pe-10 text-start text-sm text-white placeholder:text-white/35 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? t.welcome.authHidePassword : t.welcome.authShowPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 end-2.5 -translate-y-1/2 rounded-md p-1 text-white/55 transition-colors hover:text-amber-300"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-[#0B0F14] transition-colors hover:bg-amber-400 disabled:opacity-65"
          >
            {mode === 'signup' ? (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {loading
                ? t.welcome.authSigningIn
                : mode === 'signup'
                  ? t.welcome.authSignUpBtn
                  : t.welcome.authSignInBtn}
            </span>
          </button>
        </form>

        {errorMsg && (
          <p className="mt-3 rounded-lg border border-red-400/30 bg-red-500/15 px-3 py-2 text-xs leading-relaxed text-red-200">
            {errorMsg}
          </p>
        )}

        <div className="my-4 flex items-center gap-3 text-[11px] text-white/45">
          <span className="h-px flex-1 bg-white/15" aria-hidden="true" />
          <span>{t.welcome.authOrDivider}</span>
          <span className="h-px flex-1 bg-white/15" aria-hidden="true" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/8 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-amber-400/60 hover:bg-white/12 disabled:opacity-65"
        >
          <LogIn className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <span>{t.welcome.authGoogleBtn}</span>
        </button>

        <div className="mt-4 flex justify-center">
          <PWAInstallButton t={t} compact />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-white/60">
          <button
            type="button"
            onClick={() => setShowPrivacy(true)}
            className="underline-offset-4 transition-colors hover:text-amber-300 hover:underline"
          >
            {t.welcome.privacyPolicyBtn}
          </button>
          <span aria-hidden="true" className="text-white/25">·</span>
          <a
            href={`tel:${SUPPORT_PHONE}`}
            dir="ltr"
            className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-amber-300"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{SUPPORT_PHONE}</span>
          </a>
        </div>
      </div>

      <PrivacyPolicyModal
        isOpen={showPrivacy}
        onClose={() => setShowPrivacy(false)}
        brandName={brandName}
        lang={lang}
      />
    </div>
  );
}
