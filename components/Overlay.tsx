
import React from 'react';
import { AppState, OrnamentColor } from '../types';

interface OverlayProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

const Overlay: React.FC<OverlayProps> = ({ state, setState }) => {
  const toggleLights = () => {
    setState(prev => ({ ...prev, lightsOn: !prev.lightsOn }));
  };

  const toggleMagic = () => {
    setState(prev => ({ ...prev, magicMode: !prev.magicMode }));
  };

  const setOrnamentColor = (color: OrnamentColor) => {
    setState(prev => ({ ...prev, ornamentColor: color }));
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-8 text-arix-gold selection:bg-arix-gold selection:text-arix-emeraldDark">
      {/* Header */}
      <header className="flex flex-col items-center pointer-events-auto transition-opacity duration-1000 animate-[fadeIn_2s_ease-out]">
        <div className="border-b border-arix-gold/30 pb-4 mb-2 px-12 text-center">
          <h1 className="font-display text-3xl md:text-5xl tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-br from-[#F4C430] via-[#D4AF37] to-[#8a6e1e] drop-shadow-2xl">
            MERRY CHRISTMAS
          </h1>
          <h2 className="font-serif italic text-xl md:text-2xl mt-2 text-arix-goldLight/90 tracking-widest">
            — ZJW Signature —
          </h2>
        </div>
      </header>

      {/* Controls */}
      <footer className="flex flex-col items-center gap-6 pointer-events-auto">
        
        {/* Color Selectors */}
        <div className="flex gap-4 p-3 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 shadow-2xl">
          {(['gold', 'rose', 'silver'] as OrnamentColor[]).map((color) => (
            <button
              key={color}
              onClick={() => setOrnamentColor(color)}
              className={`w-10 h-10 rounded-full border transition-all duration-500 ease-out transform ${
                state.ornamentColor === color 
                  ? 'border-white scale-110 shadow-[0_0_20px_rgba(255,255,255,0.4)]' 
                  : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'
              }`}
              style={{
                background: color === 'gold' 
                  ? 'linear-gradient(135deg, #F4C430 0%, #AA8C2C 100%)' 
                  : color === 'rose' 
                    ? 'linear-gradient(135deg, #E0BFB8 0%, #B76E79 100%)' 
                    : 'linear-gradient(135deg, #FFFFFF 0%, #A0A0A0 100%)'
              }}
              aria-label={`Select ${color} ornaments`}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-6">
            {/* Toggle Lights */}
            <button
            onClick={toggleLights}
            className="group relative px-6 py-2 overflow-hidden rounded-sm transition-all duration-300"
            >
            <div className={`absolute inset-0 w-full h-full bg-white/5 transition-transform duration-500 ease-out origin-left group-hover:scale-x-100 ${state.lightsOn ? 'scale-x-100' : 'scale-x-0'}`}></div>
            <div className="absolute inset-0 border border-arix-gold/40"></div>
            <span className="relative font-display tracking-[0.15em] text-xs md:text-sm text-arix-goldLight group-hover:text-white transition-colors duration-300">
                {state.lightsOn ? 'LIGHTS: ON' : 'LIGHTS: OFF'}
            </span>
            </button>

             {/* Toggle Magic Mode */}
             <button
            onClick={toggleMagic}
            className="group relative px-6 py-2 overflow-hidden rounded-sm transition-all duration-300"
            >
            <div className={`absolute inset-0 w-full h-full bg-arix-gold transition-transform duration-500 ease-out origin-left ${state.magicMode ? 'scale-x-100' : 'scale-x-0'}`}></div>
            <div className="absolute inset-0 border border-arix-gold/40"></div>
            <span className={`relative font-display tracking-[0.15em] text-xs md:text-sm transition-colors duration-300 ${state.magicMode ? 'text-black font-bold' : 'text-arix-goldLight group-hover:text-white'}`}>
                {state.magicMode ? 'PHANTOM MODE' : 'ENABLE PHANTOM'}
            </span>
            </button>
        </div>

        <div className="text-[9px] text-arix-gold/20 font-serif tracking-[0.3em] mt-2 mb-4">
          INTERACTIVE 3D EXPERIENCE
        </div>
      </footer>
    </div>
  );
};

export default Overlay;
