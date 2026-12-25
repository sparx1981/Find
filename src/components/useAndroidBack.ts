import { useEffect, useRef } from 'react';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

/** Runs `onBack` for Android's back button while the component is on screen. */
export function useAndroidBack(onBack: () => void) {
  const latest = useRef(onBack);
  latest.current = onBack;
  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return;
    let active = true;
    const listener = App.addListener('backButton', () => { if (active) latest.current(); });
    return () => {
      active = false;
      void listener.then(handle => handle.remove()).catch(console.error);
    };
  }, []);
}
