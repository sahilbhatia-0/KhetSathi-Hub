import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ClerkProvider, useAuth, useClerk, useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
import {
  Link,
  Redirect,
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Shell } from '@/components/Layout';
import { PageHeading, StatePanel } from '@/components/Shared';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { setAuthTokenGetter } from '@workspace/api-client-react';
import { setApiAuthTokenGetter, text, type Language } from '@/lib/i18n';
import { CropGuidePage } from '@/pages/CropGuidePage';
import { CropProblemHelpPage } from '@/pages/CropProblemHelpPage';
import { HomePage } from '@/pages/HomePage';
import { AboutPage, ContactPage, PrivacyPolicyPage, TermsPage } from '@/pages/InfoPages';
import { MandiPricesPage } from '@/pages/MandiPricesPage';
import { MyFarmPage } from '@/pages/MyFarmPage';
import NotFound from '@/pages/not-found';
import { FarmingTipsPage, SchemesPage } from '@/pages/SchemesAndTipsPages';
import { WeatherPage } from '@/pages/WeatherPage';
import { WelcomePage } from '@/pages/WelcomePage';

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

function normalizeClientEnv(name: string, raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  const duplicatedPrefix = `${name}=`;
  if (value.startsWith(duplicatedPrefix)) {
    value = value.slice(duplicatedPrefix.length).trim();
  }
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value || undefined;
}

const rawClerkPubKey = normalizeClientEnv(
  'VITE_CLERK_PUBLISHABLE_KEY',
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const rawClerkProxyUrl = normalizeClientEnv(
  'VITE_CLERK_PROXY_URL',
  import.meta.env.VITE_CLERK_PROXY_URL,
);
const isValidExplicitClerkKey = Boolean(
  rawClerkPubKey &&
    (rawClerkPubKey.startsWith('pk_test_') || rawClerkPubKey.startsWith('pk_live_')),
);
const clerkPubKey = isValidExplicitClerkKey
  ? rawClerkPubKey
  : rawClerkProxyUrl
    ? publishableKeyFromHost(window.location.hostname, rawClerkPubKey)
    : undefined;
const clerkProxyUrl =
  rawClerkProxyUrl && !clerkPubKey?.startsWith('pk_test_') ? rawClerkProxyUrl : undefined;
const hasClerk = Boolean(clerkPubKey);

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || '/'
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: '#285C3A',
    colorForeground: '#1f3b28',
    colorMutedForeground: '#506353',
    colorDanger: '#a44734',
    colorBackground: '#FFFFFF',
    colorInput: '#FFFFFF',
    colorInputForeground: '#1f3b28',
    colorNeutral: '#71836d',
    fontFamily: '"DM Sans", "Noto Sans Devanagari", sans-serif',
    borderRadius: '0.75rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox:
      'bg-white rounded-2xl w-[420px] max-w-full overflow-hidden border border-[#e3dfc9] shadow-[0_14px_40px_rgba(40,92,58,0.09)]',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-[#F8F7EF] !rounded-none',
    headerTitle: '!text-[#285C3A] font-extrabold',
    headerSubtitle: '!text-[#506353]',
    socialButtonsBlockButtonText: '!text-[#285C3A]',
    formFieldLabel: '!text-[#285C3A] font-semibold',
    footerActionLink: '!text-[#285C3A] font-bold',
    footerActionText: '!text-[#506353]',
    dividerText: '!text-[#506353]',
    identityPreviewEditButton: '!text-[#285C3A]',
    formFieldSuccessText: '!text-[#285C3A]',
    alertText: '!text-[#4d604d]',
    logoBox: 'mx-auto',
    logoImage: 'rounded-xl',
    socialButtonsBlockButton: 'border-[#d6dec8] bg-white rounded-xl',
    formButtonPrimary: 'bg-[#285C3A] hover:bg-[#1f4a2e] !text-white rounded-xl min-h-11',
    formFieldInput: 'bg-white border-[#d7d4c5] !text-[#1f3b28] rounded-xl shadow-none min-h-11',
    footerAction: 'text-[#506353]',
    dividerLine: 'bg-[#e5e2d5]',
    alert: 'bg-[#fdf6df] border-[#e6d8b1]',
    otpCodeFieldInput: 'border-[#d7d4c5] text-[#1f3b28]',
    formFieldRow: 'text-[#285C3A]',
    main: 'text-[#1f3b28]',
  },
};

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function ProtectedRoute({
  children,
  language,
  redirectTo = '/',
}: {
  children: ReactNode;
  language: Language;
  redirectTo?: string;
}) {
  if (!hasClerk) {
    return <>{children}</>;
  }
  return (
    <ClerkProtectedGate language={language} redirectTo={redirectTo}>
      {children}
    </ClerkProtectedGate>
  );
}

