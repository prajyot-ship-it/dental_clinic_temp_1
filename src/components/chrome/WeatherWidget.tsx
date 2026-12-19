import React, { useState } from 'react';
import { Cloud, CloudRain, Pencil, Sun, X } from 'lucide-react';
import { useFrontDesk } from '../../state/FrontDeskContext';
import {
  formatTemp,
  INDIAN_CITY_WEATHER_PRESETS,
  useWeather,
} from '../../hooks/useWeather';

export function WeatherWidget() {
  const { clinic } = useFrontDesk();
  const { weather, setCityByName, toggleUnit } = useWeather(
    clinic.contact.defaultWeather
  );
  const [isOpen, setIsOpen] = useState(false);
  const [cityInput, setCityInput] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!cityInput.trim()) return;
    void setCityByName(cityInput);
    setCityInput('');
    setIsOpen(false);
  };

  const condLower = weather.condition.toLowerCase();
  const WeatherIcon = condLower.includes('rain') || condLower.includes('shower')
    ? CloudRain
    : condLower.includes('clear') || condLower.includes('sun')
    ? Sun
    : Cloud;

  return (
    <div className="relative">
      <div className="glass-weather inline-flex items-center gap-3 rounded-full px-4 py-2 text-white shadow-sm sm:px-5 sm:py-2.5">
        <WeatherIcon className="h-4 w-4 shrink-0 text-white/85" aria-hidden="true" />
        <button
          type="button"
          onClick={toggleUnit}
          aria-label={`Toggle temperature unit, currently ${formatTemp(weather.tempC, weather.unit)} degrees ${weather.unit}`}
          className="cursor-pointer text-2xl leading-none font-light tracking-tight text-white tabular-nums transition-opacity hover:opacity-80 sm:text-[32px]"
        >
          {formatTemp(weather.tempC, weather.unit)}°
        </button>
        <div className="min-w-0 text-left leading-tight">
          <div className="truncate text-xs font-medium text-white sm:text-[13px]">
            {weather.city}
          </div>
          <div className="truncate text-[11px] font-light text-white/80 sm:text-xs">
            {weather.condition}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Edit location"
          aria-expanded={isOpen}
          className="ml-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
        >
          {isOpen ? (
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pencil className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
      </div>

      {isOpen && (
        <div
          role="region"
          aria-label="Weather location and forecast"
          className="glass-sheet absolute left-1/2 top-full z-30 mt-2.5 w-[290px] -translate-x-1/2 rounded-2xl p-4 text-left text-white shadow-2xl"
        >
          <div className="flex items-center justify-between text-[11px] tracking-[0.16em] text-white/60 uppercase">
            <span>Location & Forecast</span>
            <button
              type="button"
              onClick={toggleUnit}
              className="cursor-pointer text-white/85 underline-offset-4 hover:underline"
            >
              Switch to °{weather.unit === 'C' ? 'F' : 'C'}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-2.5 flex gap-2">
            <label htmlFor="weather-city-input" className="sr-only">
              Enter city name
            </label>
            <input
              id="weather-city-input"
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Change city..."
              className="w-full rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-white placeholder:text-white/50 focus:border-white/50 focus:outline-none"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/25"
            >
              Set
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {INDIAN_CITY_WEATHER_PRESETS.map((preset) => (
              <button
                key={preset.city}
                type="button"
                onClick={() => {
                  void setCityByName(preset.city);
                  setIsOpen(false);
                }}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] transition-colors ${
                  weather.city.toLowerCase() === preset.city.toLowerCase()
                    ? 'bg-white text-[#0C121C] font-medium'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {preset.city}
              </button>
            ))}
          </div>

          <div className="mt-3.5 space-y-1.5 border-t border-white/12 pt-3">
            {weather.forecast.map((day) => (
              <div
                key={day.day}
                className="flex items-center justify-between text-xs text-white/85"
              >
                <span className="font-medium">{day.day}</span>
                <span className="text-white/65">{day.condition}</span>
                <span className="tabular-nums text-white/90">
                  {formatTemp(day.highC, weather.unit)}° / {formatTemp(day.lowC, weather.unit)}°
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
