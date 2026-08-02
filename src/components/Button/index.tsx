import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';
import tw from 'twrnc';
import { useThemeStore } from '../../store/themeStore';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  accessibilityLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  accessibilityLabel,
}) => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  // Base theme colors mapping
  let bgStyle = tw`bg-indigo-600`;
  let textStyle = tw`text-white font-semibold text-base`;

  if (variant === 'secondary') {
    bgStyle = isDark ? tw`bg-zinc-800 border border-zinc-700` : tw`bg-slate-100 border border-slate-200`;
    textStyle = isDark ? tw`text-zinc-200 font-medium text-base` : tw`text-slate-700 font-medium text-base`;
  } else if (variant === 'danger') {
    bgStyle = tw`bg-rose-600`;
    textStyle = tw`text-white font-semibold text-base`;
  }

  if (disabled || loading) {
    bgStyle = isDark ? tw`bg-zinc-800 opacity-50` : tw`bg-slate-200 opacity-50`;
    textStyle = isDark ? tw`text-zinc-500 font-semibold text-base` : tw`text-slate-400 font-semibold text-base`;
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        tw`flex-row items-center justify-center py-3.5 px-6 rounded-xl shadow-sm`,
        bgStyle,
      ]}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' && !isDark ? '#475569' : '#ffffff'} size="small" />
      ) : (
        <View style={tw`flex-row items-center justify-center`}>
          {icon && <View style={tw`mr-2`}>{icon}</View>}
          <Text style={textStyle}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};
