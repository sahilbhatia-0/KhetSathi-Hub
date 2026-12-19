import { type FormEvent, useState } from 'react';
import {
  getGetWeatherQueryKey,
  getListCropGuidesQueryKey,
  useGetWeather,
  useListCropGuides,
} from '@workspace/api-client-react';
import {
  ArrowRight,
  BarChart3,
  CloudSun,
  Droplets,
  HelpCircle,
  Landmark,
  Lightbulb,
  MapPin,
  Search,
  Sprout,
  Tractor,
} from 'lucide-react';
import { Link } from 'wouter';
import { StatePanel } from '@/components/Shared';
import { FARMING_TIPS, GOVERNMENT_SCHEMES } from '@/data/khetsathiData';
import { assetUrl, text, type Language } from '@/lib/i18n';

const HERO_IMAGE_URL = assetUrl('assets/aistudio/56435896c788b4a9c3e921e3b184ebc4_803ef04c.jpg');

export function HomePage({
  language,
  farmerName,
}: {
  language: Language;
  farmerName?: string;
}) {
  const guides = useListCropGuides({ query: { queryKey: getListCropGuidesQueryKey() } });

  const [city, setCity] = useState('');
  const [searchedCity, setSearchedCity] = useState('Shimla');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const weather = useGetWeather(
    { location: searchedCity || 'Shimla' },
    {
      query: {
        enabled: !!searchedCity,
        queryKey: getGetWeatherQueryKey({ location: searchedCity || 'Shimla' }),
      },
    },
  );

  const submitWeather = (event: FormEvent) => {
    event.preventDefault();
    if (city.trim().length >= 2) {
      setSearchedCity(city.trim());
    }
  };

  const featuredCrops = Array.isArray(guides.data) ? guides.data.slice(0, 4) : [];
  const featuredTips = FARMING_TIPS.slice(0, 3);
  const featuredSchemes = GOVERNMENT_SCHEMES.slice(0, 2);

  const greeting = farmerName
    ? text(language, `Namaste, ${farmerName}`, `नमस्ते, ${farmerName}`)
    : text(language, 'Namaste, Farmer Friend', 'नमस्ते, किसान साथी');

  const services = [
    {
      href: '/crop-guide',
      icon: Sprout,
      titleEn: 'Crop Guide',
      titleHi: 'फसल गाइड',
      descEn: 'Simple sowing, fertilizer, water, and harvest advice.',
      descHi: 'बुवाई, खाद, सिंचाई और कटाई की सरल जानकारी।',
    },
    {
      href: '/crop-problems',
      icon: HelpCircle,
      titleEn: 'Crop Problem Help',
      titleHi: 'फसल समस्या मदद',
      descEn: 'Describe leaf or pest symptoms for safe first steps.',
      descHi: 'पत्ती या कीट के लक्षण लिखकर सुरक्षित शुरुआती कदम जानें।',
    },
    {
      href: '/weather',
      icon: CloudSun,
      titleEn: 'Weather Forecast',
      titleHi: 'मौसम पूर्वानुमान',
      descEn: 'Live temperature, rain probability, and field tips.',
      descHi: 'ताज़ा तापमान, बारिश की संभावना और खेती सलाह।',
    },
    {
      href: '/mandi-prices',
      icon: BarChart3,
      titleEn: 'Mandi Prices',
      titleHi: 'मंडी भाव',
      descEn: 'Search official government rates by crop and district.',
      descHi: 'फसल व ज़िले के अनुसार सरकारी मंडी भाव देखें।',
    },
    {
      href: '/schemes',
      icon: Landmark,
      titleEn: 'Government Schemes',
      titleHi: 'सरकारी योजनाएँ',
      descEn: 'Explore central and state farmer scheme benefits and links.',
      descHi: 'केंद्र व राज्य की किसान योजनाओं के लाभ और आधिकारिक लिंक।',
    },
    {
      href: '/my-farm',
      icon: Tractor,
      titleEn: 'My Farm',
      titleHi: 'मेरा खेत',
      descEn: 'Save sowing dates, watering schedules, and harvest notes.',
      descHi: 'बुवाई, सिंचाई, खाद और कटाई की तारीख़ें सहेजें।',
    },
  ];

  return (
    <div className="page-wrap page-enter space-y-8">
      {/* Compact Welcome Hero + Current Weather */}
      <section className="overflow-hidden rounded-2xl border border-[#e3dfc9] bg-white shadow-[0_6px_24px_rgba(40,92,58,0.06)]">
        <div className="grid items-stretch lg:grid-cols-[1.2fr_0.8fr]">
          <div className="p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <p className="eyebrow text-[#5e8446]">{greeting}</p>
              <h1 className="display-title mt-1.5 text-[24px] font-extrabold text-[#285C3A] sm:text-[30px] text-balance">
                {text(
                  language,
                  'Simple guidance for your fields today.',
                  'आज आपके खेतों के लिए सरल और भरोसेमंद मार्गदर्शन।',
                )}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#506353]">
                {text(
                  language,
                  'Check live weather, explore crop guides, get safe problem-check steps, and search official mandi prices in Hindi or English.',
                  'ताज़ा मौसम देखें, फसल गाइड पढ़ें, फसल समस्या के सुरक्षित कदम जानें और हिंदी व अंग्रेज़ी में सरकारी मंडी भाव खोजें।',
                )}
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/crop-guide"
                  className="primary-btn inline-flex items-center gap-2 whitespace-nowrap"
                  data-testid="link-explore-crops"
                >
                  <Sprout size={16} />
                  {text(language, 'Crop Guide', 'फसल गाइड')}
                </Link>
                <Link
                  href="/crop-problems"
                  className="secondary-btn inline-flex items-center gap-1.5 whitespace-nowrap"
                  data-testid="link-hero-crop-help"
                >
                  {text(language, 'Crop Problem Help', 'फसल समस्या मदद')}
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            {/* Compact Current Weather Widget */}
            <div className="rounded-xl border border-[#e5e1d2] bg-[#F8F7EF] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#285C3A]">
                  <MapPin size={14} />
                  {text(language, 'Current Weather', 'आज का मौसम')}
                </span>
                <Link href="/weather" className="quiet-link text-xs font-semibold">
                  {text(language, '7-day forecast →', '7 दिन का मौसम →')}
                </Link>
              </div>

              <form onSubmit={submitWeather} className="flex gap-2">
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="field min-h-10 bg-white text-sm"
                  placeholder={text(language, 'Search city (e.g. Shimla, Kangra, Patna)', 'शहर लिखें (जैसे शिमला, कांगड़ा, पटना)')}
                  aria-label="City for weather"
                  data-testid="input-home-city"
                />
                <button
                  className="primary-btn min-h-10 px-3.5 shrink-0"
                  type="submit"
                  aria-label="Search weather"
                  data-testid="button-home-weather"
                >
                  <Search size={16} />
                </button>
              </form>

              {searchedCity && (
                <div className="mt-2.5 pt-2.5 border-t border-[#e5e0cc]" data-testid="weather-home-result">
                  {weather.isLoading ? (
                    <p className="text-xs text-[#506353]">
                      {text(language, 'Checking forecast…', 'मौसम देखा जा रहा है…')}
                    </p>
                  ) : weather.isError ? (
                    <p className="text-xs text-[#9a4b38]">
                      {text(
                        language,
                        'Weather unavailable for that city. Try another name.',
                        'इस शहर का मौसम नहीं मिल पाया। दूसरा नाम आज़माएँ।',
                      )}
                    </p>
                  ) : (
                    weather.data && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div>
                          <span className="font-bold text-[#285C3A]">{weather.data.location}</span>
                          <span className="mx-1.5 text-[#8d9788]">·</span>
                          <span className="text-xs text-[#506353]">
                            {language === 'hi'
                              ? weather.data.conditionHindi
                              : weather.data.conditionEnglish}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 tabular-nums">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#506353]">
                            <Droplets size={13} className="text-[#79A85A]" />
                            {weather.data.humidityPercent}%
                          </span>
                          <strong className="text-lg font-extrabold text-[#285C3A]">
                            {Math.round(weather.data.temperatureCelsius)}°C
                          </strong>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="relative min-h-[210px] sm:min-h-[240px] lg:min-h-full bg-[#edf4e7]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_URL}
                alt={text(
                  language,
                  'Golden sunrise over green terraced rice fields with farmers working in the valley',
                  'सुबह की सुनहरी धूप में हरे-भरे सीढ़ीदार खेतों और काम करते किसानों का दृश्य',
                )}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#285C3A]">
                <Sprout size={34} className="mb-2 text-[#79A85A]" />
                <p className="text-sm font-semibold">
                  {text(language, 'KhetSathi Morning Fields', 'खेतसाथी हरियाली')}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Access Services (Balanced, Compact Cards) */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{text(language, 'Quick Access', 'सीधी सेवाएँ')}</p>
            <h2 className="mt-0.5 text-lg font-extrabold text-[#285C3A] sm:text-xl">
              {text(language, 'Farming Services', 'खेती सेवाएँ')}
            </h2>
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => {
            const Icon = svc.icon;
            return (
              <Link
                key={svc.href}
                href={svc.href}
                className="soft-card group flex items-start gap-3.5 rounded-xl p-4 transition-colors duration-150 hover:border-[#79A85A] hover:bg-[#fcfdf9]"
                data-testid={`service-card-${svc.href.replace(/[^a-z]/gi, '-')}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4e7] text-[#285C3A]">
                  <Icon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#285C3A]">
                      {text(language, svc.titleEn, svc.titleHi)}
                    </h3>
                    <ArrowRight
                      size={14}
                      className="shrink-0 text-[#79A85A] transition-transform duration-150 group-hover:translate-x-0.5"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[#506353]">
                    {text(language, svc.descEn, svc.descHi)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Crop Information + Mandi Prices Highlight */}
      <section className="grid gap-5 lg:grid-cols-[1.45fr_0.55fr]">
        <div>
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-[#285C3A]">
              {text(language, 'Crop Information', 'फसल जानकारी')}
            </h2>
            <Link href="/crop-guide" className="quiet-link text-xs font-bold">
              {text(language, 'All 12 crops →', 'सभी 12 फसलें →')}
            </Link>
          </div>

          {guides.isLoading ? (
            <StatePanel
              kind="loading"
              message={text(language, 'Loading crop guides…', 'फसल गाइड लोड हो रहे हैं…')}
              language={language}
            />
          ) : guides.isError ? (
            <StatePanel
              kind="error"
              message={text(language, 'Crop guides could not load.', 'फसल गाइड लोड नहीं हो पाए।')}
              retry={() => guides.refetch()}
              language={language}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {featuredCrops.map((crop) => (
                <Link
                  key={crop.id}
                  href="/crop-guide"
                  className="soft-card rounded-xl p-4 transition-colors duration-150 hover:border-[#79A85A]"
                  data-testid={`card-crop-${crop.id}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#285C3A]">
                      {language === 'hi' ? crop.nameHindi : crop.nameEnglish}
                    </h3>
                    <Sprout size={16} className="text-[#79A85A] shrink-0" />
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-[#506353] line-clamp-2">
                    {language === 'hi' ? crop.seasonHindi : crop.seasonEnglish}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Mandi Prices Quick Card */}
        <div className="soft-card flex flex-col justify-between rounded-xl p-5 sun-wash border-[#e3dab4]">
          <div>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9B949]/30 text-[#285C3A]">
              <BarChart3 size={20} />
            </span>
            <h2 className="mt-3 text-base font-extrabold text-[#285C3A]">
              {text(language, 'Official Mandi Prices', 'सरकारी मंडी भाव')}
            </h2>
            <p className="mt-1.5 text-xs leading-5 text-[#506353]">
              {text(
                language,
                'Check real AGMARKNET market rates for wheat, apple, potato, tomato, and more across districts.',
                'गेहूँ, सेब, आलू, टमाटर और अन्य फसलों के ताज़ा सरकारी मंडी भाव देखें।',
              )}
            </p>
          </div>
          <Link
            href="/mandi-prices"
            className="primary-btn mt-4 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm"
            data-testid="link-home-mandi"
          >
            {text(language, 'Check Mandi Prices', 'मंडी भाव देखें')}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Helpful Farming Tips + Government Schemes */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="soft-card rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9B949]/25 text-[#7a5d17]">
                <Lightbulb size={17} />
              </span>
              <h2 className="text-base font-extrabold text-[#285C3A]">
                {text(language, 'Farming Tips', 'खेती सुझाव')}
              </h2>
            </div>
            <Link href="/tips" className="quiet-link text-xs font-bold whitespace-nowrap">
              {text(language, 'All tips →', 'सभी सुझाव →')}
            </Link>
          </div>

          <div className="space-y-3 divide-y divide-[#eeeade]">
            {featuredTips.map((tip, idx) => (
              <div key={tip.id} className={idx > 0 ? 'pt-3' : ''}>
                <h3 className="text-sm font-bold text-[#285C3A]">
                  {text(language, tip.titleEn, tip.titleHi)}
                </h3>
                <p className="mt-0.5 text-xs leading-5 text-[#506353]">
                  {text(language, tip.bodyEn, tip.bodyHi)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="soft-card rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#edf4e7] text-[#285C3A]">
                <Landmark size={17} />
              </span>
              <h2 className="text-base font-extrabold text-[#285C3A]">
                {text(language, 'Government Schemes', 'सरकारी योजनाएँ')}
              </h2>
            </div>
            <Link href="/schemes" className="quiet-link text-xs font-bold whitespace-nowrap">
              {text(language, 'All schemes →', 'सभी योजनाएँ →')}
            </Link>
          </div>

          <div className="space-y-3 divide-y divide-[#eeeade]">
            {featuredSchemes.map((scheme, idx) => (
              <div key={scheme.id} className={idx > 0 ? 'pt-3' : ''}>
                <h3 className="text-sm font-bold text-[#285C3A]">
                  {text(language, scheme.nameEn, scheme.nameHi)}
                </h3>
                <p className="mt-0.5 text-xs leading-5 text-[#506353]">
                  {text(language, scheme.benefitsEn, scheme.benefitsHi)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
