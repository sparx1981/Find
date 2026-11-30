import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

/** Safe no-op on web / when the plugin is unavailable. */
async function impact(style: ImpactStyle) {
  if (!Capacitor.isNativePlatform()) return;
  try { await Haptics.impact({ style }); } catch { /* ignore */ }
}

export const haptics = {
  light: () => impact(ImpactStyle.Light),
  heavy: () => impact(ImpactStyle.Heavy),
};
