import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AlertCircle, Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { useState } from 'react';
import {
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from 'twrnc';

import { Button } from '../../components/Button';
import { Header } from '../../components/Header';
import { useTaskStore } from '../../store/taskStore';
import { useThemeStore } from '../../store/themeStore';
import { RootStackParamList, Task } from '../../types';
import { formatDueDate } from '../../utils/dateFormatter';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const AddTaskScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const addTask    = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const isDark     = useThemeStore((state) => state.theme === 'dark');

  // useRoute is typed loosely here because this component serves two routes.
  // We only access params after confirming the route name.
  const route = useRoute();
  const editTask: Task | undefined =
    route.name === 'EditTask'
      ? (route.params as { task: Task }).task
      : undefined;
  const isEditMode = Boolean(editTask);

  // Form State — pre-populate when editing
  const [title, setTitle]             = useState(editTask?.title ?? '');
  const [description, setDescription] = useState(editTask?.description ?? '');
  const [dueDate, setDueDate]         = useState<string | undefined>(editTask?.dueDate);
  const [titleTouched, setTitleTouched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Calendar Modal State
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(
    dueDate ? new Date(dueDate) : new Date()
  );

  const isTitleInvalid = titleTouched && !title.trim();

  const handleSave = async () => {
    setTitleTouched(true);
    if (!title.trim()) {
      setErrorMessage('Task title is required');
      return;
    }

    if (isEditMode && editTask) {
      await updateTask(editTask.id, {
        title:       title.trim(),
        description: description.trim() || undefined,
        dueDate:     dueDate || undefined,
      });
    } else {
      await addTask(title, description, dueDate);
    }

    navigation.goBack();
  };

  // Calendar helpers
  const getDaysInMonth = (date: Date) => {
    const year     = date.getFullYear();
    const month    = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const total    = new Date(year, month + 1, 0).getDate();
    const days: (Date | null)[] = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= total; i++) days.push(new Date(year, month, i));
    return days;
  };

  const handleMonthChange = (direction: 'prev' | 'next') => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() + (direction === 'next' ? 1 : -1));
    setCurrentMonth(d);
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
      const d = new Date(); d.setDate(today.getDate() + 1);
      setDueDate(d.toISOString());
    } else if (type === 'nextWeek') {
      const d = new Date(); d.setDate(today.getDate() + 7);
      setDueDate(d.toISOString());
    } else {
      setDueDate(undefined);
    }
    setShowCalendar(false);
  };

  const calendarDays = getDaysInMonth(currentMonth);
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  // Highlight the currently selected date on the calendar
  const selectedDate = dueDate ? new Date(dueDate) : undefined;
  const isSelected = (d: Date) =>
    selectedDate !== undefined &&
    d.getFullYear() === selectedDate.getFullYear() &&
    d.getMonth()    === selectedDate.getMonth() &&
    d.getDate()     === selectedDate.getDate();

  const today = new Date();
  const isToday = (d: Date) =>
    d.getFullYear() === today.getFullYear() &&
    d.getMonth()    === today.getMonth() &&
    d.getDate()     === today.getDate();

  return (
    <SafeAreaView style={[tw`flex-1`, isDark ? tw`bg-zinc-900` : tw`bg-slate-50`]}>
      <Header
        title={isEditMode ? 'Edit Task' : 'New Task'}
        showBack
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={tw`p-5 pb-10`}>
        <View
          style={[
            tw`p-5 rounded-2xl border shadow-sm mb-6`,
            isDark ? tw`bg-zinc-800 border-zinc-700` : tw`bg-white border-slate-200`,
          ]}
        >
          {/* Title */}
          <View style={tw`mb-4`}>
            <Text style={[tw`text-xs font-bold uppercase mb-2 tracking-wide`, isDark ? tw`text-zinc-400` : tw`text-slate-500`]}>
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
              aria-required={true}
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

          {/* Description */}
          <View style={tw`mb-5`}>
            <Text style={[tw`text-xs font-bold uppercase mb-2 tracking-wide`, isDark ? tw`text-zinc-400` : tw`text-slate-500`]}>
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

          {/* Due Date */}
          <View style={tw`mb-4`}>
            <Text style={[tw`text-xs font-bold uppercase mb-2 tracking-wide`, isDark ? tw`text-zinc-400` : tw`text-slate-500`]}>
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
                      : isDark ? tw`text-zinc-400`   : tw`text-slate-500`,
                  ]}
                >
                  {dueDate ? formatDueDate(dueDate) : 'No due date set'}
                </Text>
              </View>
              <Text style={tw`text-xs text-indigo-500 font-bold`}>
                {dueDate ? 'Change' : 'Select'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Button title={isEditMode ? 'Save Changes' : 'Save Task'} onPress={handleSave} />
      </ScrollView>

      {/* Calendar Modal */}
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
            {/* Header */}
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
              {(['today', 'tomorrow', 'nextWeek'] as const).map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setShortcutDate(s)}
                  style={[tw`px-3 py-2 rounded-lg border bg-indigo-50 border-indigo-100 ${isDark ? 'bg-indigo-950/20 border-indigo-900/30' : ''}`]}
                >
                  <Text style={tw`text-xs font-bold text-indigo-600`}>
                    {s === 'today' ? 'Today' : s === 'tomorrow' ? 'Tomorrow' : 'Next Week'}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => setShortcutDate('none')}
                style={[tw`px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 ${isDark ? 'bg-zinc-700 border-zinc-600' : ''}`]}
              >
                <Text style={[tw`text-xs font-bold`, isDark ? tw`text-zinc-400` : tw`text-slate-500`]}>None</Text>
              </TouchableOpacity>
            </View>

            <View style={tw`border-t border-slate-100 my-2 ${isDark ? 'border-zinc-700' : ''}`} />

            {/* Month nav */}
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
                  style={[tw`text-center text-xs font-bold w-9`, isDark ? tw`text-zinc-500` : tw`text-slate-400`]}
                >
                  {wd}
                </Text>
              ))}
            </View>

            {/* Calendar grid */}
            <View style={tw`flex-row flex-wrap`}>
              {calendarDays.map((day, i) => {
                if (!day) {
                  return <View key={`empty-${i}`} style={tw`w-9 h-9 m-0.5`} />;
                }
                const sel = isSelected(day);
                const tod = isToday(day);
                const isPast = day < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                return (
                  <TouchableOpacity
                    key={day.toISOString()}
                    onPress={() => selectDate(day)}
                    disabled={isPast}
                    style={[
                      tw`w-9 h-9 m-0.5 rounded-full items-center justify-center`,
                      sel ? tw`bg-indigo-600` : tod ? (isDark ? tw`bg-zinc-700` : tw`bg-slate-100`) : null,
                      isPast ? tw`opacity-30` : null,
                    ]}
                    accessibilityLabel={`Select ${day.toDateString()}`}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[
                        tw`text-sm font-semibold`,
                        sel ? tw`text-white` : isDark ? tw`text-white` : tw`text-slate-700`,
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
