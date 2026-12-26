import { type FormEvent, type ReactNode, useState } from 'react';
import { getGetWeatherQueryKey, useGetWeather } from '@workspace/api-client-react';
import type { WeatherReport } from '@workspace/api-client-react';
import {
  CloudRain,
  CloudSun,
  Droplets,
  Leaf,
  MapPin,
  Search,
  Thermometer,
  Umbrella,
  Wind,
} from 'lucide-react';
import { PageHeading, StatePanel } from '@/components/Shared';
import { QUICK_WEATHER_CITIES } from '@/data/khetsathiData';
import { text, type Language } from '@/lib/i18n';

interface ExtendedWeatherReport extends WeatherReport {
  currentRainChancePercent?: number;
  farmingTipEnglish?: string;
  farmingTipHindi?: string;
}

function formatObservedAt(value: string, language: Language): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || '—';
  return date.toLocaleString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function formatForecastDate(value: string, language: Language): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || '—';
  return date.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function isValidWeatherReport(value: unknown): value is ExtendedWeatherReport {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<ExtendedWeatherReport>;
  return (
    typeof candidate.location === 'string' &&
    Number.isFinite(candidate.temperatureCelsius) &&
    Array.isArray(candidate.forecast)
  );
}

export function WeatherPage({ language }: { language: Language }) {
  const [city, setCity] = useState('Shimla');
  const [search, setSearch] = useState('Shimla');
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const params = { location: search || 'Shimla' };
  const query = useGetWeather(params, {
    query: { enabled: !!search, queryKey: getGetWeatherQueryKey(params) },
    request: { responseType: 'json' },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setLocationError(null);
    if (city.trim().length >= 2) {
      setSearch(city.trim());
    }
  };

  const handleUseMyLocation = () => {
    setLocationError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setCity('Shimla');
      setSearch('Shimla');
      setLocationError(
        text(
          language,
          'Location detection is not available on this device. Showing Shimla instead.',
          'इस डिवाइस पर लोकेशन पता उपलब्ध नहीं है। शिमला का मौसम दिखाया जा रहा है।',
        ),
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(4);
        const lon = position.coords.longitude.toFixed(4);
        const coords = `${lat},${lon}`;
        setCity(coords);
        setSearch(coords);
        setLocating(false);
      },
      (geoErr) => {
        setLocating(false);
        setCity('Shimla');
        setSearch('Shimla');
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationError(
            text(
              language,
              'Location permission was denied. Showing default weather for Shimla instead — you can also search your city manually.',
              'लोकेशन की अनुमति नहीं मिली। शिमला का डिफ़ॉल्ट मौसम दिखाया जा रहा है — आप अपना शहर भी खोज सकते हैं।',
            ),
          );
        } else {
          setLocationError(
            text(
              language,
              'Could not detect your current location right now. Showing default weather for Shimla instead.',
              'अभी आपकी लोकेशन पता नहीं चल सकी। शिमला का डिफ़ॉल्ट मौसम दिखाया जा रहा है।',
            ),
          );
        }
      },
      { timeout: 10_000, maximumAge: 300_000 },
    );
  };

  const hasInvalidPayload = query.isSuccess && !isValidWeatherReport(query.data);
  const report = isValidWeatherReport(query.data) ? query.data : undefined;

  return (
    <div className="page-wrap">
      <PageHeading
        eyebrow={text(language, 'Look Ahead', 'आगे की तैयारी')}
        title={text(language, 'Weather & Field Advice', 'मौसम और खेती सलाह')}
        description={text(
          language,
          'Check live weather, rain probability, humidity, wind, seven-day forecast, and simple farming suggestions.',
          'ताज़ा तापमान, बारिश की संभावना, नमी, हवा, 7 दिन का पूर्वानुमान और आसान खेती सलाह देखें।',
        )}
      />

      <div className="soft-card mb-6 rounded-2xl p-4 sm:p-5 space-y-3">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="weather-city">
            {text(language, 'City', 'शहर')}
          </label>
          <input
            id="weather-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="field"
            minLength={2}
            maxLength={100}
            placeholder={text(language, 'Enter your city (e.g. Shimla, Kangra, Patna)', 'अपना शहर लिखें (जैसे शिमला, कांगड़ा, पटना)')}
            data-testid="input-weather-city"
          />
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="secondary-btn inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
            data-testid="button-weather-locate"
          >
            <MapPin size={16} />
            {locating
              ? text(language, 'Locating…', 'खोज रहे हैं…')
              : text(language, 'Use My Location', 'मेरी लोकेशन')}
          </button>
          <button
            type="submit"
            className="primary-btn inline-flex items-center justify-center gap-2 sm:min-w-[170px] whitespace-nowrap"
            data-testid="button-weather-search"
          >
            <Search size={17} />
            {text(language, 'Get Forecast', 'मौसम देखें')}
          </button>
        </form>

        {locationError && (
          <p className="rounded-xl border border-[#e6d8b1] bg-[#fcf4de] px-3 py-2 text-xs text-[#6a5219]">
            {locationError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#6b786a]">
            {text(language, 'Quick select:', 'शीघ्र चुनें:')}
          </span>
          {QUICK_WEATHER_CITIES.map((quickCity) => (
            <button
              key={quickCity}
              type="button"
              onClick={() => {
                setLocationError(null);
                setCity(quickCity);
                setSearch(quickCity);
              }}
              className={`min-h-9 rounded-lg px-3 text-xs font-semibold transition-colors ${
                search.toLowerCase() === quickCity.toLowerCase()
                  ? 'bg-[#245c39] text-white'
                  : 'bg-[#f1f4e8] text-[#35533c] hover:bg-[#e3ead7]'
              }`}
            >
              {quickCity}
            </button>
          ))}
        </div>
      </div>

      {query.isLoading ? (
        <StatePanel
          kind="loading"
          message={text(language, 'Checking the latest 7-day forecast…', 'ताज़ा 7 दिन का मौसम देखा जा रहा है…')}
          language={language}
        />
      ) : query.isError || hasInvalidPayload ? (
        <StatePanel
          kind="error"
          message={
            query.error instanceof Error && query.error.message
              ? query.error.message
              : text(
                  language,
                  'We could not load a forecast for that city. Check the spelling and try again.',
                  'इस शहर का मौसम नहीं मिल पाया। नाम जाँचकर फिर कोशिश करें।',
                )
          }
          retry={() => query.refetch()}
          language={language}
        />
      ) : (
        report && <WeatherView report={report} language={language} />
      )}
    </div>
  );
}

function WeatherView({ report, language }: { report: ExtendedWeatherReport; language: Language }) {
  const forecast = Array.isArray(report.forecast) ? report.forecast : [];
  const rainToday = report.currentRainChancePercent ?? forecast[0]?.rainChancePercent ?? 0;

  return (
    <div className="page-enter space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-[#285C3A] p-5 text-[#F8F7EF] sm:p-7">
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm text-[#dcead0]">
              <MapPin size={15} />
              {report.location}
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
              {language === 'hi' ? report.conditionHindi : report.conditionEnglish}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#dcead0]">
              {text(language, 'Feels like', 'अनुभव')} {Math.round(report.feelsLikeCelsius)}°C ·{' '}
              {text(language, 'Updated', 'अपडेट')}:{' '}
              {formatObservedAt(report.observedAt, language)}
            </p>
          </div>
          <div className="flex items-center gap-3.5 tabular-nums">
            <CloudSun size={46} strokeWidth={1.6} className="text-[#E9B949]" />
            <strong className="text-5xl font-bold tracking-tight">
              {Math.round(report.temperatureCelsius)}°
            </strong>
          </div>
        </div>

        <div className="relative z-10 mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <WeatherMetric
            icon={<Thermometer size={17} />}
            label={text(language, 'Temperature', 'तापमान')}
            value={`${Math.round(report.temperatureCelsius)}°C`}
          />
          <WeatherMetric
            icon={<Umbrella size={17} />}
            label={text(language, 'Rain Chance', 'बारिश संभावना')}
            value={`${rainToday}%`}
          />
          <WeatherMetric
            icon={<Droplets size={17} />}
            label={text(language, 'Humidity', 'नमी')}
            value={`${report.humidityPercent}%`}
          />
          <WeatherMetric
            icon={<Wind size={17} />}
            label={text(language, 'Wind Speed', 'हवा की गति')}
            value={`${report.windKph} km/h`}
          />
        </div>
      </section>

      {report.farmingTipEnglish && (
        <section className="rounded-2xl border border-[#e3d9b1] bg-[#fcf5db] p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4e29f] text-[#5e4b15]">
              <Leaf size={20} />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#21432c]">
                {text(language, 'Simple Farming Suggestion for Today', 'आज के मौसम के अनुसार खेती सलाह')}
              </h3>
              <p className="mt-1 text-sm leading-6 text-[#465645]">
                {language === 'hi' ? report.farmingTipHindi : report.farmingTipEnglish}
              </p>
            </div>
          </div>
        </section>
      )}

      <div>
        <div className="mb-4">
          <p className="eyebrow">{text(language, 'Coming Days', 'आने वाले दिन')}</p>
          <h3 className="mt-1 text-xl font-extrabold text-[#21432c]">
            {text(language, 'Seven-Day Forecast', 'सात दिन का पूर्वानुमान')}
          </h3>
        </div>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
          {forecast.map((day, index) => {
            const rainy =
              day.rainChancePercent >= 45 ||
              day.conditionEnglish.toLowerCase().includes('rain') ||
              day.conditionEnglish.toLowerCase().includes('drizzle');
            const Icon = rainy ? CloudRain : CloudSun;
            return (
              <article
                className="soft-card rounded-2xl p-4 flex flex-col justify-between"
                key={`${day.date}-${index}`}
                data-testid={`weather-day-${index}`}
              >
                <div>
                  <p className="text-xs font-bold text-[#2f5638]">
                    {formatForecastDate(day.date, language)}
                  </p>
                  <Icon size={24} className="my-3 text-[#9a7b2c]" />
                  <p className="text-xs leading-5 text-[#5a695a] min-h-9">
                    {language === 'hi' ? day.conditionHindi : day.conditionEnglish}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#ece7d6] tabular-nums">
                  <p className="text-base font-bold text-[#21432c]">
                    {Math.round(day.maxCelsius)}°{' '}
                    <span className="font-normal text-[#7f8b7c]">{Math.round(day.minCelsius)}°</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6a7868]">
                    {text(language, 'Rain', 'बारिश')} {day.rainChancePercent}%
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-[#7c8679]">
        {text(language, 'Source', 'स्रोत')}: {report.source}
      </p>
    </div>
  );
}

function WeatherMetric({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-3">
      <span className="text-[#f5d77f]">{icon}</span>
      <div>
        <p className="text-[11px] text-[#d9e5cc]">{label}</p>
        <p className="text-sm font-bold tabular-nums">{value}</p>
      </div>
    </div>
  );
}
