import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar as CalendarIcon, Check, ChevronLeft, ChevronRight, AlertCircle, X } from 'lucide-react-native';
import tw from 'twrnc';

import { useTaskStore } from '../../store/taskStore';
import { useThemeStore } from '../../store/themeStore';
import { RootStackParamList } from '../../types';
import { Header } from '../../components/Header';
import { Button } from '../../components/Button';
import { formatDueDate } from '../../utils/dateFormatter';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'AddTask'>;

export const AddTaskScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const addTask = useTaskStore((state) => state.addTask);
  const isDark = useThemeStore((state) => state.theme === 'dark');

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<string | undefined>(undefined);
  const [titleTouched, setTitleTouched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Calendar Modal State
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const isTitleInvalid = titleTouched && !title.trim();

  /**
   * Submit and validate task
   */
  const handleSave = async () => {
    setTitleTouched(true);
    if (!title.trim()) {
      setErrorMessage('Task title is required');
      return;
    }

    await addTask(title, description, dueDate);
    navigation.goBack();
  };

  // Calendar calculations
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay(); // Day of week (0-6)
    const totalDays = new Date(year, month + 1, 0).getDate(); // Days in month (28-31)

    const days = [];
    // Pad previous month days
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    // Add current month days
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const handleMonthChange = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentMonth);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
    }
    setCurrentMonth(newMonth);
  };

  const selectDate = (date: Date) => {
    setDueDate(date.toISOString());
    setShowCalendar(false);
  };

  const setShortcutDate = (type: 'today' | 'tomorrow' | 'nextWeek' | 'none') => {
    const today = new Date();
    if (type === 'today') {
      setDueDate(today.toISOString());
    } else if (type === 'tomorrow') {
      const tomorrow = new Date();
      tomorrow.setDate(today.getDate() + 1);
      setDueDate(tomorrow.toISOString());
    } else if (type === 'nextWeek') {
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      setDueDate(nextWeek.toISOString());
    } else {
      setDueDate(undefined);
    }
    setShowCalendar(false);
  };

  const calendarDays = getDaysInMonth(currentMonth);
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <SafeAreaView style={[tw`flex-1`, isDark ? tw`bg-zinc-900` : tw`bg-slate-50`]}>
      {/* Screen Header */}
      <Header
        title="New Task"
        showBack
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={tw`p-5 pb-10`}>
        {/* Form Card */}
        <View
          style={[
            tw`p-5 rounded-2xl border shadow-sm mb-6`,
            isDark ? tw`bg-zinc-800 border-zinc-700` : tw`bg-white border-slate-200`,
          ]}
        >
          {/* Title Field */}
          <View style={tw`mb-4`}>
            <Text
              style={[
                tw`text-xs font-bold uppercase mb-2 tracking-wide`,
                isDark ? tw`text-zinc-400` : tw`text-slate-500`,
              ]}
            >
              Task Title *
            </Text>
            <TextInput
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (text.trim()) setErrorMessage('');
              }}
              onBlur={() => setTitleTouched(true)}
              placeholder="e.g. Call dentist office"
              placeholderTextColor={isDark ? '#52525B' : '#94A3B8'}
              style={[
                tw`p-3.5 border rounded-xl font-medium text-sm`,
                isDark ? tw`bg-zinc-900 border-zinc-700 text-white` : tw`bg-slate-50 border-slate-200 text-slate-800`,
                isTitleInvalid ? tw`border-rose-500/80 bg-rose-500/5` : null,
              ]}
              accessibilityLabel="Task title input field"
              accessibilityRequired
            />
            {isTitleInvalid && (
              <View style={tw`flex-row items-center mt-1.5 px-0.5`}>
                <AlertCircle size={14} color="#EF4444" style={tw`mr-1`} />
                <Text style={tw`text-rose-500 text-xs font-semibold`}>
                  {errorMessage || 'Title is required'}
                </Text>
              </View>
            )}
          </View>

          {/* Description Field */}
          <View style={tw`mb-5`}>
            <Text
              style={[
                tw`text-xs font-bold uppercase mb-2 tracking-wide`,
                isDark ? tw`text-zinc-400` : tw`text-slate-500`,
              ]}
            >
              Description (Optional)
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add details, notes or sub-steps..."
              placeholderTextColor={isDark ? '#52525B' : '#94A3B8'}
              multiline
              numberOfLines={4}
              style={[
                tw`p-3.5 border rounded-xl font-medium text-sm h-24`,
                isDark ? tw`bg-zinc-900 border-zinc-700 text-white` : tw`bg-slate-50 border-slate-200 text-slate-800`,
              ]}
              textAlignVertical="top"
              accessibilityLabel="Task description input field"
            />
          </View>

          {/* Due Date Trigger Button */}
          <View style={tw`mb-4`}>
            <Text
              style={[
                tw`text-xs font-bold uppercase mb-2 tracking-wide`,
                isDark ? tw`text-zinc-400` : tw`text-slate-500`,
              ]}
            >
              Due Date
            </Text>
            <TouchableOpacity
              onPress={() => setShowCalendar(true)}
              style={[
                tw`p-3.5 border rounded-xl flex-row items-center justify-between`,
                isDark ? tw`bg-zinc-900 border-zinc-700` : tw`bg-slate-50 border-slate-200`,
              ]}
              accessibilityLabel="Due date selection button"
              accessibilityRole="button"
            >
              <View style={tw`flex-row items-center`}>
                <CalendarIcon size={18} color={isDark ? '#A1A1AA' : '#64748B'} style={tw`mr-2`} />
                <Text
                  style={[
                    tw`text-sm font-semibold`,
                    dueDate
                      ? isDark ? tw`text-indigo-400` : tw`text-indigo-600`
                      : isDark ? tw`text-zinc-400` : tw`text-slate-500`,
                  ]}
                >
                  {dueDate ? formatDueDate(dueDate) : 'No due date set'}
                </Text>
              </View>
              <Text style={tw`text-xs text-indigo-500 font-bold`}>
                {dueDate ? 'Edit' : 'Select'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Submit Actions */}
        <Button title="Save Task" onPress={handleSave} />
      </ScrollView>

      {/* Custom Calendar Dialog Modal */}
      <Modal
        visible={showCalendar}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCalendar(false)}
      >
        <View style={tw`flex-1 bg-black/60 justify-center items-center px-6`}>
          <View
            style={[
              tw`w-full max-w-sm rounded-3xl p-5 shadow-2xl border`,
              isDark ? tw`bg-zinc-800 border-zinc-700` : tw`bg-white border-slate-100`,
            ]}
          >
            {/* Header controls */}
            <View style={tw`flex-row justify-between items-center mb-4`}>
              <Text style={[tw`text-base font-bold`, isDark ? tw`text-white` : tw`text-slate-800`]}>
                Set Due Date
              </Text>
              <TouchableOpacity
                onPress={() => setShowCalendar(false)}
                style={[tw`p-1.5 rounded-full`, isDark ? tw`bg-zinc-700` : tw`bg-slate-100`]}
              >
                <X size={16} color={isDark ? '#A1A1AA' : '#64748B'} />
              </TouchableOpacity>
            </View>

            {/* Quick shortcuts */}
            <View style={tw`flex-row flex-wrap gap-1.5 mb-4`}>
              <TouchableOpacity
                onPress={() => setShortcutDate('today')}
                style={[tw`px-3 py-2 rounded-lg border bg-indigo-50 border-indigo-100 ${isDark ? 'bg-indigo-950/20 border-indigo-900/30' : ''}`]}
              >
                <Text style={tw`text-xs font-bold text-indigo-600`}>Today</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShortcutDate('tomorrow')}
                style={[tw`px-3 py-2 rounded-lg border bg-indigo-50 border-indigo-100 ${isDark ? 'bg-indigo-950/20 border-indigo-900/30' : ''}`]}
              >
                <Text style={tw`text-xs font-bold text-indigo-600`}>Tomorrow</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShortcutDate('nextWeek')}
                style={[tw`px-3 py-2 rounded-lg border bg-indigo-50 border-indigo-100 ${isDark ? 'bg-indigo-950/20 border-indigo-900/30' : ''}`]}
              >
                <Text style={tw`text-xs font-bold text-indigo-600`}>Next Week</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShortcutDate('none')}
                style={[tw`px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 ${isDark ? 'bg-zinc-700 border-zinc-600' : ''}`]}
              >
                <Text style={[tw`text-xs font-bold`, isDark ? tw`text-zinc-400` : tw`text-slate-500`]}>None</Text>
              </TouchableOpacity>
            </View>

            <View style={tw`border-t border-slate-100 my-2 ${isDark ? 'border-zinc-700' : ''}`} />

            {/* Calendar grid controls */}
            <View style={tw`flex-row justify-between items-center py-2 mb-2`}>
              <TouchableOpacity onPress={() => handleMonthChange('prev')} style={tw`p-1.5`}>
                <ChevronLeft size={18} color={isDark ? '#FFF' : '#334155'} />
              </TouchableOpacity>
              <Text style={[tw`text-sm font-bold`, isDark ? tw`text-white` : tw`text-slate-800`]}>
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </Text>
              <TouchableOpacity onPress={() => handleMonthChange('next')} style={tw`p-1.5`}>
                <ChevronRight size={18} color={isDark ? '#FFF' : '#334155'} />
              </TouchableOpacity>
            </View>

            {/* Week header */}
            <View style={tw`flex-row justify-between mb-1.5`}>
              {weekDays.map((wd, i) => (
                <Text
                  key={i}
                  style={[
                    tw`w-8 text-center text-xs font-semibold`,
                    isDark ? tw`text-zinc-500` : tw`text-slate-400`,
                  ]}
                >
                  {wd}
                </Text>
              ))}
            </View>

            {/* Days grid */}
            <View style={tw`flex-row flex-wrap justify-start gap-y-1.5`}>
              {calendarDays.map((day, idx) => {
                if (day === null) {
                  return <View key={`empty-${idx}`} style={tw`w-8 h-8`} />;
                }

                const isSelected =
                  dueDate &&
                  new Date(dueDate).getDate() === day.getDate() &&
                  new Date(dueDate).getMonth() === day.getMonth() &&
                  new Date(dueDate).getFullYear() === day.getFullYear();

                const isToday =
                  new Date().getDate() === day.getDate() &&
                  new Date().getMonth() === day.getMonth() &&
                  new Date().getFullYear() === day.getFullYear();

                return (
                  <TouchableOpacity
                    key={day.toISOString()}
                    onPress={() => selectDate(day)}
                    style={[
                      tw`w-8 h-8 rounded-lg justify-center items-center`,
                      isSelected
                        ? tw`bg-indigo-600`
                        : isToday
                          ? isDark ? tw`bg-zinc-700` : tw`bg-slate-200`
                          : null,
                    ]}
                  >
                    <Text
                      style={[
                        tw`text-xs font-semibold`,
                        isSelected
                          ? tw`text-white font-bold`
                          : isToday
                            ? isDark ? tw`text-white font-bold` : tw`text-slate-800 font-bold`
                            : isDark
                              ? tw`text-zinc-300`
                              : tw`text-slate-700`,
                      ]}
                    >
                      {day.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};
