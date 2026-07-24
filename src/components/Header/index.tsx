import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import tw from 'twrnc';
import { ThemeToggle } from '../ThemeToggle';
import { useThemeStore } from '../../store/themeStore';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBackPress,
}) => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <View
      style={[
        tw`flex-row items-center justify-between px-5 pt-3 pb-4`,
        isDark ? tw`bg-zinc-900 border-b border-zinc-800` : tw`bg-white border-b border-slate-100`,
      ]}
    >
      <View style={tw`flex-row items-center flex-1`}>
        {showBack && onBackPress && (
          <TouchableOpacity
            onPress={onBackPress}
            style={[
              tw`mr-3.5 p-2 rounded-full border`,
              isDark ? tw`bg-zinc-800 border-zinc-700` : tw`bg-slate-50 border-slate-200`,
            ]}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <ArrowLeft size={20} color={isDark ? '#E4E4E7' : '#334155'} />
          </TouchableOpacity>
        )}
        <View style={tw`flex-1`}>
          <Text
            style={[
              tw`text-2xl font-bold tracking-tight`,
              isDark ? tw`text-white` : tw`text-slate-900`,
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                tw`text-xs mt-0.5 font-medium`,
                isDark ? tw`text-zinc-400` : tw`text-slate-500`,
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      <ThemeToggle />
    </View>
  );
};
