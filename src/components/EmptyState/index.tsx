import React from 'react';
import { View, Text } from 'react-native';
import { Inbox, Search, CheckCircle2 } from 'lucide-react-native';
import tw from 'twrnc';
import { useThemeStore } from '../../store/themeStore';

interface EmptyStateProps {
  title: string;
  description: string;
  iconType?: 'search' | 'tasks' | 'completed';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  iconType = 'tasks',
}) => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  const renderIcon = () => {
    const iconColor = isDark ? '#6366F1' : '#4F46E5';
    const iconSize = 48;

    switch (iconType) {
      case 'search':
        return <Search size={iconSize} color={iconColor} />;
      case 'completed':
        return <CheckCircle2 size={iconSize} color={iconColor} />;
      case 'tasks':
      default:
        return <Inbox size={iconSize} color={iconColor} />;
    }
  };

  return (
    <View style={tw`flex-1 items-center justify-center px-8 py-16`}>
      <View
        style={[
          tw`p-6 rounded-3xl mb-4 border shadow-sm`,
          isDark
            ? tw`bg-zinc-800 border-zinc-700`
            : tw`bg-indigo-50/50 border-indigo-100/50`,
        ]}
      >
        {renderIcon()}
      </View>
      <Text
        style={[
          tw`text-lg font-bold text-center mb-1`,
          isDark ? tw`text-white` : tw`text-slate-800`,
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          tw`text-sm text-center font-medium leading-5`,
          isDark ? tw`text-zinc-400` : tw`text-slate-500`,
        ]}
      >
        {description}
      </Text>
    </View>
  );
};
