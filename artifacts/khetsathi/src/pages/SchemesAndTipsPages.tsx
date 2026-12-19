import { useState } from 'react';
import { ExternalLink, Landmark, Lightbulb } from 'lucide-react';
import { PageHeading } from '@/components/Shared';
import { FARMING_TIPS, GOVERNMENT_SCHEMES } from '@/data/khetsathiData';
import { text, type Language } from '@/lib/i18n';

export function SchemesPage({ language }: { language: Language }) {
  const [regionFilter, setRegionFilter] = useState<'all' | 'central' | 'himachal'>('all');

  const schemes = GOVERNMENT_SCHEMES.filter(
    (s) => regionFilter === 'all' || s.region === regionFilter,
  );

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Farmer Support Programs', 'किसान कल्याण योजनाएँ')}
        title={text(language, 'Government Schemes', 'सरकारी योजनाएँ')}
        description={text(
          language,
          'Clear, simple guides to major Central Government and Himachal Pradesh agricultural schemes, with official links.',
          'केंद्र सरकार और हिमाचल प्रदेश की प्रमुख कृषि योजनाओं की सरल जानकारी और आधिकारिक वेबसाइट लिंक।',
        )}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'all', en: 'All Schemes', hi: 'सभी योजनाएँ' },
          { id: 'central', en: 'Central India Schemes', hi: 'केंद्र सरकार योजनाएँ' },
          { id: 'himachal', en: 'Himachal Pradesh Schemes', hi: 'हिमाचल प्रदेश योजनाएँ' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setRegionFilter(item.id as 'all' | 'central' | 'himachal')}
            className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors ${
              regionFilter === item.id
                ? 'bg-[#245c39] text-white'
                : 'bg-[#f1f3e7] text-[#325138] hover:bg-[#e5ebd8]'
            }`}
          >
            {text(language, item.en, item.hi)}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {schemes.map((scheme) => (
          <article key={scheme.id} className="soft-card rounded-2xl p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ebe6d7] pb-4">
              <div>
                <p className="eyebrow">
                  {scheme.region === 'himachal'
                    ? text(language, 'Himachal Pradesh', 'हिमाचल प्रदेश')
                    : text(language, 'Government of India', 'भारत सरकार')}
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#21432c] sm:text-2xl">
                  {text(language, scheme.nameEn, scheme.nameHi)}
                </h2>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eef4e3] text-[#245c39]">
                <Landmark size={21} />
              </span>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#827143]">
                  {text(language, 'What is this scheme?', 'यह योजना क्या है?')}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[#4d5d4d]">
                  {text(language, scheme.whatEn, scheme.whatHi)}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#827143]">
                  {text(language, 'Who can apply?', 'कौन आवेदन कर सकता है?')}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[#4d5d4d]">
                  {text(language, scheme.whoEn, scheme.whoHi)}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#827143]">
                  {text(language, 'Benefits', 'मुख्य लाभ')}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[#4d5d4d]">
                  {text(language, scheme.benefitsEn, scheme.benefitsHi)}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#827143]">
                  {text(language, 'Documents required', 'जरूरी दस्तावेज़')}
                </h3>
                <ul className="mt-1.5 space-y-1 text-sm leading-6 text-[#4d5d4d] list-disc pl-5">
                  {(language === 'hi' ? scheme.documentsHi : scheme.documentsEn).map((doc, idx) => (
                    <li key={idx}>{doc}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-[#f7f5ea] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6f7e63]">
                  {text(language, 'How to apply', 'आवेदन कैसे करें')}
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#475747]">
                  {text(language, scheme.howToApplyEn, scheme.howToApplyHi)}
                </p>
              </div>
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-btn inline-flex min-h-11 shrink-0 items-center justify-center gap-2 text-sm whitespace-nowrap"
              >
                {scheme.officialLabel}
                <ExternalLink size={15} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

const tipCategories = [
  { id: 'all', en: 'All Tips', hi: 'सभी सुझाव' },
  { id: 'seasonal', en: 'Seasonal', hi: 'मौसमी खेती' },
  { id: 'organic', en: 'Organic', hi: 'जैविक खेती' },
  { id: 'water', en: 'Water Saving', hi: 'जल संरक्षण' },
  { id: 'soil', en: 'Soil Health', hi: 'मिट्टी की सेहत' },
  { id: 'pest', en: 'Pest Prevention', hi: 'कीट रोकथाम' },
  { id: 'protection', en: 'Crop Protection', hi: 'फसल सुरक्षा' },
  { id: 'sustainable', en: 'Sustainable', hi: 'टिकाऊ खेती' },
] as const;

export function FarmingTipsPage({ language }: { language: Language }) {
  const [category, setCategory] = useState<string>('all');

  const tips = FARMING_TIPS.filter((t) => category === 'all' || t.category === category);

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Daily Field Wisdom', 'रोज़मर्रा की खेती जानकारी')}
        title={text(language, 'Practical Farming Tips', 'उपयोगी खेती सुझाव')}
        description={text(
          language,
          'Short, easy-to-follow tips for water saving, healthy soil, organic inputs, and pest prevention.',
          'पानी बचाने, मिट्टी स्वस्थ रखने, जैविक खाद और फसल सुरक्षा के सरल व व्यावहारिक सुझाव।',
        )}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {tipCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`min-h-10 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
              category === cat.id
                ? 'bg-[#245c39] text-white'
                : 'bg-[#f1f3e7] text-[#35533c] hover:bg-[#e5ebd9]'
            }`}
          >
            {text(language, cat.en, cat.hi)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {tips.map((tip) => (
          <article key={tip.id} className="soft-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fbf2ce] text-[#7a621c]">
                <Lightbulb size={20} />
              </span>
              <div>
                <p className="eyebrow">{text(language, tip.categoryEn, tip.categoryHi)}</p>
                <h2 className="mt-1 text-lg font-extrabold text-[#21432c]">
                  {text(language, tip.titleEn, tip.titleHi)}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#505f51]">
                  {text(language, tip.bodyEn, tip.bodyHi)}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
