import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, ExternalLink, Info, Search } from 'lucide-react';
import { PageHeading, StatePanel } from '@/components/Shared';
import { HIMACHAL_DISTRICTS, INDIAN_STATES } from '@/data/khetsathiData';
import { apiFetch, assetUrl, text, type Language } from '@/lib/i18n';

interface MandiRecord {
  crop: string;
  market: string;
  district: string;
  state: string;
  variety: string;
  unit: string;
  minimumPrice: number;
  maximumPrice: number;
  modalPrice: number;
  updatedDate: string;
}

interface MandiReferenceRecord {
  id: string;
  crop: string;
  cropHindi: string;
  unit: string;
  minimumPrice?: number;
  maximumPrice?: number;
  modalPrice: number;
  reportingDate: string;
  reportingDateHindi: string;
  region: 'himachal-pradesh' | 'all-india';
  state: string;
  sourceName: string;
  sourceUrl: string;
}

interface ReferenceMeta {
  titleEn: string;
  titleHi: string;
  reportingDate: string;
  reportingDateHindi: string;
  unit: string;
  sourceName: string;
  sourceUrl: string;
}

interface MandiReferenceData {
  isReference: true;
  notice: string;
  noticeHindi: string;
  himachalMeta: ReferenceMeta;
  allIndiaMeta: ReferenceMeta;
  stateFilterNote: string | null;
  stateFilterNoteHindi: string | null;
  himachalPradesh: MandiReferenceRecord[];
  allIndia: MandiReferenceRecord[];
}

interface MandiResponse {
  status: 'live' | 'unavailable';
  message: string;
  messageHindi?: string;
  source: string;
  records: MandiRecord[];
  referenceData?: MandiReferenceData;
}

const quickCrops = [
  { en: 'All', hi: 'सभी', query: '' },
  { en: 'Cauliflower', hi: 'फूलगोभी', query: 'Cauliflower' },
  { en: 'Onion', hi: 'प्याज़', query: 'Onion' },
  { en: 'Capsicum', hi: 'शिमला मिर्च', query: 'Capsicum' },
  { en: 'Potato', hi: 'आलू', query: 'Potato' },
  { en: 'Cabbage', hi: 'पत्तागोभी', query: 'Cabbage' },
  { en: 'Ginger', hi: 'अदरक', query: 'Ginger' },
  { en: 'Carrot', hi: 'गाजर', query: 'Carrot' },
  { en: 'Wheat', hi: 'गेहूँ', query: 'Wheat' },
  { en: 'Paddy', hi: 'धान', query: 'Paddy' },
  { en: 'Maize', hi: 'मक्का', query: 'Maize' },
  { en: 'Mustard', hi: 'सरसों', query: 'Mustard' },
  { en: 'Soybean', hi: 'सोयाबीन', query: 'Soybean' },
  { en: 'Tomato', hi: 'टमाटर', query: 'Tomato' },
  { en: 'Cotton', hi: 'कपास', query: 'Cotton' },
  { en: 'Sugarcane', hi: 'गन्ना', query: 'Sugarcane' },
];

