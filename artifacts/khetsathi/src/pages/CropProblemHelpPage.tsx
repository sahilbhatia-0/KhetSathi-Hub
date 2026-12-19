import { type FormEvent, useState } from 'react';
import {
  getListCropGuidesQueryKey,
  useGetCropAdvice,
  useListCropGuides,
} from '@workspace/api-client-react';
import { AlertTriangle, CheckCircle2, HelpCircle, Send, Sprout } from 'lucide-react';
import { Link } from 'wouter';
import { PageHeading, StatePanel } from '@/components/Shared';
import { text, type Language } from '@/lib/i18n';

const quickSymptoms = [
  {
    en: 'Yellow leaves or wilting',
    hi: 'पीली पत्तियाँ या मुरझाना',
    valueEn: 'Leaves are turning yellow and drooping',
    valueHi: 'पत्तियाँ पीली पड़ रही हैं और मुरझा रही हैं',
  },
  {
    en: 'Spots on leaves or fruit',
    hi: 'पत्तियों या फल पर धब्बे',
    valueEn: 'Brown spots appearing on leaves',
    valueHi: 'पत्तियों पर भूरे धब्बे दिख रहे हैं',
  },
  {
    en: 'Insects or worms',
    hi: 'कीट या इल्ली का असर',
    valueEn: 'Small insects eating the leaves',
    valueHi: 'छोटे कीट पत्तियाँ खा रहे हैं',
  },
];

