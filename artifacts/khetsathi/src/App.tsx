import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { ClerkProvider, Show, SignIn, SignUp, useClerk, useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import {
  getGetCropAdviceMutationKey,
  getHealthCheckQueryKey,
  getGetWeatherQueryKey,
  getListCropGuidesQueryKey,
  getSearchMandiPricesQueryKey,
  useGetCropAdvice,
  useGetWeather,
  useHealthCheck,
  useListCropGuides,
  useSearchMandiPrices,
} from '@workspace/api-client-react';
import type { CropAdvice, CropGuide, WeatherReport } from '@workspace/api-client-react';
import { ArrowRight, CloudSun, Droplets, Leaf, MapPin, Menu, Search, Sprout, Wind, X, Sun, CloudRain, CircleAlert, LoaderCircle, BarChart3 } from 'lucide-react';
import {
  Link,
  Redirect,
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || '/'
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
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
    colorPrimary: '#317349',
    colorForeground: '#28422f',
    colorMutedForeground: '#687868',
    colorDanger: '#a44734',
    colorBackground: '#fffdf5',
    colorInput: '#fffefa',
    colorInputForeground: '#273d2f',
    colorNeutral: '#71836d',
    fontFamily: '"DM Sans", "Noto Sans Devanagari", sans-serif',
    borderRadius: '1rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox: 'bg-[#fffdf5] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-[0_18px_55px_rgba(54,74,46,0.12)]',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: '!text-[#24452e] font-bold',
    headerSubtitle: '!text-[#607260]',
    socialButtonsBlockButtonText: '!text-[#304c35]',
    formFieldLabel: '!text-[#35523b]',
    footerActionLink: '!text-[#2f6a41] font-bold',
    footerActionText: '!text-[#6b776a]',
    dividerText: '!text-[#697669]',
    identityPreviewEditButton: '!text-[#2f6a41]',
    formFieldSuccessText: '!text-[#2f6a41]',
    alertText: '!text-[#4d604d]',
    logoBox: 'mx-auto',
    logoImage: 'rounded-xl',
    socialButtonsBlockButton: 'border-[#d9dfcf] bg-[#fffefa] rounded-xl',
    formButtonPrimary: 'bg-[#317349] hover:bg-[#285f3d] !text-white rounded-xl',
    formFieldInput: 'bg-[#fffefa] border-[#d9dfcf] !text-[#293c2c] rounded-xl shadow-none',
    footerAction: 'text-[#6b776a]',
    dividerLine: 'bg-[#e5e3d8]',
    alert: 'bg-[#fbf3df] border-[#ead8b5]',
    otpCodeFieldInput: 'border-[#d9dfcf] text-[#293c2c]',
    formFieldRow: 'text-[#35523b]',
    main: 'text-[#28422f]',
  },
};

type Language = 'en' | 'hi';
const navItems = [
  { href: '/', en: 'Today', hi: 'आज', icon: Sun },
  { href: '/crop-guide', en: 'Crop guide', hi: 'फसल गाइड', icon: Sprout },
  { href: '/weather', en: 'Weather', hi: 'मौसम', icon: CloudSun },
  { href: '/crop-problems', en: 'Crop help', hi: 'फसल सहायता', icon: Leaf },
  { href: '/mandi-prices', en: 'Mandi prices', hi: 'मंडी भाव', icon: BarChart3 },
];
const text = (language: Language, en: string, hi: string) => language === 'hi' ? hi : en;

function Shell({ children, language, setLanguage }: { children: ReactNode; language: Language; setLanguage: (language: Language) => void }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="app-shell">
    <header className="topbar sticky top-0 z-30">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 md:px-8">
        <Link href="/" className="flex items-center gap-3 rounded-xl" data-testid="link-home-brand">
          <span className="brand-mark flex h-10 w-10 items-center justify-center rounded-[14px]"><Sprout size={23} strokeWidth={2.2} /></span>
          <span className="leading-tight"><span className="block font-bold tracking-tight text-[#25452f]">KhetSathi</span><span className="text-[11px] text-[#78836f]">खेती का साथी</span></span>
        </Link>
        <nav className="desktop-nav flex items-center gap-1" aria-label="Main navigation">
          {navItems.map(({ href, en, hi, icon: Icon }) => <Link key={href} href={href} aria-current={location === href ? 'page' : undefined} className="nav-link flex min-h-11 items-center gap-2 rounded-xl px-3 text-[13px] font-semibold" data-testid={`link-nav-${href.slice(1) || 'home'}`}><Icon size={16} />{text(language, en, hi)}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <Show when="signed-out">
              <Link href="/sign-in" className="nav-link flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold" data-testid="link-sign-in">{text(language, 'Sign in', 'साइन इन')}</Link>
              <Link href="/sign-up" className="primary-btn inline-flex min-h-11 items-center" data-testid="link-sign-up">{text(language, 'Create account', 'खाता बनाएँ')}</Link>
            </Show>
            <Show when="signed-in">
              <Link href="/account" className="primary-btn inline-flex min-h-11 items-center" data-testid="link-account">{text(language, 'My account', 'मेरा खाता')}</Link>
            </Show>
          </div>
          <button type="button" onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')} className="min-h-11 rounded-full border border-[#d8ddca] bg-[#f1f4e9] px-4 text-sm font-bold text-[#31563a]" aria-label={language === 'en' ? 'Switch language to Hindi' : 'Switch language to English'} data-testid="button-language-toggle">{language === 'en' ? 'हिन्दी' : 'English'}</button>
          <button type="button" aria-label="Open navigation" onClick={() => setMenuOpen(!menuOpen)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#e4e0d2] md:hidden" data-testid="button-menu">{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
      </div>
      {menuOpen && <nav className="border-t border-[#e5e1d2] bg-[#faf9ef] px-4 py-2 md:hidden" aria-label="Mobile navigation">{navItems.map(({ href, en, hi, icon: Icon }) => <Link onClick={() => setMenuOpen(false)} key={href} href={href} aria-current={location === href ? 'page' : undefined} className="nav-link flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold"><Icon size={18} />{text(language, en, hi)}</Link>)}<div className="mt-2 border-t border-[#e5e1d2] pt-2"><Show when="signed-out"><Link onClick={() => setMenuOpen(false)} href="/sign-in" className="nav-link flex min-h-12 items-center rounded-xl px-3 text-sm font-semibold" data-testid="mobile-link-sign-in">{text(language, 'Sign in', 'साइन इन')}</Link><Link onClick={() => setMenuOpen(false)} href="/sign-up" className="primary-btn mt-1 flex min-h-11 items-center justify-center" data-testid="mobile-link-sign-up">{text(language, 'Create account', 'खाता बनाएँ')}</Link></Show><Show when="signed-in"><Link onClick={() => setMenuOpen(false)} href="/account" className="nav-link flex min-h-12 items-center rounded-xl px-3 text-sm font-semibold" data-testid="mobile-link-account">{text(language, 'My account', 'मेरा खाता')}</Link></Show></div></nav>}
    </header>
    <main>{children}</main>
    <nav className="bottom-nav fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[#e4dfce] bg-[#faf9ef]/95 px-1 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-md" aria-label="Primary navigation">
      {navItems.map(({ href, en, hi, icon: Icon }) => <Link key={href} href={href} aria-current={location === href ? 'page' : undefined} className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold ${location === href ? 'text-[#285f3d]' : 'text-[#778073]'}`} data-testid={`mobile-link-${href.slice(1) || 'home'}`}><Icon size={19} strokeWidth={location === href ? 2.4 : 1.8} /><span>{text(language, en, hi)}</span></Link>)}
    </nav>
  </div>;
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <div className="mb-8 page-enter"><p className="eyebrow mb-3">{eyebrow}</p><h1 className="display-title text-[38px] font-extrabold text-[#24452e] md:text-[52px]">{title}</h1>{description && <p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#697568]">{description}</p>}</div>;
}

function StatePanel({ kind, message, retry }: { kind: 'loading' | 'error' | 'empty'; message: string; retry?: () => void }) {
  return <div role={kind === 'error' ? 'alert' : 'status'} className="soft-card flex min-h-40 flex-col items-center justify-center rounded-2xl px-6 py-8 text-center">
    {kind === 'loading' ? <LoaderCircle className="mb-3 animate-spin text-[#39724a]" size={25} /> : kind === 'error' ? <CircleAlert className="mb-3 text-[#b96a4f]" size={25} /> : <Leaf className="mb-3 text-[#728764]" size={25} />}
    <p className="text-sm leading-6 text-[#657065]">{message}</p>
    {kind === 'error' && retry && <button onClick={retry} className="quiet-link mt-3 min-h-11 px-3 text-sm font-bold" data-testid="button-retry">Try again / फिर कोशिश करें</button>}
  </div>;
}

function Home({ language }: { language: Language }) {
  useHealthCheck({ query: { queryKey: getHealthCheckQueryKey() } });
  const guides = useListCropGuides({ query: { queryKey: getListCropGuidesQueryKey() } });
  const [city, setCity] = useState('');
  const [searchedCity, setSearchedCity] = useState('');
  const weather = useGetWeather({ location: searchedCity || 'Delhi' }, { query: { enabled: !!searchedCity, queryKey: getGetWeatherQueryKey({ location: searchedCity || 'Delhi' }) } });
  const submitWeather = (event: FormEvent) => { event.preventDefault(); if (city.trim().length >= 2) setSearchedCity(city.trim()); };
  const crops = (guides.data ?? []).slice(0, 3);
  return <div className="page-wrap page-enter">
    <section className="sun-wash relative isolate overflow-hidden rounded-[28px] px-6 py-9 md:px-12 md:py-12">
      <svg className="hero-farm-art -z-10" viewBox="0 0 700 470" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Green crop rows beneath a golden morning sun">
        <defs>
          <linearGradient id="morning-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efd078" stopOpacity=".45" /><stop offset="1" stopColor="#f4e9bb" stopOpacity=".05" /></linearGradient>
          <linearGradient id="field-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ba66b" /><stop offset="1" stopColor="#5f8652" /></linearGradient>
          <linearGradient id="field-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#527c46" /><stop offset="1" stopColor="#315f3b" /></linearGradient>
          <radialGradient id="sun-glow"><stop offset="0" stopColor="#fff2b7" stopOpacity=".9" /><stop offset="1" stopColor="#f3c75f" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="700" height="470" fill="url(#morning-sky)" />
        <circle cx="500" cy="135" r="150" fill="url(#sun-glow)" />
        <circle cx="500" cy="135" r="54" fill="#f5cf70" opacity=".92" />
        <path d="M0 267 Q135 211 260 254 T505 236 T700 248 V470 H0Z" fill="#aec184" opacity=".8" />
        <path d="M0 300 Q155 245 300 282 T560 268 T700 279 V470 H0Z" fill="url(#field-back)" />
        <path d="M0 344 Q160 292 325 322 T585 309 T700 320 V470 H0Z" fill="url(#field-front)" />
        <g fill="none" stroke="#c3cf91" strokeWidth="3" opacity=".72">
          <path d="M350 316 Q240 365 64 470" /><path d="M350 316 Q275 367 176 470" />
          <path d="M350 316 Q318 374 282 470" /><path d="M350 316 Q380 375 410 470" />
          <path d="M350 316 Q450 365 536 470" /><path d="M350 316 Q510 355 668 470" />
          <path d="M350 316 Q185 341 0 405" /><path d="M350 316 Q500 339 700 398" />
        </g>
        <g fill="#315f3b" opacity=".75">
          <path d="M115 306q-3-26 10-43 14 18 8 40l-8 13z" /><path d="M146 294q-2-24 11-40 13 17 7 38l-9 12z" />
          <path d="M614 296q-2-26 11-44 14 18 7 42l-9 12z" /><path d="M646 300q-2-22 10-38 13 17 7 36l-9 11z" />
        </g>
      </svg>
      <div className="relative z-10 max-w-[630px]">
        <p className="eyebrow mb-4 text-[#4a6748]">{text(language, 'A little help for every growing day', 'खेती के हर दिन का साथी')}</p>
        <h1 className="display-title max-w-[590px] text-[39px] font-extrabold text-[#24452e] md:text-[60px]">{text(language, 'Better Farming, Brighter Tomorrow.', 'बेहतर खेती, उज्ज्वल कल।')}</h1>
        <p className="mt-4 max-w-[490px] text-[15px] leading-7 text-[#546451]">{text(language, 'Your simple companion for everyday farming information.', 'रोज़मर्रा की खेती की जानकारी के लिए आपका सरल साथी।')}</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link href="/crop-guide" className="primary-btn inline-flex items-center gap-2" data-testid="link-explore-crops">{text(language, 'Explore crop guides', 'फसल गाइड देखें')}<ArrowRight size={17} /></Link><Link href="/weather" className="secondary-btn inline-flex items-center gap-2" data-testid="link-check-weather"><CloudSun size={17} />{text(language, 'Check weather', 'मौसम देखें')}</Link></div>
      </div>
      <div className="relative z-10 mt-8 max-w-[520px] rounded-2xl border border-white/60 bg-[#fffdf1]/75 p-4 backdrop-blur-sm md:absolute md:bottom-8 md:right-8 md:mt-0 md:w-[330px]">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#31583b]"><MapPin size={16} />{text(language, 'Weather near you', 'आपके शहर का मौसम')}</div>
        <form onSubmit={submitWeather} className="flex gap-2"><input value={city} onChange={e => setCity(e.target.value)} className="field min-h-11" placeholder={text(language, 'Enter your city', 'अपने शहर का नाम लिखें')} aria-label="City for weather" data-testid="input-home-city" /><button className="primary-btn min-h-11 px-4" type="submit" aria-label="Search weather" data-testid="button-home-weather"><Search size={18} /></button></form>
        {searchedCity && <div className="mt-3" data-testid="weather-home-result">{weather.isLoading ? <p className="text-sm text-[#657065]">{text(language, 'Finding your forecast…', 'मौसम देखा जा रहा है…')}</p> : weather.isError ? <p className="text-sm text-[#8e5345]">{text(language, 'Weather is unavailable right now. Try again shortly.', 'अभी मौसम की जानकारी उपलब्ध नहीं है। थोड़ी देर बाद कोशिश करें।')}</p> : weather.data && <div className="flex items-center justify-between text-sm"><span className="font-semibold text-[#24452e]">{weather.data.location} · {language === 'hi' ? weather.data.conditionHindi : weather.data.conditionEnglish}</span><strong className="text-lg text-[#24452e]">{Math.round(weather.data.temperatureCelsius)}°C</strong></div>}</div>}
      </div>
    </section>
    <div className="mt-9 grid gap-7 md:grid-cols-[1.35fr_.85fr]">
      <section>
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="eyebrow">{text(language, 'In season, made simple', 'मौसम के हिसाब से')}</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-[#294833]">{text(language, 'Crop guides', 'फसल गाइड')}</h2></div><Link href="/crop-guide" className="quiet-link inline-flex min-h-11 items-center gap-1 text-sm font-bold" data-testid="link-all-crops">{text(language, 'All crops', 'सभी फसलें')}<ArrowRight size={15} /></Link></div>
        {guides.isLoading ? <StatePanel kind="loading" message={text(language, 'Loading crop guidance…', 'फसल की जानकारी आ रही है…')} /> : guides.isError ? <StatePanel kind="error" message={text(language, 'Crop guides could not load just now.', 'अभी फसल गाइड उपलब्ध नहीं हैं।')} retry={() => guides.refetch()} /> : !crops.length ? <StatePanel kind="empty" message={text(language, 'Crop guides will appear here when available.', 'जानकारी उपलब्ध होने पर फसल गाइड यहाँ दिखेंगे।')} /> : <div className="grid gap-3 sm:grid-cols-3">{crops.map(crop => <CropMini key={crop.id} crop={crop} language={language} />)}</div>}
      </section>
      <section className="soft-card rounded-2xl p-5 md:p-6">
        <p className="eyebrow">{text(language, 'At your fingertips', 'आपके काम की जानकारी')}</p><h2 className="mt-2 text-xl font-bold text-[#294833]">{text(language, 'A steadier day starts with a clear next step.', 'सही जानकारी से दिन की शुरुआत आसान होती है।')}</h2>
        <div className="mt-5 space-y-2">{[
          { href: '/crop-problems', en: 'Crop problem steps', hi: 'फसल की समस्या के कदम', icon: <Leaf size={18} /> },
          { href: '/mandi-prices', en: 'Official mandi prices', hi: 'सरकारी मंडी भाव', icon: <BarChart3 size={18} /> },
          { href: '/weather', en: 'Local forecast', hi: 'स्थानीय मौसम', icon: <CloudSun size={18} /> },
        ].map(item => <Link key={item.href} href={item.href} className="flex min-h-12 items-center justify-between rounded-xl bg-[#f5f5e9] px-3 text-sm font-semibold text-[#3a5740] hover:bg-[#edf1e2]" data-testid={`home-shortcut-${item.href.slice(1)}`}><span className="flex items-center gap-3">{item.icon}{text(language, item.en, item.hi)}</span><ArrowRight size={15} /></Link>)}</div>
      </section>
    </div>
    <p className="mt-9 text-center text-xs leading-5 text-[#859080]">{text(language, 'Practical information to support your decisions. For serious crop concerns, speak with a local agriculture expert.', 'आपके निर्णयों के लिए व्यावहारिक जानकारी। गंभीर समस्या में स्थानीय कृषि विशेषज्ञ से बात करें।')}</p>
  </div>;
}

function CropMini({ crop, language }: { crop: CropGuide; language: Language }) {
  return <Link href="/crop-guide" className="soft-card block min-h-[144px] rounded-2xl p-4 transition-transform hover:-translate-y-0.5" data-testid={`card-crop-${crop.id}`}><p className="text-[19px] font-bold text-[#2b5137]">{language === 'hi' ? crop.nameHindi : crop.nameEnglish}</p><p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#8a7954]">{text(language, 'Season', 'मौसम')}</p><p className="mt-1 text-sm leading-5 text-[#6d776b]">{language === 'hi' ? crop.seasonHindi : crop.seasonEnglish}</p></Link>;
}

function CropGuides({ language }: { language: Language }) {
  const query = useListCropGuides({ query: { queryKey: getListCropGuidesQueryKey() } });
  return <div className="page-wrap"><PageHeading eyebrow={text(language, 'Know your crop', 'अपनी फसल को जानें')} title={text(language, 'Crop guide', 'फसल गाइड')} description={text(language, 'Straightforward reference for growing seasons, soil, water and harvest.', 'बुवाई के मौसम, मिट्टी, पानी और कटाई की सरल जानकारी।')} />
    {query.isLoading ? <StatePanel kind="loading" message={text(language, 'Loading crop guides…', 'फसल गाइड आ रहे हैं…')} /> : query.isError ? <StatePanel kind="error" message={text(language, 'We could not load crop guides. Please try again.', 'फसल गाइड लोड नहीं हो पाए। फिर कोशिश करें।')} retry={() => query.refetch()} /> : !query.data?.length ? <StatePanel kind="empty" message={text(language, 'No crop guides are available yet.', 'अभी कोई फसल गाइड उपलब्ध नहीं है।')} /> : <div className="grid gap-4 md:grid-cols-2">{query.data.map(crop => <article key={crop.id} className="soft-card rounded-2xl p-5 md:p-6" data-testid={`guide-${crop.id}`}><div className="flex items-start justify-between gap-4 border-b border-[#e8e4d7] pb-4"><div><p className="eyebrow">{language === 'hi' ? crop.seasonHindi : crop.seasonEnglish}</p><h2 className="mt-1 text-2xl font-bold text-[#2b5137]">{language === 'hi' ? crop.nameHindi : crop.nameEnglish}</h2></div><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#edf2e3] text-[#42734d]"><Sprout size={22} /></span></div><div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">{[
      [text(language, 'Soil', 'मिट्टी'), language === 'hi' ? crop.soilHindi : crop.soilEnglish],
      [text(language, 'Irrigation', 'सिंचाई'), language === 'hi' ? crop.irrigationHindi : crop.irrigationEnglish],
      [text(language, 'Harvest', 'कटाई'), language === 'hi' ? crop.harvestHindi : crop.harvestEnglish],
    ].map(([label, value]) => <div key={label}><p className="text-xs font-bold uppercase tracking-wider text-[#8a7954]">{label}</p><p className="mt-1 text-sm leading-6 text-[#5f6d60]">{value}</p></div>)}</div></article>)}</div>}
  </div>;
}

function WeatherPage({ language }: { language: Language }) {
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const params = { location: search || 'Delhi' };
  const query = useGetWeather(params, { query: { enabled: !!search, queryKey: getGetWeatherQueryKey(params) } });
  const submit = (event: FormEvent) => { event.preventDefault(); if (city.trim().length >= 2) setSearch(city.trim()); };
  const report = query.data as WeatherReport | undefined;
  return <div className="page-wrap"><PageHeading eyebrow={text(language, 'Look ahead', 'आगे की तैयारी')} title={text(language, 'Weather for your fields', 'आपके खेत का मौसम')} description={text(language, 'Enter an Indian city to see the current conditions and five-day forecast.', 'मौजूदा मौसम और पाँच दिन का पूर्वानुमान देखने के लिए शहर का नाम लिखें।')} />
    <form onSubmit={submit} className="soft-card mb-6 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row"><label className="sr-only" htmlFor="weather-city">{text(language, 'City', 'शहर')}</label><input id="weather-city" value={city} onChange={e => setCity(e.target.value)} className="field" minLength={2} maxLength={100} placeholder={text(language, 'For example, Nashik or Patna', 'जैसे, नासिक या पटना')} data-testid="input-weather-city" /><button type="submit" className="primary-btn inline-flex items-center justify-center gap-2 sm:min-w-[150px]" data-testid="button-weather-search"><Search size={17} />{text(language, 'Get forecast', 'मौसम देखें')}</button></form>
    {!search ? <div className="soft-card flex min-h-44 flex-col items-center justify-center rounded-2xl px-6 text-center"><MapPin className="mb-3 text-[#70835f]" /><p className="max-w-sm text-sm leading-6 text-[#657065]">{text(language, 'Your forecast appears here after you enter a city.', 'शहर का नाम लिखने के बाद मौसम यहाँ दिखेगा।')}</p></div> : query.isLoading ? <StatePanel kind="loading" message={text(language, 'Checking the latest forecast…', 'ताज़ा मौसम देखा जा रहा है…')} /> : query.isError ? <StatePanel kind="error" message={text(language, 'We could not find a forecast for that city. Check the spelling and try again.', 'इस शहर का मौसम नहीं मिल पाया। नाम जाँचकर फिर कोशिश करें।')} retry={() => query.refetch()} /> : report && <WeatherView report={report} language={language} />}
  </div>;
}

function WeatherView({ report, language }: { report: WeatherReport; language: Language }) {
  return <div className="page-enter">
    <section className="relative overflow-hidden rounded-[26px] bg-[#285c3e] p-6 text-[#fff9e7] md:p-9"><div className="absolute -right-6 -top-12 h-56 w-56 rounded-full bg-[#efd277]/20" /><div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center"><div><p className="flex items-center gap-2 text-sm text-[#d9e5c8]"><MapPin size={15} />{report.location}</p><h2 className="mt-3 text-3xl font-bold">{language === 'hi' ? report.conditionHindi : report.conditionEnglish}</h2><p className="mt-2 text-sm text-[#d9e5c8]">{text(language, 'Feels like', 'अनुभव')} {Math.round(report.feelsLikeCelsius)}°C · {text(language, 'Updated', 'अपडेट')}: {new Date(report.observedAt).toLocaleString(language === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p></div><div className="flex items-center gap-4"><CloudSun size={54} strokeWidth={1.4} className="text-[#f4d978]" /><strong className="text-6xl font-light tracking-tight">{Math.round(report.temperatureCelsius)}°</strong></div></div><div className="relative z-10 mt-8 grid grid-cols-2 gap-3 sm:max-w-[440px]"><WeatherMetric icon={<Droplets size={17} />} label={text(language, 'Humidity', 'नमी')} value={`${report.humidityPercent}%`} /><WeatherMetric icon={<Wind size={17} />} label={text(language, 'Wind', 'हवा')} value={`${report.windKph} km/h`} /></div></section>
    <div className="mt-7"><div className="mb-4"><p className="eyebrow">{text(language, 'Coming days', 'आने वाले दिन')}</p><h3 className="mt-1 text-xl font-bold text-[#294833]">{text(language, 'Five-day forecast', 'पाँच दिन का पूर्वानुमान')}</h3></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{report.forecast.map((day, index) => { const rainy = (language === 'hi' ? day.conditionHindi : day.conditionEnglish).toLowerCase().includes('rain'); const Icon = rainy ? CloudRain : CloudSun; return <article className="soft-card rounded-2xl p-4" key={`${day.date}-${index}`} data-testid={`weather-day-${index}`}><p className="text-sm font-bold text-[#38583d]">{new Date(day.date).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</p><Icon size={25} className="my-3 text-[#a9893f]" /><p className="min-h-10 text-sm text-[#677365]">{language === 'hi' ? day.conditionHindi : day.conditionEnglish}</p><p className="mt-2 text-lg font-bold text-[#294833]">{Math.round(day.maxCelsius)}° <span className="font-normal text-[#8b9485]">{Math.round(day.minCelsius)}°</span></p><p className="mt-1 text-xs text-[#73806f]">{text(language, 'Rain chance', 'बारिश की संभावना')} {day.rainChancePercent}%</p></article>; })}</div></div>
    <p className="mt-5 text-xs text-[#828b7c]">{text(language, 'Source', 'स्रोत')}: {report.source}</p>
  </div>;
}
function WeatherMetric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) { return <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-3"><span className="text-[#f1d983]">{icon}</span><div><p className="text-[11px] text-[#d6e2ca]">{label}</p><p className="text-sm font-bold">{value}</p></div></div>; }

function CropProblems({ language }: { language: Language }) {
  const guides = useListCropGuides({ query: { queryKey: getListCropGuidesQueryKey() } });
  const advice = useGetCropAdvice({ mutation: { mutationKey: getGetCropAdviceMutationKey() } });
  const [cropId, setCropId] = useState('');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState<CropAdvice | null>(null);
  const submit = (event: FormEvent) => { event.preventDefault(); if (!cropId || description.trim().length < 3) return; advice.mutate({ data: { cropId, description: description.trim() } }, { onSuccess: response => setResult(response) }); };
  return <div className="page-wrap"><PageHeading eyebrow={text(language, 'Observe, then act', 'ध्यान से देखें, फिर कदम लें')} title={text(language, 'Crop problem steps', 'फसल की समस्या में मदद')} description={text(language, 'Describe what you see. Get general, practical next steps — not a diagnosis.', 'फसल में क्या दिख रहा है, बताएँ। सामान्य और व्यावहारिक कदम पाएँ — यह निदान नहीं है।')} />
    <div className="grid items-start gap-5 lg:grid-cols-[.9fr_1.1fr]">
      <form onSubmit={submit} className="soft-card rounded-2xl p-5 md:p-6"><label className="mb-2 block text-sm font-bold text-[#38583d]" htmlFor="problem-crop">{text(language, 'Which crop?', 'कौन सी फसल?')}</label><select id="problem-crop" value={cropId} onChange={e => setCropId(e.target.value)} required className="field mb-5" data-testid="select-problem-crop"><option value="">{text(language, 'Choose a crop', 'फसल चुनें')}</option>{(guides.data ?? []).map(crop => <option key={crop.id} value={crop.id}>{language === 'hi' ? crop.nameHindi : crop.nameEnglish}</option>)}</select><label className="mb-2 block text-sm font-bold text-[#38583d]" htmlFor="problem-description">{text(language, 'What are you noticing?', 'आपको क्या दिखाई दे रहा है?')}</label><textarea id="problem-description" value={description} onChange={e => setDescription(e.target.value)} rows={5} maxLength={1000} minLength={3} required className="field resize-y" placeholder={text(language, 'For example: yellow spots on older leaves after several rainy days…', 'जैसे: कई दिन बारिश के बाद पुरानी पत्तियों पर पीले धब्बे…')} data-testid="textarea-problem-description" /><p className="mt-2 text-right text-xs text-[#8a9385]">{description.length}/1000</p><button type="submit" disabled={advice.isPending || guides.isLoading} className="primary-btn mt-4 flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60" data-testid="button-get-advice">{advice.isPending && <LoaderCircle size={17} className="animate-spin" />}{text(language, 'Get general next steps', 'आगे के सामान्य कदम पाएँ')}<ArrowRight size={16} /></button>{guides.isError && <p className="mt-3 text-sm text-[#9a5946]">{text(language, 'Crop options could not load. Please refresh and try again.', 'फसल की सूची नहीं आ पाई। पेज फिर खोलकर कोशिश करें।')}</p>}{advice.isError && <p role="alert" className="mt-3 text-sm text-[#9a5946]">{text(language, 'Advice is unavailable right now. Please try again.', 'अभी सलाह उपलब्ध नहीं है। फिर कोशिश करें।')}</p>}</form>
      <div>{result ? <AdviceResult result={result} language={language} /> : <div className="soft-card rounded-2xl p-6 md:p-8"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f4e9c4] text-[#82703c]"><Leaf size={23} /></div><h2 className="text-xl font-bold text-[#294833]">{text(language, 'A careful first look', 'पहली सावधानी से जाँच')}</h2><p className="mt-3 text-sm leading-7 text-[#687567]">{text(language, 'Share the crop and visible symptoms. The guidance can help you plan what to check next, but cannot identify a disease or replace local expert advice.', 'फसल और दिखाई देने वाले लक्षण बताएँ। यह जानकारी अगली जाँच में मदद कर सकती है, लेकिन रोग की पहचान या स्थानीय विशेषज्ञ की सलाह का विकल्प नहीं है।')}</p><div className="mt-5 rounded-xl bg-[#f5f4e9] p-4 text-xs leading-6 text-[#768071]">{text(language, 'Avoid applying treatments until the cause is understood. Keep a photo and note when symptoms began.', 'कारण समझने से पहले कोई उपचार न करें। तस्वीर रखें और लक्षण कब शुरू हुए, यह लिखें।')}</div></div>}</div>
    </div>
  </div>;
}
function AdviceResult({ result, language }: { result: CropAdvice; language: Language }) { const pick = (en: string, hi: string) => language === 'hi' ? hi : en; const steps = language === 'hi' ? result.stepsHindi : result.stepsEnglish; return <article className="soft-card rounded-2xl p-5 md:p-7" data-testid="advice-result"><p className="eyebrow">{pick('Suggested next steps', 'आगे के सुझाव')}</p><h2 className="mt-2 text-2xl font-bold text-[#294833]">{pick(result.titleEnglish, result.titleHindi)}</h2><p className="mt-3 text-sm leading-7 text-[#687567]">{pick(result.messageEnglish, result.messageHindi)}</p><ol className="mt-5 space-y-3">{steps.map((step, index) => <li key={`${index}-${step}`} className="flex gap-3 text-sm leading-6 text-[#435846]"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eaf0df] text-xs font-bold text-[#386146]">{index + 1}</span><span className="pt-0.5">{step}</span></li>)}</ol>{result.consultExpert && <div className="mt-5 rounded-xl border border-[#ead8b5] bg-[#fbf3df] p-4"><p className="text-sm font-bold text-[#735b2d]">{pick('Speak with an agriculture expert', 'कृषि विशेषज्ञ से बात करें')}</p><p className="mt-1 text-sm leading-6 text-[#786b4e]">{pick(result.expertMessageEnglish, result.expertMessageHindi)}</p></div>}<p className="mt-5 border-t border-[#ebe6d8] pt-4 text-xs leading-5 text-[#848b7f]">{pick(result.disclaimerEnglish, result.disclaimerHindi)}</p></article>; }

function MandiPage({ language }: { language: Language }) {
  const [crop, setCrop] = useState('');
  const [market, setMarket] = useState('');
  const [submitted, setSubmitted] = useState<{ crop: string; market?: string } | null>(null);
  const params = { crop: submitted?.crop || 'rice', ...(submitted?.market ? { market: submitted.market } : {}) };
  const query = useSearchMandiPrices(params, { query: { enabled: !!submitted, queryKey: getSearchMandiPricesQueryKey(params) } });
  const submit = (event: FormEvent) => { event.preventDefault(); if (crop.trim().length >= 2) setSubmitted({ crop: crop.trim(), ...(market.trim() ? { market: market.trim() } : {}) }); };
  return <div className="page-wrap"><PageHeading eyebrow={text(language, 'Know the source', 'स्रोत की जानकारी')} title={text(language, 'Mandi prices', 'मंडी भाव')} description={text(language, 'Search official market prices by crop, with an optional market or location.', 'फसल के सरकारी मंडी भाव खोजें। चाहें तो मंडी या स्थान भी जोड़ें।')} />
    <form onSubmit={submit} className="soft-card mb-6 grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><div><label htmlFor="mandi-crop" className="mb-2 block text-sm font-bold text-[#38583d]">{text(language, 'Crop', 'फसल')}</label><input id="mandi-crop" value={crop} onChange={e => setCrop(e.target.value)} minLength={2} maxLength={100} required className="field" placeholder={text(language, 'e.g. wheat, onion', 'जैसे गेहूँ, प्याज़')} data-testid="input-mandi-crop" /></div><div><label htmlFor="mandi-market" className="mb-2 block text-sm font-bold text-[#38583d]">{text(language, 'Market or district (optional)', 'मंडी या ज़िला (वैकल्पिक)')}</label><input id="mandi-market" value={market} onChange={e => setMarket(e.target.value)} maxLength={100} className="field" placeholder={text(language, 'e.g. Indore', 'जैसे इंदौर')} data-testid="input-mandi-market" /></div><button className="primary-btn inline-flex items-center justify-center gap-2" type="submit" data-testid="button-mandi-search"><Search size={17} />{text(language, 'Search prices', 'भाव खोजें')}</button></form>
    {!submitted ? <div className="soft-card flex min-h-44 flex-col items-center justify-center rounded-2xl px-6 text-center"><BarChart3 className="mb-3 text-[#70835f]" /><p className="max-w-md text-sm leading-6 text-[#657065]">{text(language, 'Search to see the latest available official market records. Price information is not guaranteed for every crop or market.', 'उपलब्ध सरकारी मंडी रिकॉर्ड देखने के लिए खोजें। हर फसल या मंडी के भाव उपलब्ध होना ज़रूरी नहीं है।')}</p></div> : query.isLoading ? <StatePanel kind="loading" message={text(language, 'Looking up market records…', 'मंडी रिकॉर्ड खोजे जा रहे हैं…')} /> : query.isError ? <StatePanel kind="error" message={text(language, 'Prices could not be retrieved right now. Please try again.', 'अभी भाव नहीं मिल पाए। फिर कोशिश करें।')} retry={() => query.refetch()} /> : query.data && <MandiResults result={query.data} language={language} />}
  </div>;
}
function MandiResults({ result, language }: { result: { status: string; message: string; source: string; records: Array<{ crop: string; market: string; district: string; state: string; variety: string; unit: string; minimumPrice: number; maximumPrice: number; modalPrice: number; updatedDate: string }> }; language: Language }) {
  return <section data-testid="mandi-results"><div className={`mb-4 rounded-2xl border p-4 ${result.status === 'live' ? 'border-[#cfddc6] bg-[#edf4e6]' : 'border-[#e8dcbf] bg-[#fbf2df]'}`}><div className="flex items-start gap-3"><div className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${result.status === 'live' ? 'bg-[#477949]' : 'bg-[#b68c37]'}`} /><div><p className="text-sm font-bold text-[#405b40]">{result.status === 'live' ? text(language, 'Available market records', 'उपलब्ध मंडी रिकॉर्ड') : text(language, 'Prices currently unavailable', 'अभी भाव उपलब्ध नहीं हैं')}</p><p className="mt-1 text-sm leading-6 text-[#6d7769]">{result.message}</p><p className="mt-1 text-xs text-[#879080]">{text(language, 'Source', 'स्रोत')}: {result.source}</p></div></div></div>
    {!result.records.length ? <StatePanel kind="empty" message={text(language, 'No records were returned for this search. Try another crop or market.', 'इस खोज के लिए रिकॉर्ड नहीं मिले। दूसरी फसल या मंडी आज़माएँ।')} /> : <div className="grid gap-3">{result.records.map((record, index) => <article key={`${record.market}-${record.crop}-${index}`} className="soft-card rounded-2xl p-4 md:p-5" data-testid={`mandi-record-${index}`}><div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ebe6d8] pb-3"><div><h2 className="text-lg font-bold capitalize text-[#2b5137]">{record.crop}</h2><p className="mt-1 text-sm text-[#6c786a]">{record.market}, {record.district}, {record.state}</p></div><span className="rounded-full bg-[#f1eedf] px-3 py-1 text-xs font-semibold text-[#6f714e]">{record.variety}</span></div><div className="grid grid-cols-3 gap-2 pt-4"><Price label={text(language, 'Minimum', 'न्यूनतम')} value={record.minimumPrice} unit={record.unit} /><Price label={text(language, 'Modal', 'मॉडल')} value={record.modalPrice} unit={record.unit} featured /><Price label={text(language, 'Maximum', 'अधिकतम')} value={record.maximumPrice} unit={record.unit} /></div><p className="mt-4 text-xs text-[#879080]">{text(language, 'Updated', 'अपडेट')}: {record.updatedDate}</p></article>)}</div>}
  </section>;
}
function Price({ label, value, unit, featured }: { label: string; value: number; unit: string; featured?: boolean }) { return <div className={`rounded-xl px-3 py-3 ${featured ? 'bg-[#edf2e3]' : 'bg-[#f6f4e9]'}`}><p className="text-[11px] font-semibold text-[#7c8777]">{label}</p><p className="mt-1 text-base font-bold text-[#31583b]">₹{value.toLocaleString('en-IN')}</p><p className="text-[10px] text-[#879080]">{unit}</p></div>; }

function Router() {
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('khetsathi-language') === 'hi' ? 'hi' : 'en');
  const changeLanguage = (next: Language) => { localStorage.setItem('khetsathi-language', next); setLanguage(next); };
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/sign-in/*?" component={SignInPage} />
        <Route path="/sign-up/*?" component={SignUpPage} />
        <Route path="/">
          <AppPage language={language} setLanguage={changeLanguage}>
            <HomeRedirect language={language} />
          </AppPage>
        </Route>
        <Route path="/crop-guide">
          <AppPage language={language} setLanguage={changeLanguage}>
            <CropGuides language={language} />
          </AppPage>
        </Route>
        <Route path="/weather">
          <AppPage language={language} setLanguage={changeLanguage}>
            <WeatherPage language={language} />
          </AppPage>
        </Route>
        <Route path="/crop-problems">
          <AppPage language={language} setLanguage={changeLanguage}>
            <CropProblems language={language} />
          </AppPage>
        </Route>
        <Route path="/mandi-prices">
          <AppPage language={language} setLanguage={changeLanguage}>
            <MandiPage language={language} />
          </AppPage>
        </Route>
        <Route path="/account">
          <AppPage language={language} setLanguage={changeLanguage}>
            <AccountPage language={language} />
          </AppPage>
        </Route>
        <Route>
          <AppPage language={language} setLanguage={changeLanguage}>
            <NotFound />
          </AppPage>
        </Route>
      </Switch>
    </RoutedErrorBoundary>
  );
}

function AppPage({
  children,
  language,
  setLanguage,
}: {
  children: ReactNode;
  language: Language;
  setLanguage: (language: Language) => void;
}) {
  return <Shell language={language} setLanguage={setLanguage}>{children}</Shell>;
}

function HomeRedirect({ language }: { language: Language }) {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/account" />
      </Show>
      <Show when="signed-out">
        <Home language={language} />
      </Show>
    </>
  );
}

function AuthPageFrame({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#f8f6e9] px-4 py-10">
      <Link href="/" className="mb-6 inline-flex items-center gap-3 rounded-xl" data-testid="link-auth-brand">
        <span className="brand-mark flex h-11 w-11 items-center justify-center rounded-[15px]">
          <Sprout size={24} strokeWidth={2.2} />
        </span>
        <span className="leading-tight">
          <span className="block font-bold tracking-tight text-[#25452f]">KhetSathi</span>
          <span className="text-[11px] text-[#78836f]">खेती का साथी</span>
        </span>
      </Link>
      <div className="w-full max-w-[440px]">{children}</div>
      <Link href="/" className="quiet-link mt-6 flex min-h-11 items-center px-3 text-sm font-semibold" data-testid="link-back-home">
        {text(localStorage.getItem('khetsathi-language') === 'hi' ? 'hi' : 'en', 'Back to KhetSathi', 'KhetSathi पर वापस जाएँ')}
      </Link>
    </main>
  );
}

function SignInPage() {
  return (
    <AuthPageFrame>
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
      />
    </AuthPageFrame>
  );
}

function SignUpPage() {
  return (
    <AuthPageFrame>
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
      />
    </AuthPageFrame>
  );
}

function AccountPage({ language }: { language: Language }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  if (!isLoaded) {
    return (
      <div className="page-wrap">
        <StatePanel
          kind="loading"
          message={text(language, 'Loading your account…', 'आपका खाता लोड हो रहा है…')}
        />
      </div>
    );
  }

  if (!isSignedIn || !user) {
    return <Redirect to="/" />;
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
  const email = user.primaryEmailAddress?.emailAddress;

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Your space', 'आपका खाता')}
        title={text(language, 'My account', 'मेरा खाता')}
        description={text(language, 'Your KhetSathi sign-in details.', 'आपकी KhetSathi साइन-इन जानकारी।')}
      />
      <section className="soft-card mx-auto max-w-2xl rounded-2xl p-6 md:p-8" data-testid="account-profile">
        <div className="flex items-center gap-4">
          {user.imageUrl
            ? <img src={user.imageUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
            : <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e8efdf] text-xl font-bold text-[#315f3d]">{(fullName || email || 'K').charAt(0).toUpperCase()}</span>}
          <div>
            <h2 className="text-xl font-bold text-[#294833]">{fullName || text(language, 'Welcome to KhetSathi', 'KhetSathi में आपका स्वागत है')}</h2>
            {email && <p className="mt-1 text-sm text-[#687567]">{email}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void signOut({ redirectUrl: basePath || '/' })}
          className="secondary-btn mt-7 inline-flex min-h-11 items-center justify-center"
          data-testid="button-sign-out"
        >
          {text(language, 'Sign out', 'साइन आउट')}
        </button>
      </section>
    </div>
  );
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

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: 'Welcome back to KhetSathi',
            subtitle: 'Sign in to open your account',
          },
        },
        signUp: {
          start: {
            title: 'Create your KhetSathi account',
            subtitle: 'A simple place for your farming information',
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
