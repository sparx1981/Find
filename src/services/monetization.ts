/**
 * v1 is 100% free: no ads, no IAP. Everything that could later be monetized
 * goes through this service so it can be flipped on for the Google Play build.
 */
export const FeatureFlags = {
  rewardedAds: false, // later: AdMob rewarded video to recharge the radar
  removeAdsIap: false, // later: £2.99 ($3.99) "Remove Ads / Bonus Packs"
} as const;

export const RADAR_COOLDOWN_MS = 30_000;

export const monetization = {
  radarCooldownMs: () => RADAR_COOLDOWN_MS,
  /** Whether the player can skip the radar cooldown (e.g. by watching an ad). Always false in v1. */
  canSkipRadarCooldown: () => FeatureFlags.rewardedAds,
  async showRewardedAd(): Promise<boolean> { return false; },
  hasBonusPacks: () => FeatureFlags.removeAdsIap,
};
