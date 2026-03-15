import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode } from '../types';

const THEME_KEY = '@habit_tracker_theme';

interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  text: string;
  textSecondary: string;
  primary: string;
  primaryLight: string;
  accent: string;
  border: string;
  success: string;
  danger: string;
  warning: string;
  tabBar: string;
  tabBarInactive: string;
  shadow: string;
}

const lightColors: ThemeColors = {
  background: '#F5F5F7',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  primary: '#6C63FF',
  primaryLight: '#E8E6FF',
  accent: '#FF6B6B',
  border: '#E5E7EB',
  success: '#22C55E',
  danger: '#EF4444',
  warning: '#F59E0B',
  tabBar: '#FFFFFF',
  tabBarInactive: '#9CA3AF',
  shadow: 'rgba(0,0,0,0.08)',
};

const darkColors: ThemeColors = {
  background: '#0F0F1A',
  surface: '#1A1A2E',
  card: '#222240',
  text: '#F1F1F6',
  textSecondary: '#9CA3AF',
  primary: '#7C73FF',
  primaryLight: '#2D2A5E',
  accent: '#FF6B6B',
  border: '#2D2D4A',
  success: '#22C55E',
  danger: '#EF4444',
  warning: '#F59E0B',
  tabBar: '#1A1A2E',
  tabBarInactive: '#6B7280',
  shadow: 'rgba(0,0,0,0.3)',
};

interface ThemeContextType {
  colors: ThemeColors;
  isDark: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: lightColors,
  isDark: false,
  themeMode: 'system',
  setThemeMode: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((stored) => {
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        setThemeModeState(stored);
      }
    });
  }, []);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    AsyncStorage.setItem(THEME_KEY, mode);
  };

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ colors, isDark, themeMode, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};
