import React, { useEffect } from 'react';
import { Slot } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useThemeStore } from '../store/themeStore';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const { loadTheme, isInitialized } = useThemeStore();

  useEffect(() => {
    loadTheme().then(() => {
      SplashScreen.hideAsync().catch(() => {});
    });
  }, []);

  if (!isInitialized) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <Slot />
    </SafeAreaProvider>
  );
}
