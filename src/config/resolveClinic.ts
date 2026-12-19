import { defaultClinicConfig } from './clinic.config';
import { bengaluruPresetConfig } from './presets/demo-bengaluru.config';
import type { ClinicConfig } from '../types/clinic';

const PRESETS: Record<string, ClinicConfig> = {
  mumbai: defaultClinicConfig,
  'aurelia-mumbai': defaultClinicConfig,
  bengaluru: bengaluruPresetConfig,
  bangalore: bengaluruPresetConfig,
  'veda-bengaluru': bengaluruPresetConfig,
};

export function resolveClinicConfig(searchString = ''): ClinicConfig {
  const params = new URLSearchParams(searchString);
  const key = params.get('clinic')?.trim().toLowerCase();
  if (key && PRESETS[key]) {
    return PRESETS[key];
  }
  return defaultClinicConfig;
}
