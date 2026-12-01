import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

export interface ShareInput { levelName: string; seconds: number; bonusFound: number; bonusTotal: number }

export function shareText({ levelName, seconds, bonusFound, bonusTotal }: ShareInput) {
  const playLink = import.meta.env.VITE_PLAY_LINK as string | undefined;
  const result = `🪽 I found the Flying F*ck in ${levelName} in ${seconds.toFixed(1)}s! (${bonusFound}/${bonusTotal} bonus birds) Can you beat my time?`;
  return playLink ? `${result}\n${playLink}` : result;
}

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

/** Open the device share sheet, with a clipboard fallback for browsers that lack it. */
export async function brag(input: ShareInput): Promise<ShareResult> {
  const text = shareText(input);
  const title = "Where's the Flying F*ck?";
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title, text, dialogTitle: 'Share your time' });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ title, text });
      return 'shared';
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
  }

  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    document.body.appendChild(field);
    try {
      field.select();
      return document.execCommand('copy') ? 'copied' : 'failed';
    } catch {
      return 'failed';
    } finally {
      field.remove();
    }
  }
}
