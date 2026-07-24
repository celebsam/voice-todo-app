import { create } from 'zustand';
import { ThemeMode } from '../types';
import { storageService } from '../services/storage/storageService';

interface ThemeState {
  theme: ThemeMode;
  isInitialized: boolean;
  toggleTheme: () => Promise<void>;
  loadTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'light',
  isInitialized: false,
  toggleTheme: async () => {
    const nextTheme = get().theme === 'light' ? 'dark' : 'light';
    set({ theme: nextTheme });
    await storageService.saveTheme(nextTheme);
  },
  loadTheme: async () => {
    const savedTheme = await storageService.loadTheme();
    if (savedTheme) {
      set({ theme: savedTheme, isInitialized: true });
    } else {
      set({ isInitialized: true });
    }
  },
}));
