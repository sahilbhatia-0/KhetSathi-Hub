import { type FormEvent, type MouseEvent, useState } from 'react';
import { useSignIn, useSignUp } from '@clerk/react';
import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  Sprout,
  UserPlus,
} from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { PolicyModal, type PolicyKind } from '@/components/PolicyModal';
import { RealisticLandscape } from '@/components/RealisticLandscape';
import { PRIVACY_VERSION, TERMS_VERSION } from '@/data/policyContent';
import { apiFetch, text, type Language } from '@/lib/i18n';

export type AuthViewMode = 'welcome' | 'login' | 'signup';
type InternalAuthMode = AuthViewMode | 'forgot';
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

function splitFullName(fullName: string): { firstName?: string; lastName?: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return {};
  if (parts.length === 1) return { firstName: parts[0] };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function normalizePhoneNumber(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s\-()]/g, '');
  if (/^\+[1-9]\d{6,14}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }
  return null;
}

function formatClerkFields(fields: string[], language: Language): string {
  const labels: Record<string, { en: string; hi: string }> = {
    email_address: { en: 'email address', hi: 'ईमेल पता' },
    phone_number: { en: 'phone number', hi: 'मोबाइल नंबर' },
    password: { en: 'password', hi: 'पासवर्ड' },
    username: { en: 'username', hi: 'यूज़रनेम' },
    first_name: { en: 'first name', hi: 'पहला नाम' },
    last_name: { en: 'last name', hi: 'अंतिम नाम' },
    legal_accepted: { en: 'terms acceptance', hi: 'नियम स्वीकृति' },
  };
  return fields
    .map((field) => {
      const entry = labels[field];
      return entry ? text(language, entry.en, entry.hi) : field.replace(/_/g, ' ');
    })
    .join(', ');
}

function getClerkErrorMessage(error: unknown, fallback: string): string {
  if (!error) return fallback;
  if (typeof error === 'object') {
    const record = error as { longMessage?: string; message?: string };
    if (typeof record.longMessage === 'string' && record.longMessage.trim()) {
      return record.longMessage;
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message;
    }
  }
  return fallback;
}

function getClerkErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const record = error as { code?: unknown };
  return typeof record.code === 'string' && record.code.trim() ? record.code : undefined;
}

function logClerkDiagnostic(
  step: string,
  details: {
    status?: string | null;
    missingFields?: string[];
    unverifiedFields?: string[];
    hasCreatedSessionId?: boolean;
    clientTrustState?: string | null;
    strategies?: string[];
    error?: unknown;
  },
): void {
  const errorCode = getClerkErrorCode(details.error);
  const errorMessage = details.error ? getClerkErrorMessage(details.error, 'Unknown Clerk error') : undefined;
  console.error('[KhetSathi Auth Diagnostic]', {
    step,
    ...(details.status !== undefined ? { status: details.status } : {}),
    ...(details.missingFields ? { missingFields: details.missingFields } : {}),
    ...(details.unverifiedFields ? { unverifiedFields: details.unverifiedFields } : {}),
    ...(details.hasCreatedSessionId !== undefined ? { hasCreatedSessionId: details.hasCreatedSessionId } : {}),
    ...(details.clientTrustState !== undefined ? { clientTrustState: details.clientTrustState } : {}),
    ...(details.strategies && details.strategies.length > 0 ? { strategies: details.strategies } : {}),
    ...(errorCode ? { errorCode } : {}),
    ...(errorMessage ? { errorMessage } : {}),
  });
}

async function persistTermsAcceptance(): Promise<void> {
  const payload = JSON.stringify({
    accepted: true,
    termsVersion: TERMS_VERSION,
    privacyVersion: PRIVACY_VERSION,
  });

  try {
    await apiFetch('/api/terms-acceptance', { method: 'POST', body: payload });
  } catch {
    // Allow brief propagation delay right after Clerk finalizes the session cookie
    await new Promise((resolve) => setTimeout(resolve, 450));
    try {
      await apiFetch('/api/terms-acceptance', { method: 'POST', body: payload });
    } catch {
      // Non-fatal here because Clerk legalAccepted & unsafeMetadata already record consent
    }
  }
}

