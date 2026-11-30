import { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import MascotPreview from './components/MascotPreview';
import { haptics } from './services/haptics';

// Phase 2 dev shell: `?mascots` shows the mascot lab, otherwise the engine test world.
export default function App() {
  const [last, setLast] = useState<string>('Tap the map (drag, pinch & wheel to move around)');
  if (new URLSearchParams(location.search).has('mascots')) return <MascotPreview />;
  return (
    <div className="fixed inset-0 bg-neutral-950">
      <GameCanvas onTap={(x, y) => { setLast(`Tap at ${Math.round(x)}, ${Math.round(y)}`); haptics.light(); }} />
      <div className="pointer-events-none absolute left-0 right-0 top-0 p-3 text-center text-sm text-white" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
        <span className="rounded-full bg-black/60 px-3 py-1" data-testid="last-tap">{last}</span>
      </div>
    </div>
  );
}
