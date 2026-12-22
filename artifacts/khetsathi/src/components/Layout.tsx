import { type ReactNode, useState } from 'react';
import { Show, useClerk } from '@clerk/react';
import {
  BarChart3,
  CloudSun,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  Sprout,
  Tractor,
  User,
  X,
} from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { text, type Language } from '@/lib/i18n';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

export function AuthShow({
  when,
  hasClerk,
  children,
}: {
  when: 'signed-in' | 'signed-out';
  hasClerk: boolean;
  children: ReactNode;
}) {
  if (!hasClerk) {
    return when === 'signed-out' ? <>{children}</> : null;
  }
  return <Show when={when}>{children}</Show>;
}

const mainNavItems = [
  { href: '/', en: 'Home', hi: 'होम', icon: Home },
  { href: '/crop-guide', en: 'Crop Guide', hi: 'फसल गाइड', icon: Sprout },
  { href: '/crop-problems', en: 'Crop Help', hi: 'फसल मदद', icon: HelpCircle },
  { href: '/weather', en: 'Weather', hi: 'मौसम', icon: CloudSun },
  { href: '/mandi-prices', en: 'Mandi Prices', hi: 'मंडी भाव', icon: BarChart3 },
  { href: '/my-farm', en: 'My Farm', hi: 'मेरा खेत', icon: Tractor },
];

const mobileBottomItems = [
  mainNavItems[0],
  mainNavItems[1],
  mainNavItems[3],
  mainNavItems[4],
  mainNavItems[5],
];

function LogoutButton({
  language,
  className,
  onDone,
  testId = 'button-logout',
}: {
  language: Language;
  className?: string;
  onDone?: () => void;
  testId?: string;
}) {
  const { signOut } = useClerk();

  return (
    <button
      type="button"
      onClick={() => {
        onDone?.();
        void signOut({ redirectUrl: basePath ? `${basePath}/` : '/' });
      }}
      className={className}
      data-testid={testId}
    >
      <LogOut size={16} />
      <span>{text(language, 'Logout', 'लॉगआउट')}</span>
    </button>
  );
}