export function WelcomePage({
  language,
  setLanguage,
  hasClerk,
  initialMode = 'welcome',
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
  hasClerk: boolean;
  initialMode?: AuthViewMode;
}) {
  const [, setLocation] = useLocation();
  const [internalMode, setInternalMode] = useState<InternalAuthMode>(initialMode);
  const [openPolicy, setOpenPolicy] = useState<PolicyKind | null>(null);

  // Keep synced when route changes directly between /, /sign-in, /sign-up
  const [prevInitial, setPrevInitial] = useState<AuthViewMode>(initialMode);
  if (prevInitial !== initialMode) {
    setPrevInitial(initialMode);
    setInternalMode(initialMode);
  }

  const goToMode = (next: InternalAuthMode) => {
    setInternalMode(next);
    if (next === 'welcome') setLocation('/');
    else if (next === 'login') setLocation('/sign-in');
    else if (next === 'signup') setLocation('/sign-up');
  };

  const handlePolicyLink = (kind: PolicyKind) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    setOpenPolicy(kind);
  };

  const isFormOpen = internalMode !== 'welcome';

  return (
    <div className="relative flex min-h-dvh flex-col justify-between overflow-x-clip">
      <RealisticLandscape subtleBlur={isFormOpen} />

      {/* Minimal Floating Header Directly Over the Morning Sky */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1180px] items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
        <button
          type="button"
          onClick={() => goToMode('welcome')}
          className="inline-flex items-center gap-2.5 rounded-lg text-left transition-opacity hover:opacity-85"
          data-testid="welcome-brand-link"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F5030]/90 text-white shadow-[0_4px_14px_rgba(20,50,29,0.24)] backdrop-blur-xs">
            <Sprout size={19} strokeWidth={2.2} />
          </span>
          <span
            className="text-lg font-extrabold tracking-tight text-[#14321D]"
            style={{ textShadow: '0 1px 12px rgba(255, 255, 255, 0.72)' }}
          >
            {text(language, 'KhetSathi', 'खेतसाथी')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          className="min-h-10 rounded-xl border border-white/65 bg-white/40 px-3.5 text-xs font-bold text-[#14321D] shadow-[0_4px_14px_rgba(20,50,29,0.08)] backdrop-blur-sm transition-colors hover:bg-white/68 sm:text-sm whitespace-nowrap"
          aria-label={
            language === 'en' ? 'Switch language to Hindi' : 'Switch language to English'
          }
          data-testid="welcome-language-toggle"
        >
          {language === 'en' ? 'हिन्दी' : 'English'}
        </button>
      </header>

      {/* Main Content Directly Integrated Into the Countryside Scene */}
      <main className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center justify-center px-4 pb-10 pt-2 sm:pb-16">
        {internalMode === 'welcome' ? (
          <section
            className="page-enter flex w-full max-w-2xl flex-col items-center text-center -mt-12 sm:-mt-16"
            data-testid="welcome-hero-open"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E4F2F]/90 text-white shadow-[0_8px_24px_rgba(18,46,27,0.28)]">
              <Sprout size={25} strokeWidth={2.1} />
            </div>

            <h1
              className="display-title font-extrabold tracking-tight text-[#122F1B]"
              style={{
                fontSize: 'clamp(2.6rem, 6vw, 4.15rem)',
                textShadow: '0 2px 22px rgba(255, 253, 245, 0.85), 0 1px 4px rgba(255, 255, 255, 0.6)',
              }}
            >
              {text(language, 'KhetSathi', 'खेतसाथी')}
            </h1>

            <p
              className="mt-2 text-lg font-bold text-[#1A4326] sm:text-2xl"
              style={{
                textShadow: '0 1px 16px rgba(255, 253, 245, 0.9)',
              }}
            >
              {text(language, 'Your Farming Companion', 'आपका खेती साथी')}
            </p>

            <p
              className="mt-2 max-w-md text-sm font-medium leading-6 text-[#23472D] sm:text-base"
              style={{
                textShadow: '0 1px 14px rgba(255, 253, 245, 0.92)',
              }}
            >
              {text(
                language,
                'Simple guidance for better farming.',
                'बेहतर खेती के लिए सरल मार्गदर्शन।',
              )}
            </p>

            <div className="mt-8 flex w-full max-w-[390px] flex-col gap-3 sm:max-w-none sm:w-auto sm:flex-row sm:items-center sm:justify-center sm:gap-4">
              <button
                type="button"
                onClick={() => goToMode('login')}
                className="inline-flex min-h-12 min-w-[164px] items-center justify-center gap-2 rounded-xl border border-[#1a4528]/40 bg-[#1F5030]/92 px-7 text-[15px] font-semibold text-white shadow-[0_10px_28px_rgba(16,42,24,0.3)] backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:bg-[#194227] active:translate-y-0 whitespace-nowrap"
                data-testid="welcome-button-login"
              >
                <LogIn size={18} />
                {text(language, 'Login', 'लॉगिन करें')}
              </button>

              <button
                type="button"
                onClick={() => goToMode('signup')}
                className="inline-flex min-h-12 min-w-[186px] items-center justify-center gap-2 rounded-xl border border-white/80 bg-white/62 px-7 text-[15px] font-semibold text-[#15351F] shadow-[0_10px_26px_rgba(16,42,24,0.16)] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/84 active:translate-y-0 whitespace-nowrap"
                data-testid="welcome-button-signup"
              >
                <UserPlus size={18} />
                {text(language, 'Create Account', 'खाता बनाएँ')}
              </button>
            </div>

            {!hasClerk && (
              <Link
                href="/crop-guide"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#173B22] underline underline-offset-4 hover:text-[#0f2917]"
                style={{ textShadow: '0 1px 10px rgba(255,255,255,0.85)' }}
              >
                {text(language, 'Continue without account', 'बिना खाते के आगे बढ़ें')}
                <ArrowRight size={14} />
              </Link>
            )}
          </section>
        ) : (
          <section
            className="ks-auth-panel-enter w-full max-w-[404px] rounded-2xl border border-white/75 bg-[#F5F7F0]/84 p-5 shadow-[0_20px_52px_rgba(14,34,20,0.24)] backdrop-blur-md sm:p-6"
            data-testid={`auth-panel-${internalMode}`}
          >
            <button
              type="button"
              onClick={() => goToMode(internalMode === 'forgot' ? 'login' : 'welcome')}
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#235233] transition-opacity hover:opacity-75"
              data-testid="auth-back-button"
            >
              <ArrowLeft size={14} />
              {internalMode === 'forgot'
                ? text(language, 'Back to Login', 'लॉगिन पर वापस जाएँ')
                : text(language, 'Back', 'वापस')}
            </button>

            {hasClerk ? (
              <ClerkAuthForms
                mode={internalMode}
                language={language}
                onSwitchMode={goToMode}
                onOpenPolicy={handlePolicyLink}
              />
            ) : (
              <div className="space-y-3 py-3 text-center">
                <h2 className="display-title text-xl font-extrabold text-[#193B24]">
                  {text(language, 'Sign-In Not Configured', 'साइन-इन अभी सक्रिय नहीं है')}
                </h2>
                <p className="text-sm leading-6 text-[#465948]">
                  {text(
                    language,
                    'Account authentication is not configured on this server yet. You can still open KhetSathi tools.',
                    'इस सर्वर पर खाता प्रमाणीकरण अभी सेट नहीं है। आप फिर भी खेतसाथी सेवाओं का उपयोग कर सकते हैं।',
                  )}
                </p>
                <Link
                  href="/crop-guide"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white hover:bg-[#194227]"
                >
                  {text(language, 'Continue to KhetSathi', 'खेतसाथी पर जाएँ')}
                </Link>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Quiet Footer Links Directly Over the Darkened Meadow Foreground */}
      <footer className="relative z-10 px-4 py-4 text-center text-xs">
        <div
          className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[#F5F7EF]"
          style={{ textShadow: '0 1px 6px rgba(10, 24, 14, 0.7)' }}
        >
          <Link href="/about" className="font-medium transition-opacity hover:underline underline-offset-4 hover:opacity-100 opacity-95">
            {text(language, 'About Us', 'हमारे बारे में')}
          </Link>
          <Link href="/contact" className="font-medium transition-opacity hover:underline underline-offset-4 hover:opacity-100 opacity-95">
            {text(language, 'Contact Us', 'संपर्क करें')}
          </Link>
          <Link href="/privacy-policy" className="font-medium transition-opacity hover:underline underline-offset-4 hover:opacity-100 opacity-95">
            {text(language, 'Privacy Policy', 'गोपनीयता नीति')}
          </Link>
          <Link href="/terms" className="font-medium transition-opacity hover:underline underline-offset-4 hover:opacity-100 opacity-95">
            {text(language, 'Terms & Conditions', 'नियम और शर्तें')}
          </Link>
        </div>
      </footer>

      <PolicyModal
        kind={openPolicy}
        language={language}
        onClose={() => setOpenPolicy(null)}
      />
    </div>
  );
}

function ClerkAuthForms({
  mode,
  language,
  onSwitchMode,
  onOpenPolicy,
}: {
  mode: InternalAuthMode;
  language: Language;
  onSwitchMode: (next: InternalAuthMode) => void;
  onOpenPolicy: (kind: PolicyKind) => (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  if (mode === 'login') {
    return <LoginForm language={language} onSwitchMode={onSwitchMode} />;
  }
  if (mode === 'forgot') {
    return <ForgotPasswordForm language={language} onSwitchMode={onSwitchMode} />;
  }
  return (
    <SignUpForm
      language={language}
      onSwitchMode={onSwitchMode}
      onOpenPolicy={onOpenPolicy}
    />
  );
}

function FormInputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  testId,
  required = true,
  rightSlot,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  testId?: string;
  required?: boolean;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-[#1D4027]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          data-testid={testId}
          className={`min-h-11 w-full rounded-xl border border-[#cdd6c4] bg-white/88 px-3.5 text-sm text-[#17331F] placeholder:text-[#7e8d7f] transition-colors focus:border-[#1F5030] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F5030]/18 ${
            rightSlot ? 'pr-11' : ''
          }`}
        />
        {rightSlot}
      </div>
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-[#e3bdb2] bg-[#fbf0ec]/95 px-3 py-2.5 text-xs leading-5 text-[#8a3a28]"
    >
      <CircleAlert size={15} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function NoticeBanner({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-[#c6dcc8] bg-[#eef6ee]/95 px-3 py-2.5 text-xs leading-5 text-[#1f4d2c]"
    >
      {message}
    </div>
  );
}

type SupportedChallengeStrategy = 'email_code' | 'phone_code' | 'totp' | 'backup_code';
type LoginChallengeKind = 'client_trust' | 'second_factor' | 'first_factor';

const CHALLENGE_STRATEGY_ORDER: SupportedChallengeStrategy[] = [
  'email_code',
  'phone_code',
  'totp',
  'backup_code',
];

function extractSupportedChallengeFactors(
  factors: ReadonlyArray<unknown> | null | undefined,
): Array<{ strategy: SupportedChallengeStrategy; safeIdentifier?: string }> {
  if (!Array.isArray(factors)) return [];
  const byStrategy = new Map<SupportedChallengeStrategy, string | undefined>();
  for (const factor of factors) {
    if (!factor || typeof factor !== 'object') continue;
    const record = factor as { strategy?: unknown; safeIdentifier?: unknown };
    if (
      record.strategy === 'email_code' ||
      record.strategy === 'phone_code' ||
      record.strategy === 'totp' ||
      record.strategy === 'backup_code'
    ) {
      if (!byStrategy.has(record.strategy)) {
        const safeId =
          typeof record.safeIdentifier === 'string' && record.safeIdentifier.trim()
            ? record.safeIdentifier.trim()
            : undefined;
        byStrategy.set(record.strategy, safeId);
      }
    }
  }
  return CHALLENGE_STRATEGY_ORDER.filter((strategy) => byStrategy.has(strategy)).map((strategy) => ({
    strategy,
    safeIdentifier: byStrategy.get(strategy),
  }));
}

function getStrategyLabel(strategy: SupportedChallengeStrategy, language: Language): string {
  switch (strategy) {
    case 'email_code':
      return text(language, 'Email code', 'ईमेल कोड');
    case 'phone_code':
      return text(language, 'SMS code', 'SMS कोड');
    case 'totp':
      return text(language, 'Authenticator app', 'ऑथेंटिकेटर ऐप');
    case 'backup_code':
      return text(language, 'Backup code', 'बैकअप कोड');
  }
}

function LoginForm({
  language,
  onSwitchMode,
}: {
  language: Language;
  onSwitchMode: (next: InternalAuthMode) => void;
}) {
  const { signIn, fetchStatus } = useSignIn();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<'credentials' | 'verify'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [challengeKind, setChallengeKind] = useState<LoginChallengeKind | null>(null);
  const [availableFactors, setAvailableFactors] = useState<
    Array<{ strategy: SupportedChallengeStrategy; safeIdentifier?: string }>
  >([]);
  const [activeStrategy, setActiveStrategy] = useState<SupportedChallengeStrategy | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [needsPasswordReset, setNeedsPasswordReset] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const busy = submitting || fetchStatus === 'fetching';

  const activeFactor = availableFactors.find((item) => item.strategy === activeStrategy) ?? null;

  const finalizeSignIn = async () => {
    let navigated = false;
    const { error: finalizeError } = await signIn.finalize({
      navigate: ({ decorateUrl }) => {
        navigated = true;
        const rawTarget = basePath ? `${basePath}/` : '/';
        const decorated = decorateUrl(rawTarget);
        if (/^https?:\/\//i.test(decorated)) {
          window.location.href = decorated;
          return;
        }
        const internalPath =
          basePath && decorated.startsWith(basePath)
            ? decorated.slice(basePath.length) || '/'
            : decorated || '/';
        setLocation(internalPath);
      },
    });

    if (finalizeError) {
      logClerkDiagnostic('signin.finalize', {
        status: signIn.status,
        clientTrustState: signIn.clientTrustState ?? null,
        error: finalizeError,
      });
      setError(
        getClerkErrorMessage(
          finalizeError,
          text(language, 'Could not complete login. Please try again.', 'लॉगिन पूरा नहीं हो सका। फिर कोशिश करें।'),
        ),
      );
      return;
    }

    if (!navigated) {
      setLocation('/');
    }
  };

  const resetLoginFlow = async () => {
    setError(null);
    setNotice(null);
    setVerificationCode('');
    setChallengeKind(null);
    setAvailableFactors([]);
    setActiveStrategy(null);
    setNeedsPasswordReset(false);
    try {
      await signIn.reset();
    } catch {
      // Safe to return to login form even if local state is already cleared
    }
    setStep('credentials');
  };

  const sendChallengeCode = async (
    kind: LoginChallengeKind,
    strategy: SupportedChallengeStrategy,
    safeIdentifier?: string,
    isResend = false,
  ): Promise<boolean> => {
    if (strategy === 'totp') {
      setNotice(
        text(
          language,
          'Enter the 6-digit code from your authenticator app.',
          'अपने ऑथेंटिकेटर ऐप का 6 अंकों का कोड लिखें।',
        ),
      );
      return true;
    }

    if (strategy === 'backup_code') {
      setNotice(
        text(
          language,
          'Enter one of your account backup codes.',
          'अपने खाते का कोई एक बैकअप कोड लिखें।',
        ),
      );
      return true;
    }

    const sendResult =
      kind === 'first_factor'
        ? strategy === 'email_code'
          ? await signIn.emailCode.sendCode()
          : await signIn.phoneCode.sendCode()
        : strategy === 'email_code'
          ? await signIn.mfa.sendEmailCode()
          : await signIn.mfa.sendPhoneCode();

    if (sendResult.error) {
      logClerkDiagnostic(isResend ? `signin.resend_${kind}_${strategy}` : `signin.send_${kind}_${strategy}`, {
        status: signIn.status,
        clientTrustState: signIn.clientTrustState ?? null,
        error: sendResult.error,
      });
      setError(
        getClerkErrorMessage(
          sendResult.error,
          strategy === 'email_code'
            ? text(language, 'Could not send email verification code. Please try again.', 'ईमेल सत्यापन कोड नहीं भेजा जा सका। फिर कोशिश करें।')
            : text(language, 'Could not send SMS verification code. Please try again.', 'SMS सत्यापन कोड नहीं भेजा जा सका। फिर कोशिश करें।'),
        ),
      );
      return false;
    }

    const targetText =
      safeIdentifier ??
      (strategy === 'email_code'
        ? email.trim() || text(language, 'your email address', 'आपके ईमेल पते')
        : text(language, 'your registered phone number', 'आपके पंजीकृत मोबाइल नंबर'));

    setVerificationCode('');
    setNotice(
      strategy === 'email_code'
        ? isResend
          ? text(language, `A new verification code was sent to ${targetText}.`, `${targetText} पर नया सत्यापन कोड भेजा गया है।`)
          : text(language, `We sent a verification code to ${targetText}.`, `हमने ${targetText} पर सत्यापन कोड भेजा है।`)
        : isResend
          ? text(language, `A new SMS code was sent to ${targetText}.`, `${targetText} पर नया SMS कोड भेजा गया है।`)
          : text(language, `We sent an SMS verification code to ${targetText}.`, `हमने ${targetText} पर SMS सत्यापन कोड भेजा है।`),
    );
    return true;
  };

  const handlePostAuthStatus = async (source: 'password' | 'verify') => {
    const status = signIn.status;

    if (status === 'complete') {
      await finalizeSignIn();
      return;
    }

    if (status === 'needs_new_password') {
      logClerkDiagnostic(`signin.needs_new_password_after_${source}`, {
        status,
        clientTrustState: signIn.clientTrustState ?? null,
      });
      setNeedsPasswordReset(true);
      setStep('credentials');
      setError(
        text(
          language,
          'For your account security, you need to reset your password before signing in.',
          'आपके खाते की सुरक्षा के लिए, लॉगिन करने से पहले पासवर्ड रीसेट करना आवश्यक है।',
        ),
      );
      return;
    }

    if (status === 'needs_client_trust' || status === 'needs_second_factor') {
      const kind: LoginChallengeKind = status === 'needs_client_trust' ? 'client_trust' : 'second_factor';
      const factors = extractSupportedChallengeFactors(signIn.supportedSecondFactors);

      logClerkDiagnostic(`signin.${status}_after_${source}`, {
        status,
        clientTrustState: signIn.clientTrustState ?? null,
        strategies: factors.map((item) => item.strategy),
      });

      if (factors.length === 0) {
        if (kind === 'client_trust') {
          const fallbackEmailTarget = email.trim() || undefined;
          setChallengeKind('client_trust');
          setAvailableFactors([{ strategy: 'email_code', safeIdentifier: fallbackEmailTarget }]);
          setActiveStrategy('email_code');
          setStep('verify');
          const sent = await sendChallengeCode('client_trust', 'email_code', fallbackEmailTarget, false);
          if (!sent) {
            setNeedsPasswordReset(true);
          }
          return;
        }

        setNeedsPasswordReset(true);
        setError(
          text(
            language,
            'Two-step verification is enabled on this account, but no supported verification method is available here. Try resetting your password or contact support.',
            'इस खाते पर दो-चरणीय सत्यापन सक्रिय है, लेकिन यहाँ कोई समर्थित सत्यापन तरीका उपलब्ध नहीं है। पासवर्ड रीसेट करें या सहायता से संपर्क करें।',
          ),
        );
        return;
      }

      const preferred = factors[0];
      setChallengeKind(kind);
      setAvailableFactors(factors);
      setActiveStrategy(preferred.strategy);
      setStep('verify');
      await sendChallengeCode(kind, preferred.strategy, preferred.safeIdentifier, false);
      return;
    }

    if (status === 'needs_first_factor') {
      const factors = extractSupportedChallengeFactors(signIn.supportedFirstFactors).filter(
        (item) => item.strategy === 'email_code' || item.strategy === 'phone_code',
      );

      logClerkDiagnostic(`signin.needs_first_factor_after_${source}`, {
        status,
        strategies: factors.map((item) => item.strategy),
      });

      if (factors.length === 0) {
        setNeedsPasswordReset(true);
        setError(
          text(
            language,
            'Your account needs another sign-in step that is not supported here. Try resetting your password.',
            'आपके खाते को लॉगिन के लिए एक और चरण की आवश्यकता है। कृपया पासवर्ड रीसेट करने की कोशिश करें।',
          ),
        );
        return;
      }

      const preferred = factors[0];
      setChallengeKind('first_factor');
      setAvailableFactors(factors);
      setActiveStrategy(preferred.strategy);
      setStep('verify');
      await sendChallengeCode('first_factor', preferred.strategy, preferred.safeIdentifier, false);
      return;
    }

    logClerkDiagnostic(`signin.unexpected_status_after_${source}`, {
      status,
      clientTrustState: signIn.clientTrustState ?? null,
    });
    setNeedsPasswordReset(true);
    setError(
      text(
        language,
        'Your sign-in could not be completed automatically. Please try again or reset your password.',
        'लॉगिन अपने आप पूरा नहीं हो सका। कृपया फिर कोशिश करें या पासवर्ड रीसेट करें।',
      ),
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setNeedsPasswordReset(false);

    if (!isValidEmail(email)) {
      setError(text(language, 'Please enter a valid email address.', 'कृपया सही ईमेल पता लिखें।'));
      return;
    }
    if (!password) {
      setError(text(language, 'Please enter your password.', 'कृपया अपना पासवर्ड लिखें।'));
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await signIn.password({
        emailAddress: email.trim(),
        password,
      });

      if (signInError) {
        logClerkDiagnostic('signin.password', {
          status: signIn.status,
          clientTrustState: signIn.clientTrustState ?? null,
          error: signInError,
        });
        setError(
          getClerkErrorMessage(
            signInError,
            text(language, 'Email or password is incorrect.', 'ईमेल या पासवर्ड गलत है।'),
          ),
        );
        return;
      }

      await handlePostAuthStatus('password');
    } catch (err) {
      logClerkDiagnostic('signin.password.exception', { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Unable to sign in right now. Please try again.', 'अभी लॉगिन नहीं हो सका। फिर कोशिश करें।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSwitchStrategy = async (strategy: SupportedChallengeStrategy) => {
    if (!challengeKind || strategy === activeStrategy || busy) return;
    setError(null);
    setNotice(null);
    setVerificationCode('');
    setActiveStrategy(strategy);

    const factor = availableFactors.find((item) => item.strategy === strategy);
    setSubmitting(true);
    try {
      await sendChallengeCode(challengeKind, strategy, factor?.safeIdentifier, false);
    } catch (err) {
      logClerkDiagnostic(`signin.switch_${strategy}.exception`, { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Could not switch verification method. Please try again.', 'सत्यापन तरीका बदला नहीं जा सका। फिर कोशिश करें।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (!challengeKind || !activeStrategy || busy) return;
    if (activeStrategy !== 'email_code' && activeStrategy !== 'phone_code') return;

    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await sendChallengeCode(challengeKind, activeStrategy, activeFactor?.safeIdentifier, true);
    } catch (err) {
      logClerkDiagnostic(`signin.resend_${activeStrategy}.exception`, { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Could not resend code. Please try again.', 'कोड दोबारा नहीं भेजा जा सका। फिर कोशिश करें।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifySubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!challengeKind || !activeStrategy) return;
    setError(null);

    const cleanedCode = verificationCode.trim();
    if (cleanedCode.length < 4) {
      setError(
        text(language, 'Please enter your verification code.', 'कृपया अपना सत्यापन कोड लिखें।'),
      );
      return;
    }

    setSubmitting(true);
    try {
      const verifyResult =
        challengeKind === 'first_factor'
          ? activeStrategy === 'email_code'
            ? await signIn.emailCode.verifyCode({ code: cleanedCode })
            : await signIn.phoneCode.verifyCode({ code: cleanedCode })
          : activeStrategy === 'email_code'
            ? await signIn.mfa.verifyEmailCode({ code: cleanedCode })
            : activeStrategy === 'phone_code'
              ? await signIn.mfa.verifyPhoneCode({ code: cleanedCode })
              : activeStrategy === 'totp'
                ? await signIn.mfa.verifyTOTP({ code: cleanedCode })
                : await signIn.mfa.verifyBackupCode({ code: cleanedCode });

      if (verifyResult.error) {
        logClerkDiagnostic(`signin.verify_${challengeKind}_${activeStrategy}`, {
          status: signIn.status,
          clientTrustState: signIn.clientTrustState ?? null,
          error: verifyResult.error,
        });
        setError(
          getClerkErrorMessage(
            verifyResult.error,
            text(language, 'That code is invalid or expired. Please try again.', 'यह कोड गलत या पुराना है। फिर कोशिश करें।'),
          ),
        );
        return;
      }

      setNotice(null);
      setVerificationCode('');
      await handlePostAuthStatus('verify');
    } catch (err) {
      logClerkDiagnostic(`signin.verify_${challengeKind}_${activeStrategy}.exception`, { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Could not verify code. Please try again.', 'कोड सत्यापित नहीं हो सका। फिर कोशिश करें।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'verify' && challengeKind && activeStrategy) {
    const canResend = activeStrategy === 'email_code' || activeStrategy === 'phone_code';
    const heading =
      challengeKind === 'client_trust'
        ? text(language, 'Verify This Device', 'इस डिवाइस को सत्यापित करें')
        : challengeKind === 'second_factor'
          ? text(language, 'Two-Step Verification', 'दो-चरणीय सत्यापन')
          : text(language, 'Verify Your Sign-In', 'अपना लॉगिन सत्यापित करें');
    const description =
      challengeKind === 'client_trust'
        ? text(
            language,
            'Because you are signing in from a new browser or device, please enter the verification code to protect your account.',
            'आप नए ब्राउज़र या डिवाइस से लॉगिन कर रहे हैं। अपने खाते की सुरक्षा के लिए सत्यापन कोड दर्ज करें।',
          )
        : challengeKind === 'second_factor'
          ? text(
              language,
              'Enter your second-step verification code to finish logging in.',
              'लॉगिन पूरा करने के लिए अपना दूसरा सत्यापन कोड दर्ज करें।',
            )
          : text(
              language,
              'Enter the verification code to finish signing in to KhetSathi.',
              'खेतसाथी में लॉगिन पूरा करने के लिए सत्यापन कोड दर्ज करें।',
            );

    return (
      <form onSubmit={handleVerifySubmit} className="space-y-4" noValidate>
        <div>
          <h2 className="display-title text-xl font-extrabold text-[#163620]">{heading}</h2>
          <p className="mt-1 text-xs leading-5 text-[#4b5f4e]">{description}</p>
        </div>

        {availableFactors.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {availableFactors.map((factor) => {
              const selected = factor.strategy === activeStrategy;
              return (
                <button
                  key={factor.strategy}
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSwitchStrategy(factor.strategy)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#1F5030] bg-[#1F5030] text-white'
                      : 'border-[#cdd6c4] bg-white/80 text-[#23472d] hover:bg-white'
                  }`}
                >
                  {getStrategyLabel(factor.strategy, language)}
                </button>
              );
            })}
          </div>
        )}

        {notice && <NoticeBanner message={notice} />}

        <FormInputField
          id="ks-login-verify-code"
          label={
            activeStrategy === 'backup_code'
              ? text(language, 'Backup Code', 'बैकअप कोड')
              : text(language, 'Verification Code', 'सत्यापन कोड')
          }
          value={verificationCode}
          onChange={setVerificationCode}
          placeholder={activeStrategy === 'backup_code' ? 'xxxxxxxx' : '123456'}
          autoComplete="one-time-code"
          testId="input-login-verify-code"
        />

        {error && <ErrorBanner message={error} />}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(20,56,33,0.22)] transition-colors hover:bg-[#184126] disabled:cursor-not-allowed disabled:opacity-60"
          data-testid="button-login-verify-submit"
        >
          {busy && <Loader2 size={16} className="animate-spin" />}
          {busy
            ? text(language, 'Verifying…', 'सत्यापित हो रहा है…')
            : text(language, 'Verify & Login', 'सत्यापित करें और लॉगिन करें')}
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          {canResend ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleResendCode()}
              className="font-semibold text-[#1F5030] hover:underline underline-offset-4 disabled:opacity-60"
              data-testid="button-login-resend-code"
            >
              {text(language, 'Resend code', 'कोड फिर भेजें')}
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => void resetLoginFlow()}
            className="font-semibold text-[#4b5f4e] hover:text-[#1F5030] hover:underline underline-offset-4"
            data-testid="button-login-change-account"
          >
            {text(language, 'Use a different account', 'दूसरा खाता उपयोग करें')}
          </button>
        </div>

        {needsPasswordReset && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => onSwitchMode('forgot')}
              className="text-xs font-semibold text-[#235233] hover:underline underline-offset-4"
            >
              {text(language, 'Reset your password', 'अपना पासवर्ड रीसेट करें')}
            </button>
          </div>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <h2 className="display-title text-xl font-extrabold text-[#163620]">
          {text(language, 'Login to KhetSathi', 'खेतसाथी में लॉगिन करें')}
        </h2>
        <p className="mt-0.5 text-xs text-[#4b5f4e]">
          {text(language, 'Welcome back to your farming companion.', 'आपके खेती साथी में फिर से स्वागत है।')}
        </p>
      </div>

      <FormInputField
        id="ks-login-email"
        label={text(language, 'Email', 'ईमेल')}
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="name@example.com"
        autoComplete="email"
        testId="input-login-email"
      />

      <FormInputField
        id="ks-login-password"
        label={text(language, 'Password', 'पासवर्ड')}
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={setPassword}
        placeholder={text(language, 'Enter your password', 'अपना पासवर्ड लिखें')}
        autoComplete="current-password"
        testId="input-login-password"
        rightSlot={
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#49614d] hover:bg-[#eaf0e5]"
            aria-label={
              showPassword
                ? text(language, 'Hide password', 'पासवर्ड छिपाएँ')
                : text(language, 'Show password', 'पासवर्ड दिखाएँ')
            }
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        }
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onSwitchMode('forgot')}
          className="text-xs font-semibold text-[#235233] hover:underline underline-offset-4"
          data-testid="button-forgot-password"
        >
          {text(language, 'Forgot password?', 'पासवर्ड भूल गए?')}
        </button>
      </div>

      {error && <ErrorBanner message={error} />}

      {needsPasswordReset && (
        <button
          type="button"
          onClick={() => onSwitchMode('forgot')}
          className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-[#1F5030]/35 bg-white/80 px-4 text-xs font-semibold text-[#1F5030] transition-colors hover:bg-white"
        >
          {text(language, 'Reset Password Now', 'अभी पासवर्ड रीसेट करें')}
        </button>
      )}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(20,56,33,0.22)] transition-colors hover:bg-[#184126] disabled:cursor-not-allowed disabled:opacity-60"
        data-testid="button-login-submit"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        {busy
          ? text(language, 'Logging in…', 'लॉगिन हो रहा है…')
          : text(language, 'Login', 'लॉगिन करें')}
      </button>

      <p className="pt-1 text-center text-xs text-[#4b5f4e]">
        {text(language, 'New to KhetSathi?', 'खेतसाथी पर नए हैं?')}{' '}
        <button
          type="button"
          onClick={() => onSwitchMode('signup')}
          className="font-bold text-[#1F5030] hover:underline underline-offset-4"
        >
          {text(language, 'Create Account', 'खाता बनाएँ')}
        </button>
      </p>
    </form>
  );
}

function ForgotPasswordForm({
  language,
  onSwitchMode,
}: {
  language: Language;
  onSwitchMode: (next: InternalAuthMode) => void;
}) {
  const { signIn, fetchStatus } = useSignIn();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const busy = submitting || fetchStatus === 'fetching';

  const finalizeResetSignIn = async () => {
    let navigated = false;
    const { error: finalizeError } = await signIn.finalize({
      navigate: ({ decorateUrl }) => {
        navigated = true;
        const rawTarget = basePath ? `${basePath}/` : '/';
        const decorated = decorateUrl(rawTarget);
        if (/^https?:\/\//i.test(decorated)) {
          window.location.href = decorated;
          return;
        }
        const internalPath =
          basePath && decorated.startsWith(basePath)
            ? decorated.slice(basePath.length) || '/'
            : decorated || '/';
        setLocation(internalPath);
      },
    });
    if (finalizeError) {
      logClerkDiagnostic('forgot.finalize', {
        status: signIn.status,
        clientTrustState: signIn.clientTrustState ?? null,
        error: finalizeError,
      });
      setError(
        getClerkErrorMessage(
          finalizeError,
          text(
            language,
            'Your password was updated, but we could not start your session automatically. Please log in with your new password.',
            'आपका पासवर्ड बदल दिया गया है, लेकिन लॉगिन अपने आप पूरा नहीं हो सका। कृपया नए पासवर्ड से लॉगिन करें।',
          ),
        ),
      );
      setPasswordUpdated(true);
      return;
    }
    if (!navigated) {
      setLocation('/');
    }
  };

  const handleSendCode = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setPasswordUpdated(false);

    if (!isValidEmail(email)) {
      setError(text(language, 'Please enter a valid email address.', 'कृपया सही ईमेल पता लिखें।'));
      return;
    }

    setSubmitting(true);
    try {
      const { error: createErr } = await signIn.create({ identifier: email.trim() });
      if (createErr) {
        logClerkDiagnostic('forgot.create', { status: signIn.status, error: createErr });
        setError(
          getClerkErrorMessage(
            createErr,
            text(language, 'Could not find an account for this email.', 'इस ईमेल से जुड़ा खाता नहीं मिला।'),
          ),
        );
        return;
      }

      const { error: sendErr } = await signIn.resetPasswordEmailCode.sendCode();
      if (sendErr) {
        logClerkDiagnostic('forgot.sendCode', { status: signIn.status, error: sendErr });
        setError(
          getClerkErrorMessage(
            sendErr,
            text(language, 'Could not send reset code. Please try again.', 'रीसेट कोड नहीं भेजा जा सका। फिर कोशिश करें।'),
          ),
        );
        return;
      }

      setNotice(
        text(
          language,
          'We sent a 6-digit reset code to your email.',
          'हमने आपके ईमेल पर 6 अंकों का रीसेट कोड भेजा है।',
        ),
      );
      setStep('reset');
    } catch (err) {
      logClerkDiagnostic('forgot.sendCode.exception', { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Unable to send reset code right now.', 'अभी रीसेट कोड नहीं भेजा जा सका।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (busy) return;
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const { error: sendErr } = await signIn.resetPasswordEmailCode.sendCode();
      if (sendErr) {
        logClerkDiagnostic('forgot.resendCode', { status: signIn.status, error: sendErr });
        setError(
          getClerkErrorMessage(
            sendErr,
            text(language, 'Could not resend reset code. Please try again.', 'रीसेट कोड दोबारा नहीं भेजा जा सका। फिर कोशिश करें।'),
          ),
        );
        return;
      }
      setCode('');
      setNotice(
        text(
          language,
          'A new reset code has been sent to your email.',
          'आपके ईमेल पर नया रीसेट कोड भेजा गया है।',
        ),
      );
    } catch (err) {
      logClerkDiagnostic('forgot.resendCode.exception', { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Could not resend reset code right now.', 'अभी रीसेट कोड दोबारा नहीं भेजा जा सका।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (code.trim().length < 4) {
      setError(text(language, 'Please enter the reset code sent to your email.', 'कृपया ईमेल पर मिला रीसेट कोड लिखें।'));
      return;
    }
    if (newPassword.length < 8) {
      setError(text(language, 'New password must be at least 8 characters.', 'नया पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।'));
      return;
    }

    setSubmitting(true);
    try {
      const { error: verifyErr } = await signIn.resetPasswordEmailCode.verifyCode({
        code: code.trim(),
      });
      if (verifyErr) {
        logClerkDiagnostic('forgot.verifyCode', { status: signIn.status, error: verifyErr });
        setError(
          getClerkErrorMessage(
            verifyErr,
            text(language, 'That code is invalid or expired.', 'यह कोड गलत या पुराना है।'),
          ),
        );
        return;
      }

      const { error: submitErr } = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
        signOutOfOtherSessions: true,
      });
      if (submitErr) {
        logClerkDiagnostic('forgot.submitPassword', { status: signIn.status, error: submitErr });
        setError(
          getClerkErrorMessage(
            submitErr,
            text(language, 'Could not update password. Please choose a stronger one.', 'पासवर्ड बदला नहीं जा सका। दूसरा पासवर्ड चुनें।'),
          ),
        );
        return;
      }

      if (signIn.status === 'complete') {
        await finalizeResetSignIn();
      } else {
        logClerkDiagnostic('forgot.incomplete_after_password_reset', {
          status: signIn.status,
          clientTrustState: signIn.clientTrustState ?? null,
        });
        setPasswordUpdated(true);
        setNotice(
          text(
            language,
            'Your password has been updated. Please log in with your new password to complete verification.',
            'आपका पासवर्ड बदल दिया गया है। सत्यापन पूरा करने के लिए कृपया नए पासवर्ड से लॉगिन करें।',
          ),
        );
      }
    } catch (err) {
      logClerkDiagnostic('forgot.submitPassword.exception', { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Could not reset password right now.', 'अभी पासवर्ड रीसेट नहीं हो सका।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return step === 'email' ? (
    <form onSubmit={handleSendCode} className="space-y-4" noValidate>
      <div>
        <h2 className="display-title text-xl font-extrabold text-[#163620]">
          {text(language, 'Reset Password', 'पासवर्ड रीसेट करें')}
        </h2>
        <p className="mt-0.5 text-xs text-[#4b5f4e]">
          {text(
            language,
            'Enter your email and we will send you a reset code.',
            'अपना ईमेल लिखें, हम आपको रीसेट कोड भेजेंगे।',
          )}
        </p>
      </div>

      <FormInputField
        id="ks-forgot-email"
        label={text(language, 'Email', 'ईमेल')}
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="name@example.com"
        autoComplete="email"
      />

      {error && <ErrorBanner message={error} />}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#184126] disabled:opacity-60"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        {text(language, 'Send Reset Code', 'रीसेट कोड भेजें')}
      </button>
    </form>
  ) : passwordUpdated ? (
    <div className="space-y-4">
      <div>
        <h2 className="display-title text-xl font-extrabold text-[#163620]">
          {text(language, 'Password Updated', 'पासवर्ड अपडेट हो गया')}
        </h2>
      </div>
      {notice && <NoticeBanner message={notice} />}
      {error && <ErrorBanner message={error} />}
      <button
        type="button"
        onClick={() => onSwitchMode('login')}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#184126]"
      >
        {text(language, 'Go to Login', 'लॉगिन पर जाएँ')}
      </button>
    </div>
  ) : (
    <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
      <div>
        <h2 className="display-title text-xl font-extrabold text-[#163620]">
          {text(language, 'Set New Password', 'नया पासवर्ड बनाएँ')}
        </h2>
      </div>

      {notice && <NoticeBanner message={notice} />}

      <FormInputField
        id="ks-reset-code"
        label={text(language, 'Verification Code', 'सत्यापन कोड')}
        value={code}
        onChange={setCode}
        placeholder="123456"
        autoComplete="one-time-code"
      />

      <FormInputField
        id="ks-reset-password"
        label={text(language, 'New Password', 'नया पासवर्ड')}
        type={showPassword ? 'text' : 'password'}
        value={newPassword}
        onChange={setNewPassword}
        placeholder={text(language, 'Minimum 8 characters', 'कम से कम 8 अक्षर')}
        autoComplete="new-password"
        rightSlot={
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#49614d] hover:bg-[#eaf0e5]"
            aria-label={
              showPassword
                ? text(language, 'Hide password', 'पासवर्ड छिपाएँ')
                : text(language, 'Show password', 'पासवर्ड दिखाएँ')
            }
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        }
      />

      {error && <ErrorBanner message={error} />}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#184126] disabled:opacity-60"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        {text(language, 'Update Password', 'पासवर्ड अपडेट करें')}
      </button>

      <div className="flex items-center justify-between pt-1 text-xs">
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleResendCode()}
          className="font-semibold text-[#1F5030] hover:underline underline-offset-4 disabled:opacity-60"
        >
          {text(language, 'Resend code', 'कोड फिर भेजें')}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setError(null);
            setNotice(null);
            setStep('email');
          }}
          className="font-semibold text-[#4b5f4e] hover:text-[#1F5030] hover:underline underline-offset-4"
        >
          {text(language, 'Change email', 'ईमेल बदलें')}
        </button>
      </div>
    </form>
  );
}

function SignUpForm({
  language,
  onSwitchMode,
  onOpenPolicy,
}: {
  language: Language;
  onSwitchMode: (next: InternalAuthMode) => void;
  onOpenPolicy: (kind: PolicyKind) => (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { signUp, fetchStatus } = useSignUp();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<'details' | 'verify-email' | 'phone' | 'verify-phone'>('details');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [code, setCode] = useState('');
  const [phoneCode, setPhoneCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const busy = submitting || fetchStatus === 'fetching';

  const trimmedName = fullName.trim();
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const isFormValid =
    trimmedName.length >= 2 &&
    isValidEmail(email) &&
    password.length >= 8 &&
    password === confirmPassword &&
    acceptedTerms;

  const finalizeAndPersist = async () => {
    let navigated = false;
    const { error: finalizeError } = await signUp.finalize({
      navigate: ({ decorateUrl }) => {
        navigated = true;
        void persistTermsAcceptance();
        const rawTarget = basePath ? `${basePath}/` : '/';
        const decorated = decorateUrl(rawTarget);
        if (/^https?:\/\//i.test(decorated)) {
          window.location.href = decorated;
          return;
        }
        const internalPath =
          basePath && decorated.startsWith(basePath)
            ? decorated.slice(basePath.length) || '/'
            : decorated || '/';
        setLocation(internalPath);
      },
    });
    if (finalizeError) {
      logClerkDiagnostic('signup.finalize', {
        status: signUp.status,
        missingFields: signUp.missingFields ?? [],
        unverifiedFields: signUp.unverifiedFields ?? [],
        hasCreatedSessionId: Boolean(signUp.createdSessionId),
        error: finalizeError,
      });
      setError(
        getClerkErrorMessage(
          finalizeError,
          text(language, 'Could not complete account setup. Please try again.', 'खाता पूरा नहीं हो सका। फिर कोशिश करें।'),
        ),
      );
      return;
    }
    if (!navigated) {
      void persistTermsAcceptance();
      setLocation('/');
    }
  };

  const resetSignUp = async () => {
    setError(null);
    setNotice(null);
    setCode('');
    setPhoneCode('');
    try {
      await signUp.reset();
    } catch {
      // Safe to return to details even if local state is already empty
    }
    setStep('details');
  };

  const sendEmailVerification = async (isResend = false): Promise<boolean> => {
    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) {
      logClerkDiagnostic(isResend ? 'signup.resendEmailCode' : 'signup.sendEmailCode', {
        status: signUp.status,
        missingFields: signUp.missingFields ?? [],
        unverifiedFields: signUp.unverifiedFields ?? [],
        error: sendError,
      });
      setError(
        getClerkErrorMessage(
          sendError,
          text(language, 'Could not send verification email code.', 'सत्यापन कोड नहीं भेजा जा सका।'),
        ),
      );
      return false;
    }
    setCode('');
    setStep('verify-email');
    if (isResend) {
      setNotice(
        text(
          language,
          'A new verification code has been sent to your email.',
          'आपके ईमेल पर नया सत्यापन कोड भेजा गया है।',
        ),
      );
    }
    return true;
  };

  const sendPhoneVerification = async (isResend = false): Promise<boolean> => {
    const { error: sendError } = await signUp.verifications.sendPhoneCode();
    if (sendError) {
      logClerkDiagnostic(isResend ? 'signup.resendPhoneCode' : 'signup.sendPhoneCode', {
        status: signUp.status,
        missingFields: signUp.missingFields ?? [],
        unverifiedFields: signUp.unverifiedFields ?? [],
        error: sendError,
      });
      setError(
        getClerkErrorMessage(
          sendError,
          text(
            language,
            'Could not send SMS verification code. Please check the phone number and try again.',
            'SMS सत्यापन कोड नहीं भेजा जा सका। कृपया मोबाइल नंबर जाँचें और फिर कोशिश करें।',
          ),
        ),
      );
      return false;
    }
    setPhoneCode('');
    setStep('verify-phone');
    if (isResend) {
      setNotice(
        text(
          language,
          'A new verification code has been sent to your phone.',
          'आपके मोबाइल नंबर पर नया सत्यापन कोड भेजा गया है।',
        ),
      );
    }
    return true;
  };

  const advanceSignUpFlow = async (currentStep: typeof step) => {
    if (signUp.status === 'complete') {
      await finalizeAndPersist();
      return;
    }

    const unverified = signUp.unverifiedFields ?? [];
    const missing = signUp.missingFields ?? [];

    logClerkDiagnostic(`signup.incomplete_after_${currentStep}`, {
      status: signUp.status,
      missingFields: missing,
      unverifiedFields: unverified,
      hasCreatedSessionId: Boolean(signUp.createdSessionId),
    });

    if (signUp.status === 'abandoned') {
      await resetSignUp();
      setError(
        text(
          language,
          'Your signup session expired. Please submit your details again.',
          'आपका पंजीकरण सत्र समाप्त हो गया। कृपया अपनी जानकारी फिर से भरें।',
        ),
      );
      return;
    }

    if (unverified.includes('email_address')) {
      if (currentStep === 'verify-email') {
        setError(
          text(
            language,
            'Email verification is still pending. Please check your latest code and try again.',
            'ईमेल सत्यापन अभी पूरा नहीं हुआ है। कृपया अपना नया कोड जाँचकर फिर कोशिश करें।',
          ),
        );
        return;
      }
      await sendEmailVerification(false);
      return;
    }

    if (missing.includes('phone_number')) {
      setNotice(null);
      setStep('phone');
      return;
    }

    if (unverified.includes('phone_number')) {
      if (currentStep === 'verify-phone') {
        setError(
          text(
            language,
            'Phone verification is still pending. Please check your latest SMS code and try again.',
            'मोबाइल सत्यापन अभी पूरा नहीं हुआ है। कृपया नया SMS कोड जाँचकर फिर कोशिश करें।',
          ),
        );
        return;
      }
      await sendPhoneVerification(false);
      return;
    }

    const remaining = [...new Set([...missing, ...unverified])];
    if (remaining.length > 0) {
      const fieldNames = formatClerkFields(remaining, language);
      setError(
        text(
          language,
          `Account setup still requires: ${fieldNames}.`,
          `खाता पूरा करने के लिए अभी ये जानकारी आवश्यक है: ${fieldNames}।`,
        ),
      );
      return;
    }

    setError(
      text(
        language,
        'Account setup could not be finalized. Please start over and try again.',
        'खाता पूरा नहीं हो सका। कृपया फिर से शुरुआत करें।',
      ),
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!acceptedTerms) {
      setError(
        text(
          language,
          'Please agree to the Terms & Conditions and Privacy Policy to continue.',
          'आगे बढ़ने के लिए कृपया नियम और शर्तें तथा गोपनीयता नीति स्वीकार करें।',
        ),
      );
      return;
    }

    if (!isFormValid) {
      if (trimmedName.length < 2) {
        setError(text(language, 'Please enter your full name.', 'कृपया अपना पूरा नाम लिखें।'));
      } else if (!isValidEmail(email)) {
        setError(text(language, 'Please enter a valid email address.', 'कृपया सही ईमेल पता लिखें।'));
      } else if (password.length < 8) {
        setError(text(language, 'Password must be at least 8 characters.', 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।'));
      } else if (password !== confirmPassword) {
        setError(text(language, 'Passwords do not match.', 'दोनों पासवर्ड मेल नहीं खाते।'));
      }
      return;
    }

    const { firstName, lastName } = splitFullName(trimmedName);
    const acceptedAt = new Date().toISOString();

    setSubmitting(true);
    try {
      const { error: signUpError } = await signUp.password({
        emailAddress: email.trim(),
        password,
        ...(firstName ? { firstName } : {}),
        ...(lastName ? { lastName } : {}),
        legalAccepted: true,
        unsafeMetadata: {
          termsAccepted: true,
          termsAcceptedAt: acceptedAt,
          termsVersion: TERMS_VERSION,
          privacyVersion: PRIVACY_VERSION,
        },
      });

      if (signUpError) {
        logClerkDiagnostic('signup.password', {
          status: signUp.status,
          missingFields: signUp.missingFields ?? [],
          unverifiedFields: signUp.unverifiedFields ?? [],
          error: signUpError,
        });
        setError(
          getClerkErrorMessage(
            signUpError,
            text(language, 'Could not create account. Please check your details.', 'खाता नहीं बन सका। अपनी जानकारी जाँचें।'),
          ),
        );
        return;
      }

      await advanceSignUpFlow('details');
    } catch (err) {
      logClerkDiagnostic('signup.password.exception', { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Unable to create account right now. Please try again.', 'अभी खाता नहीं बन सका। फिर कोशिश करें।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmailCode = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (code.trim().length < 4) {
      setError(text(language, 'Please enter the verification code from your email.', 'कृपया ईमेल पर मिला सत्यापन कोड लिखें।'));
      return;
    }

    setSubmitting(true);
    try {
      const { error: verifyError } = await signUp.verifications.verifyEmailCode({
        code: code.trim(),
      });

      if (verifyError) {
        logClerkDiagnostic('signup.verifyEmailCode', {
          status: signUp.status,
          missingFields: signUp.missingFields ?? [],
          unverifiedFields: signUp.unverifiedFields ?? [],
          error: verifyError,
        });
        setError(
          getClerkErrorMessage(
            verifyError,
            text(language, 'That code is invalid or expired.', 'यह कोड गलत या पुराना है।'),
          ),
        );
        return;
      }

      await advanceSignUpFlow('verify-email');
    } catch (err) {
      logClerkDiagnostic('signup.verifyEmailCode.exception', { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Could not verify code. Please try again.', 'कोड सत्यापित नहीं हो सका। फिर कोशिश करें।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhoneSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const normalized = normalizePhoneNumber(phoneNumber);
    if (!normalized) {
      setError(
        text(
          language,
          'Please enter a valid mobile number with country code (for example, +919876543210).',
          'कृपया देश कोड सहित सही मोबाइल नंबर लिखें (जैसे +919876543210)।',
        ),
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error: updateError } = await signUp.update({
        phoneNumber: normalized,
      });

      if (updateError) {
        logClerkDiagnostic('signup.updatePhone', {
          status: signUp.status,
          missingFields: signUp.missingFields ?? [],
          unverifiedFields: signUp.unverifiedFields ?? [],
          error: updateError,
        });
        setError(
          getClerkErrorMessage(
            updateError,
            text(language, 'Could not save phone number. Please check and try again.', 'मोबाइल नंबर सेव नहीं हो सका। जाँचकर फिर कोशिश करें।'),
          ),
        );
        return;
      }

      setPhoneNumber(normalized);
      await advanceSignUpFlow('phone');
    } catch (err) {
      logClerkDiagnostic('signup.updatePhone.exception', { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Unable to save phone number right now. Please try again.', 'अभी मोबाइल नंबर सेव नहीं हो सका। फिर कोशिश करें।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPhoneCode = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (phoneCode.trim().length < 4) {
      setError(text(language, 'Please enter the verification code sent to your phone.', 'कृपया अपने मोबाइल पर आया सत्यापन कोड लिखें।'));
      return;
    }

    setSubmitting(true);
    try {
      const { error: verifyError } = await signUp.verifications.verifyPhoneCode({
        code: phoneCode.trim(),
      });

      if (verifyError) {
        logClerkDiagnostic('signup.verifyPhoneCode', {
          status: signUp.status,
          missingFields: signUp.missingFields ?? [],
          unverifiedFields: signUp.unverifiedFields ?? [],
          error: verifyError,
        });
        setError(
          getClerkErrorMessage(
            verifyError,
            text(language, 'That SMS code is invalid or expired.', 'यह SMS कोड गलत या पुराना है।'),
          ),
        );
        return;
      }

      await advanceSignUpFlow('verify-phone');
    } catch (err) {
      logClerkDiagnostic('signup.verifyPhoneCode.exception', { error: err });
      setError(
        getClerkErrorMessage(
          err,
          text(language, 'Could not verify phone code. Please try again.', 'मोबाइल कोड सत्यापित नहीं हो सका। फिर कोशिश करें।'),
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendEmail = async () => {
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await sendEmailVerification(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendPhone = async () => {
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await sendPhoneVerification(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'verify-email') {
    return (
      <form onSubmit={handleVerifyEmailCode} className="space-y-4" noValidate>
        <div>
          <h2 className="display-title text-xl font-extrabold text-[#163620]">
            {text(language, 'Verify Your Email', 'अपना ईमेल सत्यापित करें')}
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#4b5f4e]">
            {text(
              language,
              `Enter the 6-digit code sent to ${email.trim()}.`,
              `${email.trim()} पर भेजा गया 6 अंकों का कोड लिखें।`,
            )}
          </p>
        </div>

        <FormInputField
          id="ks-verify-code"
          label={text(language, 'Verification Code', 'सत्यापन कोड')}
          value={code}
          onChange={setCode}
          placeholder="123456"
          autoComplete="one-time-code"
          testId="input-signup-code"
        />

        {notice && <NoticeBanner message={notice} />}
        {error && <ErrorBanner message={error} />}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#184126] disabled:opacity-60"
          data-testid="button-verify-submit"
        >
          {busy && <Loader2 size={16} className="animate-spin" />}
          {text(language, 'Verify Email', 'ईमेल सत्यापित करें')}
        </button>

        <div className="flex items-center justify-between pt-0.5 text-xs">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleResendEmail()}
            className="font-semibold text-[#235233] hover:underline underline-offset-4 disabled:opacity-60"
          >
            {text(language, 'Resend code', 'कोड फिर से भेजें')}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void resetSignUp()}
            className="font-medium text-[#4b5f4e] hover:text-[#163620] hover:underline underline-offset-4 disabled:opacity-60"
          >
            {text(language, 'Start over', 'फिर से शुरू करें')}
          </button>
        </div>
      </form>
    );
  }

  if (step === 'phone') {
    return (
      <form onSubmit={handlePhoneSubmit} className="space-y-4" noValidate>
        <div>
          <h2 className="display-title text-xl font-extrabold text-[#163620]">
            {text(language, 'Add Phone Number', 'मोबाइल नंबर जोड़ें')}
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#4b5f4e]">
            {text(
              language,
              'Your account requires a verified mobile number to finish registration.',
              'पंजीकरण पूरा करने के लिए आपका मोबाइल नंबर सत्यापित करना आवश्यक है।',
            )}
          </p>
        </div>

        <FormInputField
          id="ks-signup-phone"
          label={text(language, 'Mobile Number', 'मोबाइल नंबर')}
          type="tel"
          value={phoneNumber}
          onChange={setPhoneNumber}
          placeholder="+919876543210"
          autoComplete="tel"
          testId="input-signup-phone"
        />

        {notice && <NoticeBanner message={notice} />}
        {error && <ErrorBanner message={error} />}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#184126] disabled:opacity-60"
          data-testid="button-phone-submit"
        >
          {busy && <Loader2 size={16} className="animate-spin" />}
          {text(language, 'Send SMS Code', 'SMS कोड भेजें')}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => void resetSignUp()}
          className="block w-full text-center text-xs font-medium text-[#4b5f4e] hover:text-[#163620] hover:underline underline-offset-4 disabled:opacity-60"
        >
          {text(language, 'Start over', 'फिर से शुरू करें')}
        </button>
      </form>
    );
  }

  if (step === 'verify-phone') {
    return (
      <form onSubmit={handleVerifyPhoneCode} className="space-y-4" noValidate>
        <div>
          <h2 className="display-title text-xl font-extrabold text-[#163620]">
            {text(language, 'Verify Your Phone', 'अपना मोबाइल सत्यापित करें')}
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#4b5f4e]">
            {text(
              language,
              `Enter the 6-digit SMS code sent to ${phoneNumber.trim() || 'your phone'}.`,
              `${phoneNumber.trim() || 'आपके मोबाइल'} पर भेजा गया 6 अंकों का SMS कोड लिखें।`,
            )}
          </p>
        </div>

        <FormInputField
          id="ks-verify-phone-code"
          label={text(language, 'SMS Verification Code', 'SMS सत्यापन कोड')}
          value={phoneCode}
          onChange={setPhoneCode}
          placeholder="123456"
          autoComplete="one-time-code"
          testId="input-signup-phone-code"
        />

        {notice && <NoticeBanner message={notice} />}
        {error && <ErrorBanner message={error} />}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#184126] disabled:opacity-60"
          data-testid="button-verify-phone-submit"
        >
          {busy && <Loader2 size={16} className="animate-spin" />}
          {text(language, 'Verify & Create Account', 'सत्यापित करें और खाता बनाएँ')}
        </button>

        <div className="flex items-center justify-between pt-0.5 text-xs">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleResendPhone()}
            className="font-semibold text-[#235233] hover:underline underline-offset-4 disabled:opacity-60"
          >
            {text(language, 'Resend code', 'कोड फिर से भेजें')}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setError(null);
              setNotice(null);
              setStep('phone');
            }}
            className="font-medium text-[#4b5f4e] hover:text-[#163620] hover:underline underline-offset-4 disabled:opacity-60"
          >
            {text(language, 'Change number', 'नंबर बदलें')}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      <div>
        <h2 className="display-title text-xl font-extrabold text-[#163620]">
          {text(language, 'Create Account', 'खाता बनाएँ')}
        </h2>
        <p className="mt-0.5 text-xs text-[#4b5f4e]">
          {text(
            language,
            'Simple registration for better farming guidance.',
            'बेहतर खेती मार्गदर्शन के लिए सरल पंजीकरण।',
          )}
        </p>
      </div>

      <FormInputField
        id="ks-signup-name"
        label={text(language, 'Full Name', 'पूरा नाम')}
        value={fullName}
        onChange={setFullName}
        placeholder={text(language, 'Your full name', 'आपका पूरा नाम')}
        autoComplete="name"
        testId="input-signup-name"
      />

      <FormInputField
        id="ks-signup-email"
        label={text(language, 'Email', 'ईमेल')}
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="name@example.com"
        autoComplete="email"
        testId="input-signup-email"
      />

      <FormInputField
        id="ks-signup-password"
        label={text(language, 'Password', 'पासवर्ड')}
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={setPassword}
        placeholder={text(language, 'Minimum 8 characters', 'कम से कम 8 अक्षर')}
        autoComplete="new-password"
        testId="input-signup-password"
        rightSlot={
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#49614d] hover:bg-[#eaf0e5]"
            aria-label={
              showPassword
                ? text(language, 'Hide password', 'पासवर्ड छिपाएँ')
                : text(language, 'Show password', 'पासवर्ड दिखाएँ')
            }
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        }
      />

      <div>
        <FormInputField
          id="ks-signup-confirm"
          label={text(language, 'Confirm Password', 'पासवर्ड की पुष्टि करें')}
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder={text(language, 'Re-enter your password', 'अपना पासवर्ड फिर लिखें')}
          autoComplete="new-password"
          testId="input-signup-confirm"
        />
        {passwordsMismatch && (
          <p className="mt-1 text-xs font-medium text-[#8a3a28]">
            {text(language, 'Passwords do not match.', 'दोनों पासवर्ड मेल नहीं खाते।')}
          </p>
        )}
      </div>

      {/* Required Terms & Conditions + Privacy Policy Agreement */}
      <label
        htmlFor="ks-signup-terms"
        className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs leading-5 text-[#2d4833]"
      >
        <input
          id="ks-signup-terms"
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[#95ad96] accent-[#1F5030]"
          required
          data-testid="checkbox-terms-accept"
        />
        <span>
          {language === 'hi' ? (
            <>
              मैं{' '}
              <a
                href={`${basePath}/terms`}
                onClick={onOpenPolicy('terms')}
                className="font-semibold text-[#1A4B2C] underline underline-offset-2 hover:text-[#10331d]"
                data-testid="link-signup-terms"
              >
                नियम और शर्तें
              </a>{' '}
              और{' '}
              <a
                href={`${basePath}/privacy-policy`}
                onClick={onOpenPolicy('privacy')}
                className="font-semibold text-[#1A4B2C] underline underline-offset-2 hover:text-[#10331d]"
                data-testid="link-signup-privacy"
              >
                गोपनीयता नीति
              </a>{' '}
              से सहमत हूँ।
            </>
          ) : (
            <>
              I agree to the{' '}
              <a
                href={`${basePath}/terms`}
                onClick={onOpenPolicy('terms')}
                className="font-semibold text-[#1A4B2C] underline underline-offset-2 hover:text-[#10331d]"
                data-testid="link-signup-terms"
              >
                Terms &amp; Conditions
              </a>{' '}
              and{' '}
              <a
                href={`${basePath}/privacy-policy`}
                onClick={onOpenPolicy('privacy')}
                className="font-semibold text-[#1A4B2C] underline underline-offset-2 hover:text-[#10331d]"
                data-testid="link-signup-privacy"
              >
                Privacy Policy
              </a>
              .
            </>
          )}
        </span>
      </label>

      {error && <ErrorBanner message={error} />}

      <button
        type="submit"
        disabled={!isFormValid || busy}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1F5030] px-5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(20,56,33,0.22)] transition-colors hover:bg-[#184126] disabled:cursor-not-allowed disabled:bg-[#7d9882] disabled:shadow-none"
        data-testid="button-signup-submit"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        {busy
          ? text(language, 'Creating account…', 'खाता बन रहा है…')
          : text(language, 'Create Account', 'खाता बनाएँ')}
      </button>

      <p className="pt-1 text-center text-xs text-[#4b5f4e]">
        {text(language, 'Already have an account?', 'पहले से खाता है?')}{' '}
        <button
          type="button"
          onClick={() => onSwitchMode('login')}
          className="font-bold text-[#1F5030] hover:underline underline-offset-4"
        >
          {text(language, 'Login', 'लॉगिन करें')}
        </button>
      </p>
    </form>
  );
}