export function MandiPricesPage({ language }: { language: Language }) {
  const [crop, setCrop] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MandiResponse | null>(null);

  const runSearch = useCallback(
    async (nextCrop: string, nextState: string, nextDistrict: string) => {
      setLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams();
        if (nextCrop.trim()) qs.set('crop', nextCrop.trim());
        if (nextState.trim()) qs.set('state', nextState.trim());
        if (nextDistrict.trim()) qs.set('district', nextDistrict.trim());
        const queryString = qs.toString();
        const url = queryString ? `/api/mandi-prices?${queryString}` : '/api/mandi-prices';
        const data = await apiFetch<MandiResponse>(url);
        if (!data || !Array.isArray(data.records)) {
          throw new Error('Could not read mandi price records from the server.');
        }
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch mandi prices.');
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Load reference prices (or live feed once configured) automatically on mount
  useEffect(() => {
    void runSearch('', '', '');
  }, [runSearch]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void runSearch(crop, state, district);
  };

  const comparison = useMemo(() => {
    if (!result?.records.length) return null;
    const sorted = [...result.records].sort((a, b) => a.modalPrice - b.modalPrice);
    return {
      lowest: sorted[0],
      highest: sorted[sorted.length - 1],
    };
  }, [result]);

  const referenceData = result?.status !== 'live' ? result?.referenceData : undefined;
  const hasAnyReferenceMatch = Boolean(
    referenceData &&
      (referenceData.himachalPradesh.length > 0 || referenceData.allIndia.length > 0),
  );

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Market Information', 'मंडी जानकारी')}
        title={text(language, 'Mandi Prices', 'मंडी भाव')}
        description={text(
          language,
          'Uses official AGMARKNET live prices when configured, and displays researched Reference Prices when live data is unavailable.',
          'कॉन्फ़िगर होने पर सरकारी AGMARKNET लाइव भाव दिखाता है, और लाइव डेटा उपलब्ध न होने पर शोध किए गए संदर्भ भाव दिखाता है।',
        )}
      />

      {/* Header Illustration + Search & Filters */}
      <div className="soft-card mb-6 overflow-hidden rounded-2xl">
        <div className="grid items-stretch md:grid-cols-[220px_1fr]">
          <div className="h-40 w-full bg-[#edf4e7] md:h-full">
            <img
              src={assetUrl('images/himachal_harvest_market_1797494668847.jpg')}
              alt={text(
                language,
                'Fresh apples, wheat, and vegetables in harvest baskets',
                'ताज़ा सेब, गेहूँ और सब्जियों की टोकरी',
              )}
              referrerPolicy="no-referrer"
              className="h-40 w-full object-cover md:h-full"
            />
          </div>
          <form onSubmit={submit} className="p-4 sm:p-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="mandi-crop" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                  {text(language, 'Crop', 'फसल')}
                </label>
                <input
                  id="mandi-crop"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  maxLength={100}
                  className="field"
                  placeholder={text(
                    language,
                    'All crops (or e.g. Potato, Wheat)',
                    'सभी फसलें (या जैसे आलू, गेहूँ)',
                  )}
                  data-testid="input-mandi-crop"
                />
              </div>

              <div>
                <label htmlFor="mandi-state" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                  {text(language, 'State (Himachal prioritized)', 'राज्य (हिमाचल प्राथमिकता)')}
                </label>
                <select
                  id="mandi-state"
                  value={state}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setState(nextState);
                    setDistrict('');
                    void runSearch(crop, nextState, '');
                  }}
                  className="field"
                  data-testid="select-mandi-state"
                >
                  <option value="">
                    {text(language, 'All India (Himachal first)', 'पूरा भारत (हिमाचल पहले)')}
                  </option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="mandi-district"
                  className="mb-1.5 block text-sm font-bold text-[#2b4c32]"
                >
                  {text(language, 'District (optional)', 'ज़िला (वैकल्पिक)')}
                </label>
                {state === 'Himachal Pradesh' ? (
                  <select
                    id="mandi-district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="field"
                    data-testid="select-mandi-district"
                  >
                    <option value="">
                      {text(language, 'All Himachal districts', 'सभी हिमाचल ज़िले')}
                    </option>
                    {HIMACHAL_DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="mandi-district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    maxLength={100}
                    className="field"
                    placeholder={text(language, 'e.g. Shimla, Ludhiana', 'जैसे शिमला, लुधियाना')}
                    data-testid="input-mandi-district"
                  />
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {quickCrops.map((item) => {
                  const isActive =
                    item.query === ''
                      ? crop.trim() === ''
                      : crop.trim().toLowerCase() === item.query.toLowerCase() ||
                        crop.trim() === item.hi;
                  return (
                    <button
                      key={item.en}
                      type="button"
                      onClick={() => {
                        const val = item.query === '' ? '' : language === 'hi' ? item.hi : item.en;
                        setCrop(val);
                        void runSearch(item.query, state, district);
                      }}
                      className={`min-h-9 rounded-lg px-3 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#245c39] text-white'
                          : 'bg-[#f1f4e8] text-[#315438] hover:bg-[#e3ead7]'
                      }`}
                    >
                      {text(language, item.en, item.hi)}
                    </button>
                  );
                })}
              </div>
              <button
                type="submit"
                className="primary-btn inline-flex items-center justify-center gap-2 whitespace-nowrap"
                data-testid="button-mandi-search"
              >
                <Search size={17} />
                {text(language, 'Search Mandi Prices', 'मंडी भाव खोजें')}
              </button>
            </div>
          </form>
        </div>
      </div>

      {loading ? (
        <StatePanel
          kind="loading"
          message={text(language, 'Loading mandi price records…', 'मंडी भाव लोड हो रहे हैं…')}
          language={language}
        />
      ) : error ? (
        <StatePanel
          kind="error"
          message={error}
          retry={() => void runSearch(crop, state, district)}
          language={language}
        />
      ) : result ? (
        <section className="space-y-6" data-testid="mandi-results">
          {/* Status Banner */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 ${
              result.status === 'live'
                ? 'border-[#cadbc2] bg-[#eef5e7]'
                : 'border-[#e6d8b1] bg-[#fcf4de]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Info size={16} className="shrink-0 text-[#66511c]" />
              <p className="text-sm font-extrabold text-[#2f4f32]">
                {result.status === 'live'
                  ? text(language, 'Official Live AGMARKNET Records', 'सरकारी लाइव AGMARKNET रिकॉर्ड')
                  : text(language, 'Reference Prices', 'संदर्भ भाव (Reference Prices)')}
              </p>
            </div>
            <p className="mt-1.5 text-sm leading-6 text-[#4d5d4d]">
              {language === 'hi' && result.messageHindi ? result.messageHindi : result.message}
            </p>
            {referenceData && (
              <p className="mt-2 rounded-xl bg-white/70 px-3 py-2 text-xs font-semibold text-[#5e4b15]">
                {language === 'hi' ? referenceData.noticeHindi : referenceData.notice}
              </p>
            )}
            <p className="mt-2 text-xs text-[#6f7b6d]">
              {text(language, 'Source', 'स्रोत')}: {result.source}
            </p>
          </div>

          {/* LIVE AGMARKNET RESULTS (PRIMARY SOURCE) */}
          {result.status === 'live' && (
            <>
              {comparison && comparison.lowest.market !== comparison.highest.market && (
                <div className="soft-card rounded-2xl p-5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#6f7e63]">
                    {text(language, 'Price Comparison Across Returned Mandis', 'मंडियों के बीच भाव तुलना')}
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#f5f4ea] p-3.5">
                      <p className="text-xs font-semibold text-[#6a7768]">
                        {text(language, 'Lowest Modal Price', 'सबसे कम मॉडल भाव')}
                      </p>
                      <p className="mt-1 text-lg font-extrabold text-[#21432c] tabular-nums">
                        ₹{comparison.lowest.modalPrice.toLocaleString('en-IN')} / quintal
                      </p>
                      <p className="text-xs text-[#546554]">
                        {comparison.lowest.market}, {comparison.lowest.district} ({comparison.lowest.state})
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#eef4e3] p-3.5">
                      <p className="text-xs font-semibold text-[#47674b]">
                        {text(language, 'Highest Modal Price', 'सबसे अधिक मॉडल भाव')}
                      </p>
                      <p className="mt-1 text-lg font-extrabold text-[#21432c] tabular-nums">
                        ₹{comparison.highest.modalPrice.toLocaleString('en-IN')} / quintal
                      </p>
                      <p className="text-xs text-[#47674b]">
                        {comparison.highest.market}, {comparison.highest.district} ({comparison.highest.state})
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid gap-3">
                {result.records.map((record, index) => (
                  <article
                    key={`${record.market}-${record.crop}-${index}`}
                    className="soft-card rounded-2xl p-4 sm:p-5"
                    data-testid={`mandi-record-${index}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#ebe6d8] pb-3">
                      <div>
                        <h2 className="text-lg font-bold capitalize text-[#21432c]">{record.crop}</h2>
                        <p className="mt-0.5 text-sm text-[#566655]">
                          {record.market} · {record.district} · {record.state}
                        </p>
                      </div>
                      <p className="text-xs font-semibold text-[#6e7b6a]">
                        {text(language, 'Variety', 'किस्म')}: {record.variety}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-4 tabular-nums">
                      <PriceBox
                        label={text(language, 'Minimum', 'न्यूनतम')}
                        value={record.minimumPrice}
                        unit={record.unit}
                      />
                      <PriceBox
                        label={text(language, 'Modal', 'मॉडल')}
                        value={record.modalPrice}
                        unit={record.unit}
                        featured
                      />
                      <PriceBox
                        label={text(language, 'Maximum', 'अधिकतम')}
                        value={record.maximumPrice}
                        unit={record.unit}
                      />
                    </div>
                    <p className="mt-3 text-xs text-[#727d70]">
                      {text(language, 'Last updated', 'अंतिम अपडेट')}: {record.updatedDate}
                    </p>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* RESEARCHED REFERENCE PRICES (WHEN LIVE FEED IS UNAVAILABLE) */}
          {referenceData && (
            <div className="space-y-8">
              {referenceData.stateFilterNote && (
                <div className="rounded-xl border border-[#dfe5d6] bg-[#f5f7f0] px-4 py-3 text-xs leading-5 text-[#495b49]">
                  {language === 'hi' && referenceData.stateFilterNoteHindi
                    ? referenceData.stateFilterNoteHindi
                    : referenceData.stateFilterNote}
                </div>
              )}

              {!hasAnyReferenceMatch ? (
                <div className="soft-card flex min-h-40 flex-col items-center justify-center rounded-2xl px-6 py-8 text-center">
                  <BarChart3 className="mb-3 text-[#6c865b]" />
                  <p className="max-w-md text-sm leading-6 text-[#5f6c5e]">
                    {text(
                      language,
                      `No Reference Prices found matching "${crop.trim()}". Click "All" to view all Himachal Pradesh and All-India reference rates.`,
                      `"${crop.trim()}" के लिए कोई संदर्भ भाव नहीं मिला। सभी हिमाचल प्रदेश और अखिल भारतीय संदर्भ भाव देखने के लिए "सभी" चुनें।`,
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCrop('');
                      setState('');
                      setDistrict('');
                      void runSearch('', '', '');
                    }}
                    className="secondary-btn mt-4"
                  >
                    {text(language, 'Show All Reference Prices', 'सभी संदर्भ भाव देखें')}
                  </button>
                </div>
              ) : (
                <>
                  {/* Section 1: Himachal Pradesh Reference Prices */}
                  {referenceData.himachalPradesh.length > 0 && (
                    <section
                      className="space-y-4"
                      data-testid="mandi-reference-himachal"
                    >
                      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#e3dfc8] pb-3">
                        <div>
                          <p className="eyebrow">
                            {text(language, 'Reference Prices · Himachal Pradesh', 'संदर्भ भाव · हिमाचल प्रदेश')}
                          </p>
                          <h2 className="mt-0.5 text-xl font-extrabold text-[#21432c]">
                            {language === 'hi'
                              ? referenceData.himachalMeta.titleHi
                              : referenceData.himachalMeta.titleEn}
                          </h2>
                          <p className="mt-1 text-xs text-[#5d6c5d]">
                            {text(language, 'Reporting date', 'रिपोर्टिंग तारीख़')}:{' '}
                            <strong className="text-[#2b4c32]">
                              {language === 'hi'
                                ? referenceData.himachalMeta.reportingDateHindi
                                : referenceData.himachalMeta.reportingDate}
                            </strong>{' '}
                            · {text(language, 'Unit: INR per quintal', 'इकाई: रुपये प्रति क्विंटल')}
                          </p>
                        </div>
                        <a
                          href={referenceData.himachalMeta.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245c39] hover:underline underline-offset-4"
                        >
                          {text(language, 'Source: farmer.in (HP)', 'स्रोत: farmer.in (हिमाचल)')}
                          <ExternalLink size={13} />
                        </a>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        {referenceData.himachalPradesh.map((item) => (
                          <article
                            key={item.id}
                            className="soft-card rounded-2xl p-4 sm:p-5"
                            data-testid={`mandi-ref-${item.id}`}
                          >
                            <div className="flex items-start justify-between gap-2 border-b border-[#ebe6d8] pb-3">
                              <div>
                                <h3 className="text-lg font-extrabold text-[#21432c]">
                                  {language === 'hi' ? item.cropHindi : item.crop}
                                </h3>
                                <p className="mt-0.5 text-xs text-[#5d6c5d]">
                                  {language === 'hi' ? item.crop : item.cropHindi} ·{' '}
                                  {text(language, 'Himachal Pradesh', 'हिमाचल प्रदेश')}
                                </p>
                              </div>
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7f6a2e]">
                                {text(language, 'Reference Price', 'संदर्भ भाव')}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 pt-3.5 tabular-nums">
                              <PriceBox
                                label={text(language, 'Minimum', 'न्यूनतम')}
                                value={item.minimumPrice ?? item.modalPrice}
                                unit={item.unit}
                              />
                              <PriceBox
                                label={text(language, 'Modal', 'मॉडल')}
                                value={item.modalPrice}
                                unit={item.unit}
                                featured
                              />
                              <PriceBox
                                label={text(language, 'Maximum', 'अधिकतम')}
                                value={item.maximumPrice ?? item.modalPrice}
                                unit={item.unit}
                              />
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Section 2: All-India Reference Prices */}
                  {referenceData.allIndia.length > 0 && (
                    <section
                      className="space-y-4"
                      data-testid="mandi-reference-india"
                    >
                      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#e3dfc8] pb-3">
                        <div>
                          <p className="eyebrow">
                            {text(language, 'Reference Prices · National', 'संदर्भ भाव · राष्ट्रीय')}
                          </p>
                          <h2 className="mt-0.5 text-xl font-extrabold text-[#21432c]">
                            {language === 'hi'
                              ? referenceData.allIndiaMeta.titleHi
                              : referenceData.allIndiaMeta.titleEn}
                          </h2>
                          <p className="mt-1 text-xs text-[#5d6c5d]">
                            {text(language, 'Reporting date', 'रिपोर्टिंग तारीख़')}:{' '}
                            <strong className="text-[#2b4c32]">
                              {language === 'hi'
                                ? referenceData.allIndiaMeta.reportingDateHindi
                                : referenceData.allIndiaMeta.reportingDate}
                            </strong>{' '}
                            · {text(language, 'Unit: INR per quintal', 'इकाई: रुपये प्रति क्विंटल')}
                          </p>
                        </div>
                        <a
                          href={referenceData.allIndiaMeta.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245c39] hover:underline underline-offset-4"
                        >
                          {text(language, 'Source: farmer.in (All India)', 'स्रोत: farmer.in (पूरा भारत)')}
                          <ExternalLink size={13} />
                        </a>
                      </div>

                      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {referenceData.allIndia.map((item) => (
                          <article
                            key={item.id}
                            className="soft-card rounded-2xl p-4 flex items-center justify-between gap-3"
                            data-testid={`mandi-ref-${item.id}`}
                          >
                            <div>
                              <h3 className="text-base font-extrabold text-[#21432c]">
                                {language === 'hi' ? item.cropHindi : item.crop}
                              </h3>
                              <p className="text-xs text-[#647364]">
                                {language === 'hi' ? item.crop : item.cropHindi} ·{' '}
                                {text(language, 'Reference Price', 'संदर्भ भाव')}
                              </p>
                            </div>
                            <div className="rounded-xl bg-[#edf3e2] px-3.5 py-2.5 text-right tabular-nums shrink-0">
                              <p className="text-base font-extrabold text-[#21432c]">
                                ₹{item.modalPrice.toLocaleString('en-IN')}
                              </p>
                              <p className="text-[10.5px] text-[#5c6d5c]">{item.unit}</p>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}

                  <p className="rounded-xl border border-[#e3dfc8] bg-[#f8f7ef] px-4 py-3 text-xs leading-5 text-[#5a695a]">
                    <strong className="text-[#21432c]">
                      {text(language, 'Notice:', 'सूचना:')}
                    </strong>{' '}
                    {language === 'hi' ? referenceData.noticeHindi : referenceData.notice}{' '}
                    {text(
                      language,
                      'These are researched Reference Prices, not live or real-time rates.',
                      'ये शोध किए गए संदर्भ भाव हैं, लाइव या रीयल-टाइम भाव नहीं हैं।',
                    )}
                  </p>
                </>
              )}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}

function PriceBox({
  label,
  value,
  unit,
  featured,
}: {
  label: string;
  value: number;
  unit: string;
  featured?: boolean;
}) {
  return (
    <div className={`rounded-xl px-3 py-3 ${featured ? 'bg-[#edf3e2]' : 'bg-[#f6f4e9]'}`}>
      <p className="text-[11px] font-semibold text-[#6a7768]">{label}</p>
      <p className="mt-1 text-base font-extrabold text-[#21432c]">
        ₹{value.toLocaleString('en-IN')}
      </p>
      <p className="text-[10.5px] text-[#727d70]">{unit}</p>
    </div>
  );
}
