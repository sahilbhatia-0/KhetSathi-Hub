import { type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Droplets,
  Plus,
  Sprout,
  Trash2,
} from 'lucide-react';
import { PageHeading, StatePanel } from '@/components/Shared';
import { apiFetch, text, type Language } from '@/lib/i18n';

interface FarmCrop {
  id: number;
  cropName: string;
  fieldName: string;
  areaLabel: string;
  sowingDate: string;
  expectedHarvestDate: string;
  irrigationReminderDate: string;
  fertilizerReminderDate: string;
  notes: string;
}

interface FarmActivity {
  id: number;
  cropId: number;
  activityType: string;
  title: string;
  scheduledDate: string;
  completed: boolean;
  notes: string;
}

export function MyFarmPage({ language }: { language: Language }) {
  const [crops, setCrops] = useState<FarmCrop[]>([]);
  const [activities, setActivities] = useState<FarmActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // New crop form
  const [cropName, setCropName] = useState('');
  const [fieldName, setFieldName] = useState('');
  const [areaLabel, setAreaLabel] = useState('');
  const [sowingDate, setSowingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expectedHarvestDate, setExpectedHarvestDate] = useState('');
  const [irrigationReminderDate, setIrrigationReminderDate] = useState('');
  const [fertilizerReminderDate, setFertilizerReminderDate] = useState('');
  const [notes, setNotes] = useState('');
  const [savingCrop, setSavingCrop] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Quick activity form
  const [activityCropId, setActivityCropId] = useState<number | ''>('');
  const [activityType, setActivityType] = useState<
    'irrigation' | 'fertilizer' | 'weeding' | 'harvest' | 'other'
  >('irrigation');
  const [activityTitle, setActivityTitle] = useState('');
  const [activityDate, setActivityDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [savingActivity, setSavingActivity] = useState(false);

  const loadFarm = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ crops: FarmCrop[]; activities: FarmActivity[] }>('/api/my-farm');
      const nextCrops = Array.isArray(data?.crops) ? data.crops : null;
      const nextActivities = Array.isArray(data?.activities) ? data.activities : null;
      if (!nextCrops || !nextActivities) {
        throw new Error('Could not load your farm records: unexpected server response.');
      }
      setCrops(nextCrops);
      setActivities(nextActivities);
      setActivityCropId((prev) => {
        if (prev !== '' && nextCrops.some((c) => c.id === prev)) {
          return prev;
        }
        return nextCrops.length > 0 ? nextCrops[0].id : '';
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load your farm records.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFarm();
  }, [loadFarm]);

  const handleAddCrop = async (event: FormEvent) => {
    event.preventDefault();
    if (!cropName.trim() || !sowingDate || savingCrop) return;
    setFormError(null);
    setSavingCrop(true);
    try {
      const created = await apiFetch<FarmCrop>('/api/my-farm/crops', {
        method: 'POST',
        body: JSON.stringify({
          cropName: cropName.trim(),
          fieldName: fieldName.trim(),
          areaLabel: areaLabel.trim(),
          sowingDate,
          expectedHarvestDate,
          irrigationReminderDate,
          fertilizerReminderDate,
          notes: notes.trim(),
        }),
      });
      if (!created || typeof created.id !== 'number') {
        throw new Error('Could not save crop: unexpected server response.');
      }
      setCrops((prev) => [...prev, created]);
      setActivityCropId(created.id);
      setCropName('');
      setFieldName('');
      setAreaLabel('');
      setExpectedHarvestDate('');
      setIrrigationReminderDate('');
      setFertilizerReminderDate('');
      setNotes('');
      setError(null);
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save crop.');
    } finally {
      setSavingCrop(false);
    }
  };

  const handleDeleteCrop = async (id: number) => {
    try {
      await apiFetch(`/api/my-farm/crops/${id}`, { method: 'DELETE' });
      setCrops((prev) => {
        const next = prev.filter((c) => c.id !== id);
        setActivityCropId((selected) =>
          selected === id ? (next.length > 0 ? next[0].id : '') : selected,
        );
        return next;
      });
      setActivities((prev) => prev.filter((a) => a.cropId !== id));
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : text(language, 'Could not delete crop record.', 'फसल रिकॉर्ड हटाया नहीं जा सका।'),
      );
    }
  };

  const handleAddActivity = async (event: FormEvent) => {
    event.preventDefault();
    if (!activityCropId || !activityTitle.trim() || !activityDate || savingActivity) return;
    setSavingActivity(true);
    try {
      const created = await apiFetch<FarmActivity>('/api/my-farm/activities', {
        method: 'POST',
        body: JSON.stringify({
          cropId: Number(activityCropId),
          activityType,
          title: activityTitle.trim(),
          scheduledDate: activityDate,
        }),
      });
      setActivities((prev) => [...prev, created]);
      setActivityTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reminder.');
    } finally {
      setSavingActivity(false);
    }
  };

  const handleToggleActivity = async (act: FarmActivity) => {
    try {
      const updated = await apiFetch<FarmActivity>(`/api/my-farm/activities/${act.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !act.completed }),
      });
      setActivities((prev) => prev.map((a) => (a.id === act.id ? updated : a)));
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : text(language, 'Could not update task.', 'कार्य अपडेट नहीं हो सका।'),
      );
    }
  };

  const handleDeleteActivity = async (id: number) => {
    try {
      await apiFetch(`/api/my-farm/activities/${id}`, { method: 'DELETE' });
      setActivities((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : text(language, 'Could not remove task.', 'कार्य हटाया नहीं जा सका।'),
      );
    }
  };

  const cropNameMap = new Map(crops.map((c) => [c.id, c.cropName]));

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Optional Farm Notebook', 'वैकल्पिक खेत डायरी')}
        title={text(language, 'My Farm', 'मेरा खेत')}
        description={text(
          language,
          'Keep simple records of your planted crops, sowing dates, irrigation and fertilizer reminders, and harvest dates.',
          'अपनी फसलों की बुवाई की तारीख़, सिंचाई और खाद की याद दिलाने वाली तारीख़ें तथा कटाई नोट्स आसानी से रखें।',
        )}
      >
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="primary-btn inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          data-testid="button-toggle-add-crop"
        >
          <Plus size={18} />
          {showAddForm
            ? text(language, 'Close Form', 'फ़ॉर्म बंद करें')
            : text(language, 'Add Crop', 'नई फसल जोड़ें')}
        </button>
      </PageHeading>

      {showAddForm && (
        <form onSubmit={handleAddCrop} className="soft-card mb-8 rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#21432c]">
            {text(language, 'Add a Crop to Your Farm', 'अपने खेत की फसल जोड़ें')}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="farm-crop-name" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                {text(language, 'Crop Name *', 'फसल का नाम *')}
              </label>
              <input
                id="farm-crop-name"
                required
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="field"
                placeholder={text(language, 'e.g. Wheat, Apple, Peas', 'जैसे गेहूँ, सेब, मटर')}
                data-testid="input-farm-crop-name"
              />
            </div>
            <div>
              <label htmlFor="farm-field-name" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                {text(language, 'Plot / Field Name', 'खेत या प्लॉट का नाम')}
              </label>
              <input
                id="farm-field-name"
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                className="field"
                placeholder={text(language, 'e.g. Upper Terrace', 'जैसे ऊपर वाला खेत')}
              />
            </div>
            <div>
              <label htmlFor="farm-area" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                {text(language, 'Area (Bigha / Acre)', 'क्षेत्रफल (बीघा / एकड़)')}
              </label>
              <input
                id="farm-area"
                value={areaLabel}
                onChange={(e) => setAreaLabel(e.target.value)}
                className="field"
                placeholder={text(language, 'e.g. 2 Bigha', 'जैसे 2 बीघा')}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="farm-sowing-date" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                {text(language, 'Sowing Date *', 'बुवाई की तारीख़ *')}
              </label>
              <input
                id="farm-sowing-date"
                type="date"
                required
                value={sowingDate}
                onChange={(e) => setSowingDate(e.target.value)}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="farm-irrigation-date" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                {text(language, 'Next Irrigation Reminder', 'अगली सिंचाई की तारीख़')}
              </label>
              <input
                id="farm-irrigation-date"
                type="date"
                value={irrigationReminderDate}
                onChange={(e) => setIrrigationReminderDate(e.target.value)}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="farm-fertilizer-date" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                {text(language, 'Next Fertilizer Reminder', 'अगली खाद की तारीख़')}
              </label>
              <input
                id="farm-fertilizer-date"
                type="date"
                value={fertilizerReminderDate}
                onChange={(e) => setFertilizerReminderDate(e.target.value)}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="farm-harvest-date" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
                {text(language, 'Expected Harvest Date', 'संभावित कटाई तारीख़')}
              </label>
              <input
                id="farm-harvest-date"
                type="date"
                value={expectedHarvestDate}
                onChange={(e) => setExpectedHarvestDate(e.target.value)}
                className="field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="farm-notes" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
              {text(language, 'Notes (variety, seeds used, etc.)', 'नोट्स (किस्म, बीज आदि)')}
            </label>
            <textarea
              id="farm-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="field"
              placeholder={text(language, 'Optional notes for your own record…', 'अपनी याद के लिए कोई जानकारी लिखें…')}
            />
          </div>

          {formError && (
            <p role="alert" className="rounded-xl border border-[#e3bdb2] bg-[#fbf0ec] px-3.5 py-2.5 text-sm text-[#8a3a28]">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setShowAddForm(false);
              }}
              className="secondary-btn"
            >
              {text(language, 'Cancel', 'रद्द करें')}
            </button>
            <button
              type="submit"
              disabled={savingCrop}
              className="primary-btn"
              data-testid="button-save-crop"
            >
              {savingCrop ? text(language, 'Saving…', 'सहेजा जा रहा है…') : text(language, 'Save Crop', 'फसल सहेजें')}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <StatePanel kind="loading" message={text(language, 'Loading your farm notebook…', 'खेत का रिकॉर्ड लोड हो रहा है…')} language={language} />
      ) : error ? (
        <StatePanel kind="error" message={error} retry={() => void loadFarm()} language={language} />
      ) : crops.length === 0 ? (
        <div className="soft-card rounded-2xl p-8 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef4e3] text-[#245c39]">
            <Sprout size={24} />
          </span>
          <h2 className="text-xl font-extrabold text-[#21432c]">
            {text(language, 'Your Farm Notebook is Empty', 'अभी कोई फसल नहीं जोड़ी गई है')}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5d6c5d]">
            {text(
              language,
              'This section is optional. Tap "Add Crop" whenever you want to keep track of sowing dates, irrigation reminders, fertilizer dates, and harvest timing.',
              'यह अनुभाग पूरी तरह वैकल्पिक है। बुवाई, सिंचाई, खाद और कटाई की तारीख़ें याद रखने के लिए "नई फसल जोड़ें" दबाएँ।',
            )}
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="primary-btn mt-5 inline-flex items-center gap-2"
          >
            <Plus size={18} />
            {text(language, 'Add Your First Crop', 'पहली फसल जोड़ें')}
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] items-start">
          {/* Crops List */}
          <section className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#21432c]">
              {text(language, 'Your Tracked Crops', 'आपकी दर्ज फसलें')}
            </h2>
            {crops.map((crop) => (
              <article
                key={crop.id}
                className="soft-card rounded-2xl p-5 space-y-4"
                data-testid={`farm-crop-${crop.id}`}
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#ebe6d7] pb-3">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#21432c]">{crop.cropName}</h3>
                    {(crop.fieldName || crop.areaLabel) && (
                      <p className="mt-0.5 text-sm text-[#5d6c5d]">
                        {[crop.fieldName, crop.areaLabel].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCrop(crop.id)}
                    aria-label={`Delete ${crop.cropName}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-[#8d4937] hover:bg-[#f8eae6]"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 text-sm tabular-nums">
                  <DateBadge
                    label={text(language, 'Sown on', 'बुवाई')}
                    value={crop.sowingDate}
                  />
                  <DateBadge
                    label={text(language, 'Irrigation', 'सिंचाई')}
                    value={crop.irrigationReminderDate || text(language, 'Not set', 'तय नहीं')}
                    highlight={Boolean(crop.irrigationReminderDate)}
                  />
                  <DateBadge
                    label={text(language, 'Fertilizer', 'खाद')}
                    value={crop.fertilizerReminderDate || text(language, 'Not set', 'तय नहीं')}
                    highlight={Boolean(crop.fertilizerReminderDate)}
                  />
                  <DateBadge
                    label={text(language, 'Harvest', 'कटाई')}
                    value={crop.expectedHarvestDate || text(language, 'Not set', 'तय नहीं')}
                  />
                </div>

                {crop.notes && (
                  <p className="rounded-xl bg-[#f7f5ea] p-3 text-xs leading-5 text-[#516051]">
                    {crop.notes}
                  </p>
                )}
              </article>
            ))}
          </section>

          {/* Activities & Reminders */}
          <aside className="soft-card rounded-2xl p-5 space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef4e3] text-[#245c39]">
                <Droplets size={19} />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-[#21432c]">
                  {text(language, 'Activities & Reminders', 'काम और रिमाइंडर')}
                </h2>
                <p className="text-xs text-[#647364]">
                  {text(language, 'Track irrigation, fertilizer, or weeding tasks', 'सिंचाई, खाद या निराई के काम लिखें')}
                </p>
              </div>
            </div>

            <form onSubmit={handleAddActivity} className="space-y-3 border-b border-[#ebe6d7] pb-4">
              <select
                value={activityCropId}
                onChange={(e) => setActivityCropId(Number(e.target.value))}
                className="field"
                required
              >
                {crops.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.cropName}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={activityType}
                  onChange={(e) =>
                    setActivityType(
                      e.target.value as
                        | 'irrigation'
                        | 'fertilizer'
                        | 'weeding'
                        | 'harvest'
                        | 'other',
                    )
                  }
                  className="field"
                >
                  <option value="irrigation">{text(language, 'Irrigation', 'सिंचाई')}</option>
                  <option value="fertilizer">{text(language, 'Fertilizer', 'खाद')}</option>
                  <option value="weeding">{text(language, 'Weeding', 'निराई')}</option>
                  <option value="harvest">{text(language, 'Harvest', 'कटाई')}</option>
                  <option value="other">{text(language, 'Other', 'अन्य')}</option>
                </select>

                <input
                  type="date"
                  value={activityDate}
                  onChange={(e) => setActivityDate(e.target.value)}
                  className="field"
                  required
                />
              </div>

              <div className="flex gap-2">
                <input
                  value={activityTitle}
                  onChange={(e) => setActivityTitle(e.target.value)}
                  className="field"
                  placeholder={text(language, 'e.g. Give light morning watering', 'जैसे सुबह हल्की सिंचाई करनी है')}
                  required
                />
                <button
                  type="submit"
                  disabled={savingActivity}
                  className="primary-btn px-4 shrink-0"
                  data-testid="button-add-activity"
                >
                  <Plus size={18} />
                </button>
              </div>
            </form>

            {activities.length === 0 ? (
              <p className="text-sm text-[#6b786a]">
                {text(language, 'No activities added yet.', 'अभी कोई काम नहीं जोड़ा गया है।')}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {activities.map((act) => (
                  <li
                    key={act.id}
                    className="flex items-start justify-between gap-2 rounded-xl bg-[#f7f6ec] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => void handleToggleActivity(act)}
                      className="flex items-start gap-2.5 text-left flex-1 min-h-10"
                    >
                      {act.completed ? (
                        <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-[#245c39]" />
                      ) : (
                        <Circle size={19} className="mt-0.5 shrink-0 text-[#869284]" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            act.completed ? 'line-through text-[#7c877a]' : 'text-[#21432c]'
                          }`}
                        >
                          {act.title}
                        </p>
                        <p className="text-xs text-[#667566] flex items-center gap-1.5 mt-0.5 tabular-nums">
                          <span>{cropNameMap.get(act.cropId) ?? ''}</span>
                          <span>·</span>
                          <Calendar size={12} />
                          <span>{act.scheduledDate}</span>
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteActivity(act.id)}
                      aria-label="Remove activity"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#8d4937] hover:bg-[#f7e7e2]"
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function DateBadge({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className={`rounded-xl p-3 ${highlight ? 'bg-[#eef4e3]' : 'bg-[#f6f5eb]'}`}>
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6e7c6d]">{label}</p>
      <p className="mt-1 font-bold text-[#21432c]">{value}</p>
    </div>
  );
}