function ClerkProtectedGate({
  children,
  language,
  redirectTo,
}: {
  children: ReactNode;
  language: Language;
  redirectTo: string;
}) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F8F7EF] px-4">
        <div className="w-full max-w-sm">
          <StatePanel
            kind="loading"
            message={text(language, 'Opening KhetSathi…', 'खेतसाथी खुल रहा है…')}
            language={language}
          />
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Redirect to={redirectTo} />;
  }

  return <>{children}</>;
}

function RootEntryRoute({
  language,
  setLanguage,
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
}) {
  if (!hasClerk) {
    return <WelcomePage language={language} setLanguage={setLanguage} hasClerk={false} />;
  }
  return <ClerkRootEntry language={language} setLanguage={setLanguage} />;
}

function ClerkRootEntry({
  language,
  setLanguage,
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
}) {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();

  if (!isLoaded) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F8F7EF] px-4">
        <div className="w-full max-w-sm">
          <StatePanel
            kind="loading"
            message={text(language, 'Preparing your KhetSathi workspace…', 'आपका खेतसाथी तैयार हो रहा है…')}
            language={language}
          />
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <WelcomePage language={language} setLanguage={setLanguage} hasClerk={true} />;
  }

  const farmerName = user?.firstName?.trim() || undefined;

  return (
    <Shell language={language} setLanguage={setLanguage} hasClerk={true}>
      <HomePage language={language} farmerName={farmerName} />
    </Shell>
  );
}

function RedirectIfSignedIn({ children }: { children: ReactNode }) {
  if (!hasClerk) {
    return <>{children}</>;
  }
  return <ClerkRedirectIfSignedIn>{children}</ClerkRedirectIfSignedIn>;
}

function ClerkRedirectIfSignedIn({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (isLoaded && isSignedIn) {
    return <Redirect to="/" />;
  }
  return <>{children}</>;
}

function Router({
  language,
  changeLanguage,
}: {
  language: Language;
  changeLanguage: (lang: Language) => void;
}) {
  const wrap = (node: ReactNode) => (
    <Shell language={language} setLanguage={changeLanguage} hasClerk={hasClerk}>
      {node}
    </Shell>
  );

  const protect = (node: ReactNode, redirectTo = '/') => (
    <ProtectedRoute language={language} redirectTo={redirectTo}>
      {wrap(node)}
    </ProtectedRoute>
  );

  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/sign-in/*?">
          <RedirectIfSignedIn>
            <WelcomePage
              language={language}
              setLanguage={changeLanguage}
              hasClerk={hasClerk}
              initialMode="login"
            />
          </RedirectIfSignedIn>
        </Route>
        <Route path="/sign-up/*?">
          <RedirectIfSignedIn>
            <WelcomePage
              language={language}
              setLanguage={changeLanguage}
              hasClerk={hasClerk}
              initialMode="signup"
            />
          </RedirectIfSignedIn>
        </Route>

        <Route path="/">
          <RootEntryRoute language={language} setLanguage={changeLanguage} />
        </Route>

        {/* Protected Farmer Dashboard Pages (require authentication when Clerk is configured) */}
        <Route path="/crop-guide">{protect(<CropGuidePage language={language} />)}</Route>
        <Route path="/weather">{protect(<WeatherPage language={language} />)}</Route>
        <Route path="/mandi-prices">{protect(<MandiPricesPage language={language} />)}</Route>
        <Route path="/crop-problems">{protect(<CropProblemHelpPage language={language} />)}</Route>
        <Route path="/my-farm">{protect(<MyFarmPage language={language} />)}</Route>
        <Route path="/schemes">{protect(<SchemesPage language={language} />)}</Route>
        <Route path="/tips">{protect(<FarmingTipsPage language={language} />)}</Route>
        <Route path="/account">{protect(<AccountPage language={language} />, '/sign-in')}</Route>

        {/* Informational & Policy Pages (accessible anytime) */}
        <Route path="/about">{wrap(<AboutPage language={language} />)}</Route>
        <Route path="/privacy-policy">{wrap(<PrivacyPolicyPage language={language} />)}</Route>
        <Route path="/terms">{wrap(<TermsPage language={language} />)}</Route>
        <Route path="/contact">{wrap(<ContactPage language={language} />)}</Route>

        <Route>{wrap(<NotFound language={language} />)}</Route>
      </Switch>
    </RoutedErrorBoundary>
  );
}


