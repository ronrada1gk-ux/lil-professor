import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

export const themeModes = ['light', 'dark'] as const;
export type ThemeMode = typeof themeModes[number];
type Gradient = readonly [string, string, ...string[]];

export const palettes = {
  light: {
    ink: '#142B43', muted: '#465E77', teal: '#096854', blue: '#2254A8', lilac: '#6747A2',
    base: '#EEF5FE', border: '#FFFFFF', surface: '#FFFFFFB5', glass: '#FFFFFF8C',
    selection: '#E8FAF4', selectionBorder: '#68A898', track: '#D5E0ED', subdued: '#657D96',
    mint: '#D6F1E9', purple: '#EDE5FB',
    success: '#E1F8ED', successBorder: '#61A797', warning: '#FFF1E7', warningBorder: '#C58767', warningInk: '#88451E',
    backdrop: ['#EAF4FF', '#F8FAFF', '#E8F9F2'] as Gradient,
    orbs: ['#C7DCFF88', '#E5D9FF86', '#B5F2D88F'],
    panel: ['#FFFFFFB5', '#DBEAFF88', '#E4F9F3'] as Gradient,
    primary: ['#157C70', '#07534E'] as Gradient,
  },
  dark: {
    ink: '#EDF5FF', muted: '#B2C3D9', teal: '#9AE8D2', blue: '#A6C9FF', lilac: '#D6BFFF',
    base: '#101828', border: '#506380', surface: '#23334DE8', glass: '#1A2840D9',
    selection: '#203F46', selectionBorder: '#66B5A4', track: '#3C506C', subdued: '#9AAEC8',
    mint: '#26474B', purple: '#393255',
    success: '#213E3B', successBorder: '#68AB97', warning: '#482E2B', warningBorder: '#BA876D', warningInk: '#FFD0A8',
    backdrop: ['#14243D', '#171D31', '#153432'] as Gradient,
    orbs: ['#2A487D9E', '#44387080', '#245D558F'],
    panel: ['#304666BD', '#203453A6', '#21473FA3'] as Gradient,
    primary: ['#147568', '#095451'] as Gradient,
  },
};

export type Palette = typeof palettes.light;
const key = 'little-professor.theme';
const ThemeContext = createContext<{ mode: ThemeMode; setMode: (mode: ThemeMode) => void } | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [preference, setPreference] = useState<ThemeMode>();
  const writes = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(key).then((stored) => {
      if (active && (stored === 'light' || stored === 'dark')) {
        setPreference((current) => current ?? stored);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  function setMode(mode: ThemeMode) {
    setPreference(mode);
    writes.current = writes.current.then(() => AsyncStorage.setItem(key, mode)).catch(() => {});
  }

  return <ThemeContext.Provider value={{ mode: preference ?? system, setMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('ThemeProvider is missing.');
  return { ...context, colors: palettes[context.mode] };
}
