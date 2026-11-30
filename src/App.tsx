import GameScreen from './components/GameScreen';
import MascotPreview from './components/MascotPreview';

// Phase 3 dev shell: `?mascots` shows the mascot lab, otherwise Level 1.
// The main menu and level select arrive in Phase 4.
export default function App() {
  if (new URLSearchParams(location.search).has('mascots')) return <MascotPreview />;
  return <GameScreen />;
}