export function CropProblemHelpPage({ language }: { language: Language }) {
  const guides = useListCropGuides({ query: { queryKey: getListCropGuidesQueryKey() } });
  const advice = useGetCropAdvice();

  const [cropId, setCropId] = useState('wheat');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const crops = Array.isArray(guides.data) ? guides.data : [];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmed = description.trim();
    if (!cropId) {
      setFormError(text(language, 'Please choose a crop first.', 'कृपया पहले एक फसल चुनें।'));
      return;
    }
    if (trimmed.length < 3) {
      setFormError(
        text(
          language,
          'Please describe what you see on the plant in a few words.',
          'कृपया पौधे में दिख रही समस्या को कुछ शब्दों में लिखें।',
        ),
      );
      return;
    }

    advice.mutate({ data: { cropId, description: trimmed } });
  };

  return (
    <div className="page-wrap space-y-6">
      <PageHeading
        eyebrow={text(language, 'Field Checklist', 'खेत जाँच सहायता')}
        title={text(language, 'Crop Problem Help', 'फसल समस्या मदद')}
        description={text(
          language,
          'Choose your crop and describe what you notice on the leaves, stem, or soil to get safe first-step guidance before spraying or treating.',
          'अपनी फसल चुनें और पत्ती, तने या मिट्टी में दिख रहे लक्षण लिखें ताकि छिड़काव से पहले सुरक्षित शुरुआती कदम जान सकें।',
        )}
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form
          onSubmit={handleSubmit}
          className="soft-card rounded-2xl p-5 sm:p-6 space-y-5"
          noValidate
        >
          <div>
            <label
              htmlFor="problem-crop"
              className="mb-1.5 block text-sm font-bold text-[#285C3A]"
            >
              {text(language, '1. Select Crop', '1. फसल चुनें')}
            </label>
            {guides.isLoading ? (
              <p className="text-xs text-[#506353]">
                {text(language, 'Loading crops…', 'फसलें लोड हो रही हैं…')}
              </p>
            ) : (
              <select
                id="problem-crop"
                value={cropId}
                onChange={(e) => setCropId(e.target.value)}
                className="field"
                data-testid="select-problem-crop"
              >
                {crops.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                    {language === 'hi' ? crop.nameHindi : crop.nameEnglish}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#5e8446]">
              {text(language, 'Common signs (tap to fill)', 'आम लक्षण (चुनकर भरें)')}
            </span>
            <div className="flex flex-wrap gap-2">
              {quickSymptoms.map((symptom) => (
                <button
                  key={symptom.en}
                  type="button"
                  onClick={() => setDescription(language === 'hi' ? symptom.valueHi : symptom.valueEn)}
                  className="min-h-9 rounded-lg border border-[#d6dec8] bg-[#f4f7ec] px-3 text-xs font-semibold text-[#285C3A] transition-colors hover:bg-[#e6efe0]"
                >
                  {text(language, symptom.en, symptom.hi)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="problem-description"
              className="mb-1.5 block text-sm font-bold text-[#285C3A]"
            >
              {text(language, '2. Describe the problem', '2. समस्या का विवरण लिखें')}
            </label>
            <textarea
              id="problem-description"
              rows={4}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="field resize-y"
              placeholder={text(
                language,
                'Example: Yellowing on lower wheat leaves after recent rain…',
                'उदाहरण: बारिश के बाद गेहूँ की निचली पत्तियाँ पीली पड़ रही हैं…',
              )}
              data-testid="input-problem-description"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#e7c4ba] bg-[#fbf0ec] p-3 text-sm text-[#8d412f]"
            >
              <AlertTriangle size={17} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={advice.isPending}
            className="primary-btn inline-flex min-h-11 items-center justify-center gap-2"
            data-testid="button-get-crop-advice"
          >
            <Send size={16} />
            {advice.isPending
              ? text(language, 'Checking…', 'जाँच हो रही है…')
              : text(language, 'Get Guidance', 'मार्गदर्शन देखें')}
          </button>
        </form>

        <div className="space-y-4">
          {advice.isPending ? (
            <StatePanel
              kind="loading"
              message={text(language, 'Preparing checklist steps…', 'सुझाव तैयार किए जा रहे हैं…')}
              language={language}
            />
          ) : advice.isError ? (
            <StatePanel
              kind="error"
              message={text(
                language,
                'Could not fetch guidance right now. Please check your input and try again.',
                'अभी मार्गदर्शन नहीं मिल पाया। कृपया विवरण जाँचकर फिर कोशिश करें।',
              )}
              retry={() => advice.mutate({ data: { cropId, description: description.trim() } })}
              language={language}
            />
          ) : advice.data ? (
            <section
              className="soft-card rounded-2xl p-5 sm:p-6 space-y-4"
              data-testid="crop-advice-result"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4e7] text-[#285C3A]">
                  <CheckCircle2 size={20} />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-[#285C3A]">
                    {language === 'hi' ? advice.data.titleHindi : advice.data.titleEnglish}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[#4d5e4f]">
                    {language === 'hi' ? advice.data.messageHindi : advice.data.messageEnglish}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#eae5d6] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5e8446]">
                  {text(language, 'Safe Next Steps', 'सुरक्षित अगले कदम')}
                </p>
                <ul className="mt-2.5 space-y-2 text-sm leading-6 text-[#3f5241]">
                  {(language === 'hi' ? advice.data.stepsHindi : advice.data.stepsEnglish).map(
                    (step) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#285C3A]" />
                        <span>{step}</span>
                      </li>
                    ),
                  )}
                </ul>
              </div>

              {advice.data.consultExpert && (
                <div className="rounded-xl border border-[#e6d8b1] bg-[#fcf4de] p-3.5 text-sm leading-6 text-[#5f4d20]">
                  <p className="font-bold">
                    {text(language, 'Consult a Local Expert', 'स्थानीय विशेषज्ञ से सलाह लें')}
                  </p>
                  <p className="mt-0.5">
                    {language === 'hi'
                      ? advice.data.expertMessageHindi
                      : advice.data.expertMessageEnglish}
                  </p>
                </div>
              )}

              <p className="text-xs leading-5 text-[#6b7869]">
                {language === 'hi' ? advice.data.disclaimerHindi : advice.data.disclaimerEnglish}
              </p>
            </section>
          ) : (
            <div className="soft-card flex min-h-56 flex-col items-center justify-center rounded-2xl p-6 text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf4e7] text-[#285C3A]">
                <HelpCircle size={24} />
              </span>
              <h2 className="text-base font-bold text-[#285C3A]">
                {text(language, 'Practical Field Steps', 'व्यावहारिक खेत सलाह')}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm leading-6 text-[#556657]">
                {text(
                  language,
                  'Select a crop and describe a symptom to get safe inspection steps. For confirmed diagnoses, always consult your nearest Krishi Vigyan Kendra (KVK).',
                  'फसल चुनें और लक्षण लिखें। सटीक जाँच और दवा की पुष्टि के लिए हमेशा अपने नज़दीकी कृषि विज्ञान केंद्र (KVK) से संपर्क करें।',
                )}
              </p>
              <Link
                href="/crop-guide"
                className="quiet-link mt-4 inline-flex items-center gap-1.5 text-sm font-bold"
              >
                <Sprout size={15} />
                {text(language, 'Browse Crop Guide →', 'फसल गाइड देखें →')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
