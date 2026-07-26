import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { registerRootComponent } from 'expo';
import * as SplashScreen from 'expo-splash-screen';

import { Navigation } from './src/navigation';
import { useThemeStore } from './src/store/themeStore';

SplashScreen.preventAutoHideAsync();

function App() {
  const { loadTheme, isInitialized, theme } = useThemeStore();
  const isDark = theme === 'dark';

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
      <NavigationContainer>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <Navigation />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default registerRootComponent(App);
