import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Search, X } from 'lucide-react-native';
import tw from 'twrnc';
import { useThemeStore } from '../../store/themeStore';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search tasks...',
}) => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <View style={tw`px-5 py-2`}>
      <View
        style={[
          tw`flex-row items-center px-3.5 rounded-xl border`,
          isDark
            ? tw`bg-zinc-800 border-zinc-700`
            : tw`bg-slate-50 border-slate-200`,
        ]}
      >
        <Search size={18} color={isDark ? '#A1A1AA' : '#64748B'} style={tw`mr-2`} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={isDark ? '#71717A' : '#94A3B8'}
          style={[
            tw`flex-1 py-2.5 text-sm font-medium`,
            isDark ? tw`text-white` : tw`text-slate-800`,
          ]}
          accessibilityLabel="Search input"
          accessibilityHint="Type task titles to filter the list live"
        />
        {value.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeText('')}
            style={tw`p-1`}
            accessibilityLabel="Clear search input"
            accessibilityRole="button"
          >
            <X size={16} color={isDark ? '#A1A1AA' : '#64748B'} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