export function Shell({
  children,
  language,
  setLanguage,
  hasClerk,
}: {
  children: ReactNode;
  language: Language;
  setLanguage: (language: Language) => void;
  hasClerk: boolean;
}) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell flex min-h-dvh flex-col">
      <header className="topbar sticky top-0 z-30">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-3 px-4 md:h-16 md:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg shrink-0"
            data-testid="link-home-brand"
          >
            <span className="brand-mark flex h-8 w-8 items-center justify-center rounded-lg">
              <Sprout size={18} strokeWidth={2.2} />
            </span>
            <span className="text-base font-extrabold tracking-tight text-[#285C3A] whitespace-nowrap">
              KhetSathi
            </span>
          </Link>

          <AuthShow when="signed-in" hasClerk={hasClerk}>
            <nav
              className="hidden lg:flex items-center gap-1"
              aria-label="Main navigation"
            >
              {mainNavItems.map(({ href, en, hi }) => {
                const active = location === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`nav-link flex min-h-10 items-center rounded-lg px-2.5 text-[13.5px] font-semibold whitespace-nowrap shrink-0 ${
                      active ? 'text-[#285C3A] bg-[#edf4e7]' : ''
                    }`}
                    data-testid={`link-nav-${href.slice(1) || 'home'}`}
                  >
                    {text(language, en, hi)}
                  </Link>
                );
              })}
            </nav>
          </AuthShow>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="min-h-10 rounded-lg border border-[#d6dec8] bg-[#f4f7ec] px-3 text-xs font-bold text-[#285C3A] hover:bg-[#e8efe0] transition-colors whitespace-nowrap shrink-0 sm:text-sm"
              aria-label={
                language === 'en'
                  ? 'Switch language to Hindi'
                  : 'Switch language to English'
              }
              data-testid="button-language-toggle"
            >
              {language === 'en' ? 'हिन्दी' : 'English'}
            </button>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <AuthShow when="signed-out" hasClerk={hasClerk}>
                <Link
                  href="/sign-in"
                  className="secondary-btn inline-flex min-h-10 items-center px-3.5 text-sm whitespace-nowrap"
                  data-testid="link-sign-in"
                >
                  {text(language, 'Login', 'लॉगिन')}
                </Link>
                <Link
                  href="/sign-up"
                  className="primary-btn inline-flex min-h-10 items-center px-3.5 text-sm whitespace-nowrap"
                  data-testid="link-sign-up"
                >
                  {text(language, 'Create Account', 'खाता बनाएँ')}
                </Link>
              </AuthShow>

              <AuthShow when="signed-in" hasClerk={hasClerk}>
                <Link
                  href="/account"
                  className="secondary-btn inline-flex min-h-10 items-center gap-1.5 px-3 text-sm whitespace-nowrap"
                  data-testid="link-account"
                >
                  <User size={15} />
                  <span>{text(language, 'Account', 'खाता')}</span>
                </Link>
                <LogoutButton
                  language={language}
                  className="primary-btn inline-flex min-h-10 items-center gap-1.5 px-3.5 text-sm whitespace-nowrap"
                />
              </AuthShow>
            </div>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e2decb] bg-white text-[#285C3A] lg:hidden"
              data-testid="button-menu"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            className="border-t border-[#e5e1d2] bg-white px-4 py-3 lg:hidden"
            aria-label="Mobile navigation"
          >
            <AuthShow when="signed-in" hasClerk={hasClerk}>
              <div className="grid gap-1 sm:grid-cols-2">
                {[
                  ...mainNavItems,
                  { href: '/schemes', en: 'Government Schemes', hi: 'सरकारी योजनाएँ', icon: Sprout },
                  { href: '/tips', en: 'Farming Tips', hi: 'खेती सुझाव', icon: Sprout },
                  { href: '/about', en: 'About Us', hi: 'हमारे बारे में', icon: Home },
                  { href: '/contact', en: 'Contact Us', hi: 'संपर्क करें', icon: Home },
                ].map(({ href, en, hi }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={location === href ? 'page' : undefined}
                    className={`nav-link flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold ${
                      location === href ? 'text-[#285C3A] bg-[#edf4e7]' : ''
                    }`}
                  >
                    {text(language, en, hi)}
                  </Link>
                ))}
              </div>
            </AuthShow>

            <AuthShow when="signed-out" hasClerk={hasClerk}>
              <div className="grid gap-1 sm:grid-cols-2">
                {[
                  { href: '/', en: 'Welcome', hi: 'स्वागत पृष्ठ' },
                  { href: '/about', en: 'About Us', hi: 'हमारे बारे में' },
                  { href: '/contact', en: 'Contact Us', hi: 'संपर्क करें' },
                  { href: '/privacy-policy', en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
                  { href: '/terms', en: 'Terms & Conditions', hi: 'नियम और शर्तें' },
                ].map(({ href, en, hi }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="nav-link flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold"
                  >
                    {text(language, en, hi)}
                  </Link>
                ))}
              </div>
            </AuthShow>

            <div className="mt-3 border-t border-[#e5e1d2] pt-3 flex flex-wrap gap-2">
              <AuthShow when="signed-out" hasClerk={hasClerk}>
                <Link
                  href="/sign-in"
                  onClick={() => setMenuOpen(false)}
                  className="secondary-btn inline-flex min-h-11 flex-1 items-center justify-center text-sm"
                  data-testid="mobile-link-sign-in"
                >
                  {text(language, 'Login', 'लॉगिन करें')}
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMenuOpen(false)}
                  className="primary-btn inline-flex min-h-11 flex-1 items-center justify-center text-sm"
                  data-testid="mobile-link-sign-up"
                >
                  {text(language, 'Create Account', 'खाता बनाएँ')}
                </Link>
              </AuthShow>
              <AuthShow when="signed-in" hasClerk={hasClerk}>
                <Link
                  href="/account"
                  onClick={() => setMenuOpen(false)}
                  className="secondary-btn inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 text-sm"
                  data-testid="mobile-link-account"
                >
                  <User size={15} />
                  {text(language, 'My Account', 'मेरा खाता')}
                </Link>
                <LogoutButton
                  language={language}
                  onDone={() => setMenuOpen(false)}
                  testId="mobile-button-logout"
                  className="primary-btn inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 text-sm"
                />
              </AuthShow>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#e4e0d0] bg-[#f2efe2] text-[#455646]">
        <div className="mx-auto max-w-[1120px] px-5 py-8 md:px-6">
          <div className="grid gap-8 md:grid-cols-[1.35fr_1fr_1fr]">
            <div>
              <Link href="/" className="inline-flex items-center gap-2">
                <span className="brand-mark flex h-8 w-8 items-center justify-center rounded-lg">
                  <Sprout size={18} strokeWidth={2.2} />
                </span>
                <span className="text-base font-extrabold tracking-tight text-[#285C3A]">
                  KhetSathi
                </span>
              </Link>
              <p className="mt-2.5 max-w-sm text-sm leading-6 text-[#506353]">
                {text(
                  language,
                  'Your farming companion. Simple crop guidance, live weather, mandi prices, and field tips for Indian farmers.',
                  'आपका खेती साथी। भारतीय किसानों के लिए सरल फसल गाइड, ताज़ा मौसम, मंडी भाव और खेती सुझाव।',
                )}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#5e8446]">
                {text(language, 'Farming Services', 'खेती सेवाएँ')}
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {[
                  { href: '/', en: 'Home', hi: 'होम' },
                  { href: '/crop-guide', en: 'Crop Guide', hi: 'फसल गाइड' },
                  { href: '/crop-problems', en: 'Crop Problem Help', hi: 'फसल समस्या मदद' },
                  { href: '/weather', en: 'Weather', hi: 'मौसम' },
                  { href: '/mandi-prices', en: 'Mandi Prices', hi: 'मंडी भाव' },
                  { href: '/my-farm', en: 'My Farm', hi: 'मेरा खेत' },
                ].map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="quiet-link font-medium">
                      {text(language, item.en, item.hi)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#5e8446]">
                {text(language, 'Information & Policies', 'जानकारी और नीतियाँ')}
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {[
                  { href: '/schemes', en: 'Government Schemes', hi: 'सरकारी योजनाएँ' },
                  { href: '/tips', en: 'Farming Tips', hi: 'खेती सुझाव' },
                  { href: '/about', en: 'About Us', hi: 'हमारे बारे में' },
                  { href: '/contact', en: 'Contact Us', hi: 'संपर्क करें' },
                  { href: '/privacy-policy', en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
                  { href: '/terms', en: 'Terms & Conditions', hi: 'नियम और शर्तें' },
                ].map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="quiet-link font-medium">
                      {text(language, item.en, item.hi)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-7 border-t border-[#e0dbc8] pt-5 flex flex-col gap-2 text-xs text-[#647364] sm:flex-row sm:items-center sm:justify-between">
            <p>
              {text(
                language,
                'KhetSathi — Informational support for Indian farmers. Verify treatments with your nearest Krishi Vigyan Kendra (KVK).',
                'KhetSathi — भारतीय किसानों के लिए जानकारीपूर्ण सहायता। किसी भी उपचार की पुष्टि नज़दीकी कृषि विज्ञान केंद्र (KVK) से करें।',
              )}
            </p>
            <p className="whitespace-nowrap">© {new Date().getFullYear()} KhetSathi</p>
          </div>
        </div>
      </footer>

      <AuthShow when="signed-in" hasClerk={hasClerk}>
        <div className="h-14 md:hidden" aria-hidden="true" />
        <nav
          className="bottom-nav fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[#e2ddc8] bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur-md md:hidden"
          aria-label="Mobile quick navigation"
        >
          {mobileBottomItems.map(({ href, en, hi, icon: Icon }) => {
            const active = location === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg text-[10.5px] font-semibold ${
                  active ? 'text-[#285C3A]' : 'text-[#6a786a]'
                }`}
                data-testid={`mobile-link-${href.slice(1) || 'home'}`}
              >
                <Icon size={18} strokeWidth={active ? 2.4 : 1.8} />
                <span className="truncate max-w-full px-1">{text(language, en, hi)}</span>
              </Link>
            );
          })}
        </nav>
      </AuthShow>
    </div>
  );
}
