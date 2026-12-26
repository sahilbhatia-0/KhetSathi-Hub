import { type FormEvent, useMemo, useState } from 'react';
import { apiFetch, assetUrl, text, type Language } from '@/lib/i18n';
import { HIMACHAL_DISTRICTS, INDIAN_STATES } from '@/data/khetsathiData';
import { BarChart3, Search } from 'lucide-react';
import { PageHeading, StatePanel } from '@/components/Shared';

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

interface MandiResponse {
  status: 'live' | 'unavailable';
  message: string;
  messageHindi?: string;
  source: string;
  records: MandiRecord[];
}

const quickCrops = [
  { en: 'Apple', hi: 'सेब' },
  { en: 'Wheat', hi: 'गेहूँ' },
  { en: 'Rice', hi: 'धान' },
  { en: 'Potato', hi: 'आलू' },
  { en: 'Tomato', hi: 'टमाटर' },
  { en: 'Peas', hi: 'मटर' },
  { en: 'Ginger', hi: 'अदरक' },
  { en: 'Onion', hi: 'प्याज़' },
];

export function MandiPricesPage({ language }: { language: Language }) {
  const [crop, setCrop] = useState('Apple');
  const [state, setState] = useState('Himachal Pradesh');
  const [district, setDistrict] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MandiResponse | null>(null);

  const runSearch = async (nextCrop: string, nextState: string, nextDistrict: string) => {
    if (nextCrop.trim().length < 2) return;
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ crop: nextCrop.trim() });
      if (nextState.trim()) qs.set('state', nextState.trim());
      if (nextDistrict.trim()) qs.set('district', nextDistrict.trim());
      const data = await apiFetch<MandiResponse>(`/api/mandi-prices?${qs.toString()}`);
      if (!data || !Array.isArray(data.records)) {
        throw new Error('Could not read mandi price records from the server.');
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch mandi prices.');
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Official Market Data', 'सरकारी मंडी जानकारी')}
        title={text(language, 'Mandi Prices', 'मंडी भाव')}
        description={text(
          language,
          'Search official AGMARKNET market prices with Himachal Pradesh mandis prioritized. We never show estimated or fabricated prices.',
          'हिमाचल प्रदेश व अन्य राज्यों के सरकारी मंडी भाव देखें। हम कभी भी अनुमानित या नकली भाव नहीं दिखाते।',
        )}
      />

      {/* Header Illustration + Search Form */}
      <div className="soft-card mb-6 overflow-hidden rounded-2xl">
        <div className="grid items-stretch md:grid-cols-[220px_1fr]">
          <div className="h-40 w-full bg-[#edf4e7] md:h-full">
            <img
              src={assetUrl('images/himachal_harvest_market_1797494668847.jpg')}
              alt={text(language, 'Fresh apples, wheat, and vegetables in harvest baskets', 'ताज़ा सेब, गेहूँ और सब्जियों की टोकरी')}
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
                  minLength={2}
                  maxLength={100}
                  required
                  className="field"
                  placeholder={text(language, 'e.g. Apple, Wheat, Potato', 'जैसे सेब, गेहूँ, आलू')}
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
                    setState(e.target.value);
                    setDistrict('');
                  }}
                  className="field"
                  data-testid="select-mandi-state"
                >
                  <option value="">{text(language, 'All India (Himachal first)', 'पूरा भारत (हिमाचल पहले)')}</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="mandi-district" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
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
                    <option value="">{text(language, 'All Himachal districts', 'सभी हिमाचल ज़िले')}</option>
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
                {quickCrops.map((item) => (
                  <button
                    key={item.en}
                    type="button"
                    onClick={() => {
                      const val = language === 'hi' ? item.hi : item.en;
                      setCrop(val);
                      void runSearch(val, state, district);
                    }}
                    className="min-h-9 rounded-lg bg-[#f1f4e8] px-3 text-xs font-semibold text-[#315438] hover:bg-[#e3ead7]"
                  >
                    {text(language, item.en, item.hi)}
                  </button>
                ))}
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

      {!result && !loading && !error ? (
        <div className="soft-card flex min-h-44 flex-col items-center justify-center rounded-2xl px-6 text-center">
          <BarChart3 className="mb-3 text-[#6c865b]" />
          <p className="max-w-md text-sm leading-6 text-[#5f6c5e]">
            {text(
              language,
              'Choose a crop, state, or district and click Search Mandi Prices to view official government market rates.',
              'फसल, राज्य या ज़िला चुनकर "मंडी भाव खोजें" दबाएँ। केवल सरकारी पोर्टल से प्राप्त वास्तविक भाव दिखाए जाते हैं।',
            )}
          </p>
        </div>
      ) : loading ? (
        <StatePanel
          kind="loading"
          message={text(language, 'Looking up official government mandi records…', 'सरकारी मंडी रिकॉर्ड खोजे जा रहे हैं…')}
          language={language}
        />
      ) : error ? (
        <StatePanel
          kind="error"
          message={error}
          retry={() => void runSearch(crop, state, district)}
          language={language}
        />
      ) : (
        result && (
          <section className="space-y-5" data-testid="mandi-results">
            <div
              className={`rounded-2xl border p-4 ${
                result.status === 'live'
                  ? 'border-[#cadbc2] bg-[#eef5e7]'
                  : 'border-[#e6d8b1] bg-[#fcf4de]'
              }`}
            >
              <p className="text-sm font-bold text-[#2f4f32]">
                {result.status === 'live'
                  ? text(language, 'Official Market Records Available', 'सरकारी मंडी रिकॉर्ड उपलब्ध हैं')
                  : text(language, 'Live Data Currently Unavailable', 'लाइव मंडी भाव अभी उपलब्ध नहीं हैं')}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#4d5d4d]">
                {language === 'hi' && result.messageHindi ? result.messageHindi : result.message}
              </p>
              <p className="mt-1 text-xs text-[#6f7b6d]">
                {text(language, 'Source', 'स्रोत')}: {result.source}
              </p>
            </div>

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

            {result.records.length > 0 && (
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
                      <PriceBox label={text(language, 'Minimum', 'न्यूनतम')} value={record.minimumPrice} unit={record.unit} />
                      <PriceBox label={text(language, 'Modal', 'मॉडल')} value={record.modalPrice} unit={record.unit} featured />
                      <PriceBox label={text(language, 'Maximum', 'अधिकतम')} value={record.maximumPrice} unit={record.unit} />
                    </div>
                    <p className="mt-3 text-xs text-[#727d70]">
                      {text(language, 'Last updated', 'अंतिम अपडेट')}: {record.updatedDate}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )
      )}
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
