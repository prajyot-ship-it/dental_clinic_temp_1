import { useCallback, useEffect, useState } from 'react';

export interface ForecastDay {
  day: string;
  condition: string;
  highC: number;
  lowC: number;
}

export interface WeatherState {
  city: string;
  tempC: number;
  condition: string;
  forecast: ForecastDay[];
  unit: 'C' | 'F';
  loading: boolean;
}

interface CityPreset {
  city: string;
  latitude: number;
  longitude: number;
  fallbackTempC: number;
  fallbackCondition: string;
  forecast: ForecastDay[];
}

export const INDIAN_CITY_WEATHER_PRESETS: CityPreset[] = [
  {
    city: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    fallbackTempC: 28,
    fallbackCondition: 'Clear',
    forecast: [
      { day: 'Today', condition: 'Clear', highC: 30, lowC: 24 },
      { day: 'Tomorrow', condition: 'Breezy', highC: 31, lowC: 25 },
      { day: 'Next', condition: 'Fair', highC: 29, lowC: 24 },
    ],
  },
  {
    city: 'Bengaluru',
    latitude: 12.9716,
    longitude: 77.5946,
    fallbackTempC: 24,
    fallbackCondition: 'Partly Cloudy',
    forecast: [
      { day: 'Today', condition: 'Partly Cloudy', highC: 26, lowC: 18 },
      { day: 'Tomorrow', condition: 'Fair', highC: 27, lowC: 18 },
      { day: 'Next', condition: 'Light Breeze', highC: 25, lowC: 17 },
    ],
  },
  {
    city: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    fallbackTempC: 21,
    fallbackCondition: 'Clear',
    forecast: [
      { day: 'Today', condition: 'Clear', highC: 23, lowC: 11 },
      { day: 'Tomorrow', condition: 'Sunny', highC: 24, lowC: 12 },
      { day: 'Next', condition: 'Fair', highC: 22, lowC: 11 },
    ],
  },
  {
    city: 'Pune',
    latitude: 18.5204,
    longitude: 73.8567,
    fallbackTempC: 26,
    fallbackCondition: 'Fair',
    forecast: [
      { day: 'Today', condition: 'Fair', highC: 28, lowC: 17 },
      { day: 'Tomorrow', condition: 'Clear', highC: 29, lowC: 18 },
      { day: 'Next', condition: 'Clear', highC: 28, lowC: 17 },
    ],
  },
  {
    city: 'Hyderabad',
    latitude: 17.385,
    longitude: 78.4867,
    fallbackTempC: 27,
    fallbackCondition: 'Sunny',
    forecast: [
      { day: 'Today', condition: 'Sunny', highC: 29, lowC: 19 },
      { day: 'Tomorrow', condition: 'Clear', highC: 30, lowC: 20 },
      { day: 'Next', condition: 'Fair', highC: 28, lowC: 19 },
    ],
  },
];

function decodeWmoCode(code: number): string {
  if (code === 0) return 'Clear';
  if (code <= 2) return 'Fair';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Misty';
  if (code <= 67) return 'Rain';
  if (code <= 82) return 'Showers';
  return 'Partly Cloudy';
}

export function formatTemp(tempC: number, unit: 'C' | 'F'): number {
  return unit === 'C' ? Math.round(tempC) : Math.round((tempC * 9) / 5 + 32);
}

export function useWeather(initial: {
  city: string;
  latitude: number;
  longitude: number;
  fallbackTempC: number;
  fallbackCondition: string;
}) {
  const defaultPreset =
    INDIAN_CITY_WEATHER_PRESETS.find(
      (p) => p.city.toLowerCase() === initial.city.toLowerCase()
    ) ?? INDIAN_CITY_WEATHER_PRESETS[0];

  const [weather, setWeather] = useState<WeatherState>({
    city: initial.city,
    tempC: initial.fallbackTempC,
    condition: initial.fallbackCondition,
    forecast: defaultPreset.forecast,
    unit: 'C',
    loading: false,
  });

  const fetchForCoords = useCallback(
    async (cityLabel: string, lat: number, lon: number, fallback: CityPreset) => {
      setWeather((prev) => ({ ...prev, loading: true }));
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3500);
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3`;
        const resp = await fetch(url, { signal: controller.signal });
        window.clearTimeout(timer);
        if (!resp.ok) throw new Error('Weather unavailable');
        const json = await resp.json();
        const currentTemp = Number(json?.current?.temperature_2m ?? fallback.fallbackTempC);
        const currentCode = Number(json?.current?.weather_code ?? 0);
        const dailyTimes: string[] = json?.daily?.time ?? [];
        const dailyMax: number[] = json?.daily?.temperature_2m_max ?? [];
        const dailyMin: number[] = json?.daily?.temperature_2m_min ?? [];
        const dailyCodes: number[] = json?.daily?.weather_code ?? [];

        const forecast: ForecastDay[] =
          dailyTimes.length >= 3
            ? dailyTimes.slice(0, 3).map((iso, idx) => {
                const label =
                  idx === 0
                    ? 'Today'
                    : new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', {
                        weekday: 'short',
                      });
                return {
                  day: label,
                  condition: decodeWmoCode(dailyCodes[idx] ?? 0),
                  highC: Math.round(dailyMax[idx] ?? currentTemp + 2),
                  lowC: Math.round(dailyMin[idx] ?? currentTemp - 4),
                };
              })
            : fallback.forecast;

        setWeather((prev) => ({
          ...prev,
          city: cityLabel,
          tempC: Math.round(currentTemp),
          condition: decodeWmoCode(currentCode),
          forecast,
          loading: false,
        }));
      } catch {
        setWeather((prev) => ({
          ...prev,
          city: cityLabel,
          tempC: fallback.fallbackTempC,
          condition: fallback.fallbackCondition,
          forecast: fallback.forecast,
          loading: false,
        }));
      }
    },
    []
  );

  useEffect(() => {
    void fetchForCoords(initial.city, initial.latitude, initial.longitude, defaultPreset);
  }, [initial.city, initial.latitude, initial.longitude, defaultPreset, fetchForCoords]);

  const setCityByName = useCallback(
    async (cityInput: string) => {
      const cleaned = cityInput.trim();
      if (!cleaned) return;
      const preset = INDIAN_CITY_WEATHER_PRESETS.find(
        (p) => p.city.toLowerCase() === cleaned.toLowerCase()
      );
      if (preset) {
        setWeather((prev) => ({
          ...prev,
          city: preset.city,
          tempC: preset.fallbackTempC,
          condition: preset.fallbackCondition,
          forecast: preset.forecast,
        }));
        void fetchForCoords(preset.city, preset.latitude, preset.longitude, preset);
        return;
      }

      // Attempt Open-Meteo geocoding for any custom city
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3000);
        const geoResp = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            cleaned
          )}&count=1&language=en&format=json`,
          { signal: controller.signal }
        );
        window.clearTimeout(timer);
        if (geoResp.ok) {
          const geo = await geoResp.json();
          const hit = geo?.results?.[0];
          if (hit) {
            void fetchForCoords(hit.name, hit.latitude, hit.longitude, defaultPreset);
            return;
          }
        }
      } catch {
        // Silent graceful fallback to city name with preset metrics
      }

      setWeather((prev) => ({
        ...prev,
        city: cleaned,
      }));
    },
    [defaultPreset, fetchForCoords]
  );

  const toggleUnit = useCallback(() => {
    setWeather((prev) => ({ ...prev, unit: prev.unit === 'C' ? 'F' : 'C' }));
  }, []);

  return { weather, setCityByName, toggleUnit };
}
