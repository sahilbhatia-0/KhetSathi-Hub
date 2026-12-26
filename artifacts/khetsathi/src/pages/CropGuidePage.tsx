import { useMemo, useState } from 'react';
import { getListCropGuidesQueryKey, useListCropGuides } from '@workspace/api-client-react';
import type { CropGuide } from '@workspace/api-client-react';
import { Search, Sprout } from 'lucide-react';
import { PageHeading, StatePanel } from '@/components/Shared';
import { assetUrl, text, type Language } from '@/lib/i18n';

interface ExtendedCropGuide extends CropGuide {
  category?: 'cereals' | 'pulses_oilseeds' | 'vegetables' | 'fruits_cash';
  sowingEnglish?: string;
  sowingHindi?: string;
  fertilizerEnglish?: string;
  fertilizerHindi?: string;
  diseasesEnglish?: string;
  diseasesHindi?: string;
}

const categories = [
  { id: 'all', en: 'All Crops', hi: 'सभी फसलें' },
  { id: 'cereals', en: 'Cereals', hi: 'अनाज' },
  { id: 'vegetables', en: 'Vegetables & Spices', hi: 'सब्जियाँ व मसाले' },
  { id: 'pulses_oilseeds', en: 'Pulses & Oilseeds', hi: 'दालें व तिलहन' },
  { id: 'fruits_cash', en: 'Fruits & Cash Crops', hi: 'फल व नकदी फसलें' },
] as const;

export function CropGuidePage({ language }: { language: Language }) {
  const query = useListCropGuides({
    query: { queryKey: getListCropGuidesQueryKey() },
    request: { responseType: 'json' },
  });
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');

  const hasInvalidPayload = query.isSuccess && !Array.isArray(query.data);
  const crops = (Array.isArray(query.data) ? query.data : []) as ExtendedCropGuide[];
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crops.filter((crop) => {
      const catMatch = category === 'all' || crop.category === category;
      const textMatch =
        !q ||
        crop.nameEnglish.toLowerCase().includes(q) ||
        crop.nameHindi.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [crops, category, search]);

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Know Your Crop', 'अपनी फसल को जानें')}
        title={text(language, 'Crop Guide', 'फसल गाइड')}
        description={text(
          language,
          'Clear guidance on growing seasons, soil, sowing, fertilizer, water, harvesting, and common diseases.',
          'बुवाई का मौसम, मिट्टी, खाद, पानी, कटाई और आम रोगों की सरल जानकारी।',
        )}
      />

      {/* Illustration & Search Bar */}
      <div className="soft-card mb-6 overflow-hidden rounded-2xl">
        <div className="grid items-center md:grid-cols-[210px_1fr]">
          <div className="h-40 w-full bg-[#edf4e7] md:h-full">
            <img
              src={assetUrl('images/crop_care_leaves_1797494667693.jpg')}
              alt={text(language, 'Healthy green wheat and crop leaves illustration', 'स्वस्थ गेहूँ और फसल की पत्तियाँ')}
              referrerPolicy="no-referrer"
              className="h-40 w-full object-cover md:h-full"
            />
          </div>
          <div className="p-4 sm:p-6 space-y-4">
            <div className="relative">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#778575]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="field pl-10"
                placeholder={text(language, 'Search crop name (e.g. Wheat, Apple, Potato)…', 'फसल खोजें (जैसे गेहूँ, सेब, आलू)…')}
                aria-label="Search crops"
                data-testid="input-crop-search"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-10 rounded-xl px-3.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    category === cat.id
                      ? 'bg-[#245c39] text-white'
                      : 'bg-[#f1f3e7] text-[#35533c] hover:bg-[#e5ebd9]'
                  }`}
                  data-testid={`filter-crop-${cat.id}`}
                >
                  {text(language, cat.en, cat.hi)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {query.isLoading ? (
        <StatePanel kind="loading" message={text(language, 'Loading crop guides…', 'फसल गाइड आ रहे हैं…')} language={language} />
      ) : query.isError || hasInvalidPayload ? (
        <StatePanel
          kind="error"
          message={
            query.error instanceof Error && query.error.message
              ? query.error.message
              : text(
                  language,
                  'We could not load crop guides. Please try again.',
                  'फसल गाइड लोड नहीं हो पाए। फिर कोशिश करें।',
                )
          }
          retry={() => query.refetch()}
          language={language}
        />
      ) : !filtered.length ? (
        <StatePanel
          kind="empty"
          message={text(language, 'No crops matched your search. Try choosing All Crops.', 'इस खोज से कोई फसल नहीं मिली। "सभी फसलें" चुनकर देखें।')}
          language={language}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((crop) => (
            <article
              key={crop.id}
              className="soft-card rounded-2xl p-5 sm:p-6"
              data-testid={`guide-${crop.id}`}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#e8e4d7] pb-4">
                <div>
                  <p className="eyebrow">{language === 'hi' ? crop.seasonHindi : crop.seasonEnglish}</p>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#21432c]">
                    {language === 'hi' ? crop.nameHindi : crop.nameEnglish}
                  </h2>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf3e3] text-[#2c6642]">
                  <Sprout size={22} />
                </span>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  [text(language, 'Soil', 'मिट्टी'), language === 'hi' ? crop.soilHindi : crop.soilEnglish],
                  [text(language, 'Water & Irrigation', 'सिंचाई व पानी'), language === 'hi' ? crop.irrigationHindi : crop.irrigationEnglish],
                  ...(crop.sowingEnglish
                    ? [[text(language, 'Sowing', 'बुवाई'), language === 'hi' ? (crop.sowingHindi ?? crop.sowingEnglish) : crop.sowingEnglish]]
                    : []),
                  ...(crop.fertilizerEnglish
                    ? [[text(language, 'Fertilizer Guidance', 'खाद और उर्वरक'), language === 'hi' ? (crop.fertilizerHindi ?? crop.fertilizerEnglish) : crop.fertilizerEnglish]]
                    : []),
                  [text(language, 'Harvesting', 'कटाई'), language === 'hi' ? crop.harvestHindi : crop.harvestEnglish],
                  ...(crop.diseasesEnglish
                    ? [[text(language, 'Common Diseases & Pests', 'आम रोग व कीट'), language === 'hi' ? (crop.diseasesHindi ?? crop.diseasesEnglish) : crop.diseasesEnglish]]
                    : []),
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#827143]">{label}</p>
                    <p className="mt-1 text-sm leading-6 text-[#505f51]">{value}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
