import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Sun, Moon } from 'lucide-react-native';
import tw from 'twrnc';
import { useThemeStore } from '../../store/themeStore';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      style={[
        tw`p-2.5 rounded-full border shadow-sm`,
        isDark ? tw`bg-zinc-800 border-zinc-700` : tw`bg-white border-slate-200`,
      ]}
      accessibilityLabel={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      accessibilityRole="button"
    >
      {isDark ? (
        <Sun size={20} color="#FBBF24" />
      ) : (
        <Moon size={20} color="#475569" />
      )}
    </TouchableOpacity>
  );
};
