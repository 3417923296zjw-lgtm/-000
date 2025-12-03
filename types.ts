
export type OrnamentColor = 'gold' | 'rose' | 'silver';

export interface AppState {
  ornamentColor: OrnamentColor;
  lightsOn: boolean;
  magicMode: boolean; // Controls the particle dissolution effect
}

export interface TreeProps {
  ornamentColor: OrnamentColor;
  lightsOn: boolean;
}

export const THEME_COLORS = {
  gold: '#D4AF37',
  rose: '#E0BFB8',
  silver: '#E5E4E2',
  emerald: '#004225',
  emeraldDark: '#012012',
};
