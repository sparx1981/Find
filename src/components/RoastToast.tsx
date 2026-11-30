import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';

export default function RoastToast() {
  const toast = useGameStore((s) => s.toast);
  const clear = () => useGameStore.setState({ toast: null });
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clear, 2800);
    return () => clearTimeout(t);
  }, [toast]);
  if (!toast) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-4" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }} aria-live="polite">
      <div key={toast.id} className="wff-pop max-w-md rounded-2xl border-2 border-black bg-white px-4 py-3 text-center text-sm font-bold text-neutral-900 shadow-xl sm:text-base">
        {toast.text}
      </div>
    </div>
  );
}
