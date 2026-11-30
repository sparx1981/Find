import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

// Set VITE_PLAY_LINK at build time once the game has a public home.
export const PLAY_LINK: string = (import.meta.env.VITE_PLAY_LINK as string | undefined) ?? 'https://sparx1981.github.io/Find/';

export interface ShareInput { levelName: string; seconds: number; bonusFound: number; bonusTotal: number }

export function shareText({ levelName, seconds, bonusFound, bonusTotal }: ShareInput) {
  return `🪽 I finally found the Flying F*ck in ${levelName} in ${seconds.toFixed(1)}s! (💩 ${bonusFound}/${bonusTotal} bonus items)\nCan you beat my time? ${PLAY_LINK}`;
}

export type ShareResult = 'shared' | 'copied' | 'failed';

/** Native share sheet on Android, clipboard (and Web Share when available) elsewhere. */
export async function brag(input: ShareInput): Promise<ShareResult> {
  const text = shareText(input);
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title: "Where's the Flying F*ck?", text, dialogTitle: 'Brag about it' });
      return 'shared';
    }
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove();
      return ok ? 'copied' : 'failed';
    } catch { return 'failed'; }
  }
}
