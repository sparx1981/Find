import type { Theme } from '../common';
import type { LevelSchema } from '../../types/level';
import { officeTheme } from './office';
import { ikeaTheme } from './ikea';
import { airportTheme } from './airport';
import { portalooTheme } from './portaloo';

const themes: Record<LevelSchema['theme'], Theme> = {
  office: officeTheme,
  ikea: ikeaTheme,
  airport: airportTheme,
  portaloo: portalooTheme,
};

export const getTheme = (id: LevelSchema['theme']): Theme => themes[id];
