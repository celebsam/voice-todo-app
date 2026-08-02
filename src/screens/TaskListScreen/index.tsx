import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar, Clock, Plus } from 'lucide-react-native';
import { useCallback, useEffect, useMemo } from 'react';
import {
    FlatList,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from 'twrnc';

import { EmptyState } from '../../components/EmptyState';
import { FAB } from '../../components/FAB';
import { Header } from '../../components/Header';
import { SearchBar } from '../../components/SearchBar';
import { TaskCard } from '../../components/TaskCard';
import { selectFilteredTasks, TaskFilter, useTaskStore } from '../../store/taskStore';
import { useThemeStore } from '../../store/themeStore';
import { RootStackParamList, Task } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'TaskList'>;

export const TaskListScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  
  // Stores state
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  const {
    tasks,
    searchQuery,
    filter,
    sortBy,
    isLoading,
    addTask,
    deleteTask,
    toggleTask,
    loadTasks,
    searchTasks,
    filterTasks,
    setSortBy,
  } = useTaskStore();

  // Load tasks from storage on mount
  useEffect(() => {
    loadTasks();
  }, []);

  // Filter and search tasks — computed locally to avoid Zustand re-render loop.
  // useTaskStore(selectFilteredTasks) returns a new array reference every render,
  // which breaks Zustand's referential equality check and causes infinite re-renders.
  const filteredTasks = useMemo(
    () => selectFilteredTasks({ tasks, searchQuery, filter, sortBy } as any),
    [tasks, searchQuery, filter, sortBy]
  );

  // Active tasks count
  const activeTasksCount = useMemo(() => {
    return tasks.filter((t) => !t.completed).length;
  }, [tasks]);

  const subtitleText = useMemo(() => {
    if (isLoading) return 'Syncing storage...';
    if (tasks.length === 0) return 'No tasks yet';
    return `${activeTasksCount} active task${activeTasksCount === 1 ? '' : 's'}`;
  }, [activeTasksCount, tasks.length, isLoading]);

  // Voice command handler
  const handleVoiceTasksCreated = useCallback(
    async (titles: string[]) => {
      for (const title of titles) {
        await addTask(title);
      }
    },
    [addTask]
  );

  const handleToggle = useCallback(
    (id: string) => {
      toggleTask(id);
    },
    [toggleTask]
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteTask(id);
    },
    [deleteTask]
  );

  const handleEdit = useCallback(
    (task: Task) => {
      navigation.navigate('EditTask', { task });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: any }) => (
      <TaskCard task={item} onToggle={handleToggle} onDelete={handleDelete} onEdit={handleEdit} />
    ),
    [handleToggle, handleDelete, handleEdit]
  );

  // Filter Categories UI
  const filterOptions: { label: string; value: TaskFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'completed' },
  ];

  return (
    <SafeAreaView
      style={[
        tw`flex-1`,
        isDark ? tw`bg-zinc-900` : tw`bg-slate-50`,
      ]}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Screen Header */}
      <Header title="My Tasks" subtitle={subtitleText} />

      {/* Live Search Inputs */}
      <SearchBar value={searchQuery} onChangeText={searchTasks} />

      {/* Filter Tabs & Sort Config panel */}
      <View style={tw`px-5 py-2 flex-row justify-between items-center z-10`}>
        {/* Filters */}
        <View style={tw`flex-row gap-1.5`}>
          {filterOptions.map((opt) => {
            const isSelected = filter === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => filterTasks(opt.value)}
                style={[
                  tw`px-3 py-1.5 rounded-lg border`,
                  isSelected
                    ? isDark
                      ? tw`bg-indigo-500 border-indigo-500`
                      : tw`bg-indigo-600 border-indigo-600`
                    : isDark
                      ? tw`bg-zinc-800 border-zinc-700`
                      : tw`bg-slate-100 border-slate-200`,
                ]}
              >
                <Text
                  style={[
                    tw`text-xs font-semibold`,
                    isSelected
                      ? tw`text-white`
                      : isDark
                        ? tw`text-zinc-400`
                        : tw`text-slate-600`,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Sort options */}
        <View style={tw`flex-row items-center border rounded-lg overflow-hidden bg-slate-100 border-slate-200 ${isDark ? 'bg-zinc-800 border-zinc-700' : ''}`}>
          <TouchableOpacity
            onPress={() => setSortBy('createdAt')}
            style={[
              tw`p-2 flex-row items-center`,
              sortBy === 'createdAt'
                ? isDark
                  ? tw`bg-zinc-700`
                  : tw`bg-slate-200`
                : null,
            ]}
            accessibilityLabel="Sort by creation date"
            accessibilityRole="button"
          >
            <Clock size={14} color={sortBy === 'createdAt' ? (isDark ? '#FFF' : '#334155') : '#94A3B8'} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy('dueDate')}
            style={[
              tw`p-2 flex-row items-center border-l border-slate-200 ${isDark ? 'border-zinc-700' : ''}`,
              sortBy === 'dueDate'
                ? isDark
                  ? tw`bg-zinc-700`
                  : tw`bg-slate-200`
                : null,
            ]}
            accessibilityLabel="Sort by due date"
            accessibilityRole="button"
          >
            <Calendar size={14} color={sortBy === 'dueDate' ? (isDark ? '#FFF' : '#334155') : '#94A3B8'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Add Task Screen Trigger Bar */}
      <View style={tw`px-5 py-1.5`}>
        <TouchableOpacity
          onPress={() => navigation.navigate('AddTask')}
          activeOpacity={0.8}
          style={[
            tw`py-3 px-4 rounded-xl border border-dashed flex-row items-center justify-center gap-2`,
            isDark
              ? tw`border-zinc-700 bg-zinc-800/30`
              : tw`border-slate-300 bg-slate-100/50`,
          ]}
          accessibilityLabel="Navigate to create task form"
          accessibilityRole="button"
        >
          <Plus size={16} color={isDark ? '#A1A1AA' : '#64748B'} />
          <Text style={[tw`text-xs font-semibold`, isDark ? tw`text-zinc-400` : tw`text-slate-500`]}>
            Create new task manually...
          </Text>
        </TouchableOpacity>
      </View>

      {/* Task List container */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          title={
            searchQuery
              ? 'No matching results'
              : filter === 'completed'
                ? 'No completed tasks'
                : filter === 'active'
                  ? 'All tasks completed!'
                  : 'Start adding tasks'
          }
          description={
            searchQuery
              ? 'Try modifying your search text to match your task titles.'
              : filter === 'completed'
                ? 'Tasks you check off will appear in this category.'
                : filter === 'active'
                  ? 'Great job! Clean slate. Ready to rest or write something new?'
                  : 'Write them down, schedule a due date, or press the mic button to speak them.'
          }
          iconType={searchQuery ? 'search' : filter === 'completed' ? 'completed' : 'tasks'}
        />
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={tw`pb-24 pt-2`}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={true}
        />
      )}

      {/* Voice FAB */}
      <FAB onTasksCreated={handleVoiceTasksCreated} />
    </SafeAreaView>
  );
};
