
import React, { useState, Suspense } from 'react';
import Scene from './components/Scene';
import Overlay from './components/Overlay';
import { AppState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    ornamentColor: 'gold',
    lightsOn: true,
    magicMode: false,
  });

  return (
    <div className="relative w-full h-screen bg-arix-black overflow-hidden">
      {/* Background Gradient for that "Studio" feel */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-arix-emeraldDark/40 via-arix-black to-arix-black z-0 pointer-events-none" />
      
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        <Suspense fallback={
            <div className="w-full h-full flex items-center justify-center text-arix-gold font-display tracking-widest animate-pulse">
                LOADING LUXURY...
            </div>
        }>
          <Scene appState={appState} />
        </Suspense>
      </div>

      {/* UI Overlay */}
      <Overlay state={appState} setState={setAppState} />
    </div>
  );
};

export default App;