function AccountPage({ language }: { language: Language }) {
  if (!hasClerk) {
    return <Redirect to="/" />;
  }
  return <ClerkAccountPage language={language} />;
}

function ClerkAccountPage({ language }: { language: Language }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut, openUserProfile } = useClerk();

  if (!isLoaded) {
    return (
      <div className="page-wrap">
        <StatePanel
          kind="loading"
          message={text(language, 'Loading your account…', 'आपका खाता लोड हो रहा है…')}
          language={language}
        />
      </div>
    );
  }

  if (!isSignedIn || !user) {
    return <Redirect to="/sign-in" />;
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
  const email = user.primaryEmailAddress?.emailAddress;

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Your Profile', 'आपकी प्रोफ़ाइल')}
        title={text(language, 'My Account', 'मेरा खाता')}
        description={text(
          language,
          'Manage your KhetSathi profile, password, or logout securely.',
          'अपनी खेतसाथी प्रोफ़ाइल और पासवर्ड संभालें या सुरक्षित लॉगआउट करें।',
        )}
      />
      <section className="soft-card mx-auto max-w-xl rounded-2xl p-6" data-testid="account-profile">
        <div className="flex items-center gap-4">
          {user.imageUrl ? (
            <img
              src={user.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-full object-cover border border-[#e3dfc8]"
            />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#edf4e7] text-xl font-bold text-[#285C3A]">
              {(fullName || email || 'K').charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <h2 className="text-lg font-bold text-[#285C3A]">
              {fullName || text(language, 'KhetSathi Farmer', 'खेतसाथी किसान')}
            </h2>
            {email && <p className="mt-0.5 text-sm text-[#506353]">{email}</p>}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => openUserProfile()}
            className="secondary-btn inline-flex min-h-11 items-center justify-center"
          >
            {text(language, 'Manage Profile', 'प्रोफ़ाइल बदलें')}
          </button>
          <button
            type="button"
            onClick={() => void signOut({ redirectUrl: basePath ? `${basePath}/` : '/' })}
            className="primary-btn inline-flex min-h-11 items-center justify-center gap-2"
            data-testid="button-sign-out"
          >
            <LogOut size={16} />
            {text(language, 'Logout', 'लॉगआउट')}
          </button>
        </div>
      </section>
    </div>
  );
}

function ClerkApiTokenBridge() {
  const { getToken, isSignedIn } = useAuth();

  useLayoutEffect(() => {
    const getter = isSignedIn ? () => getToken() : null;
    setAuthTokenGetter(getter);
    setApiAuthTokenGetter(getter);
    return () => {
      setAuthTokenGetter(null);
      setApiAuthTokenGetter(null);
    };
  }, [getToken, isSignedIn]);

  return null;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const currentQueryClient = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (previousUserId.current !== undefined && previousUserId.current !== userId) {
        currentQueryClient.clear();
      }
      previousUserId.current = userId;
    });
    return unsubscribe;
  }, [addListener, currentQueryClient]);

  return null;
}

function AppProviders({
  children,
  language,
}: {
  children: ReactNode;
  language: Language;
}) {
  const [, setLocation] = useLocation();

  if (!hasClerk || !clerkPubKey) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      afterSignOutUrl={basePath ? `${basePath}/` : '/'}
      localization={{
        signIn: {
          start: {
            title: language === 'hi' ? 'खेतसाथी में लॉगिन करें' : 'Welcome back to KhetSathi',
            subtitle:
              language === 'hi'
                ? 'अपने खाते में प्रवेश करने के लिए साइन इन करें'
                : 'Sign in to open your farming dashboard',
          },
        },
        signUp: {
          start: {
            title: language === 'hi' ? 'खेतसाथी खाता बनाएँ' : 'Create your KhetSathi account',
            subtitle:
              language === 'hi'
                ? 'आपकी खेती जानकारी के लिए एक सरल मंच'
                : 'A simple place for your farming guidance',
          },
        },
      }}
      routerPush={(to) => {
        setLocation(stripBase(to));
      }}
      routerReplace={(to) => {
        setLocation(stripBase(to), { replace: true });
      }}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkApiTokenBridge />
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem('khetsathi-language') === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const changeLanguage = (next: Language) => {
    try {
      localStorage.setItem('khetsathi-language', next);
    } catch {
      // Ignore storage failures in restricted browser contexts
    }
    setLanguage(next);
  };

  return (
    <WouterRouter base={basePath}>
      <AppProviders language={language}>
        <Router language={language} changeLanguage={changeLanguage} />
      </AppProviders>
    </WouterRouter>
  );
}

export default App;
