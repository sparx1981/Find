import { LEVELS } from '../levels';
import { audio } from '../services/audio';
import { FREE_LEVELS, usePremium } from '../services/premium';

/** The offer shown on a level that needs the paid unlock. */
export default function UnlockPanel() {
  const { price, busy, message, buy, restore } = usePremium();
  return (
    <div className="grid gap-2" data-testid="unlock-panel">
      <p className="text-center text-[15px] font-bold leading-snug">
        Your {FREE_LEVELS} free levels are just the start. Pay once to open all {LEVELS.length}. No adverts, no subscription.
      </p>
      <button type="button" disabled={busy} onClick={() => { audio.play('click'); void buy(); }}
        className="h-14 rounded-2xl border-[3px] border-ink bg-scarf font-display text-xl text-white shadow-[0_4px_0_#26201E] active:translate-y-[3px] disabled:opacity-60">
        {busy ? 'One moment…' : price ? `Unlock everything: ${price}` : 'Unlock everything'}
      </button>
      <button type="button" disabled={busy} onClick={() => { audio.play('click'); void restore(); }} className="h-11 font-extrabold underline">
        Already paid? Restore purchase
      </button>
      <p role="status" className="text-center text-sm font-bold">{message}</p>
    </div>
  );
}
