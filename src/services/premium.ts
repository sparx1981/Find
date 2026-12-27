import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { NativePurchases, PURCHASE_TYPE, type Transaction } from '@capgo/native-purchases';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** The one-off purchase, set up in Play Console under this exact id. */
export const PRODUCT_ID = 'unlock_all_levels';
export const FREE_LEVELS = 5;

const native = Capacitor.isNativePlatform();
const productType = PURCHASE_TYPE.INAPP;

interface Premium {
  owned: boolean;
  /** Store price in the player's currency, once Google Play has answered. */
  price: string | null;
  busy: boolean;
  message: string;
  buy: () => Promise<void>;
  restore: () => Promise<void>;
}

// Android reports "1" for paid and "2" for still pending, such as cash payments.
const paid = (t: Transaction) => t.productIdentifier === PRODUCT_ID && (t.purchaseState === undefined || t.purchaseState === '1');

async function ownsIt(): Promise<boolean> {
  const { purchases } = await NativePurchases.getPurchases({ productType });
  return purchases.some(paid);
}

export const usePremium = create<Premium>()(
  persist(
    (set, get) => ({
      owned: false,
      price: null,
      busy: false,
      message: '',
      buy: async () => {
        if (get().busy) return;
        if (!native) { set({ message: 'You can only buy this in the Android app.' }); return; }
        set({ busy: true, message: '' });
        try {
          const transaction = await NativePurchases.purchaseProduct({ productIdentifier: PRODUCT_ID, productType, isConsumable: false });
          if (paid(transaction)) set({ owned: true });
          else set({ message: 'Your payment is still processing. The levels unlock once it goes through.' });
        } catch {
          // Also reached when the player backs out, or already owns it.
          const owned = await ownsIt().catch(() => false);
          set({ owned, message: owned ? '' : 'Nothing was bought. Try again when you’re ready.' });
        } finally {
          set({ busy: false });
        }
      },
      restore: async () => {
        if (get().busy) return;
        if (!native) { set({ message: 'You can only restore in the Android app.' }); return; }
        set({ busy: true, message: '' });
        try {
          await NativePurchases.restorePurchases();
          const owned = await ownsIt();
          set({ owned, message: owned ? '' : 'No purchase found for this Google account.' });
        } catch {
          set({ message: 'Couldn’t reach Google Play. Check your connection and try again.' });
        } finally {
          set({ busy: false });
        }
      },
    }),
    { name: 'wff-premium', partialize: (s) => ({ owned: s.owned }) },
  ),
);

/** Ask Google Play what it costs and whether it is already owned. Offline keeps the last answer. */
async function refresh() {
  try {
    usePremium.setState({ owned: await ownsIt() });
    const { product } = await NativePurchases.getProduct({ productIdentifier: PRODUCT_ID, productType });
    usePremium.setState({ price: product.priceString });
  } catch { /* try again next time the app comes forward */ }
}

if (native) {
  void refresh();
  // Picks up pending payments and refunds.
  void App.addListener('resume', () => { void refresh(); });
}

export const isFree = (index: number) => index < FREE_LEVELS;
