import { Calendar, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInLeft, FadeOutRight, Layout } from 'react-native-reanimated';
import tw from 'twrnc';
import { useThemeStore } from '../../store/themeStore';
import { Task } from '../../types';
import { formatDueDate, isOverdue } from '../../utils/dateFormatter';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = React.memo(({
  task,
  onToggle,
  onDelete,
  onEdit,
}) => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';
  const { id, title, description, completed, dueDate } = task;

  const showOverdue = dueDate && isOverdue(dueDate) && !completed;
  const formattedDate = dueDate ? formatDueDate(dueDate) : '';

  return (
    <Animated.View
      entering={FadeInLeft.duration(300)}
      exiting={FadeOutRight.duration(250)}
      layout={Layout.springify().mass(0.8)}
      style={[
        tw`mx-5 my-1.5 p-4 rounded-2xl border shadow-sm flex-row items-start justify-between`,
        completed
          ? isDark
            ? tw`bg-zinc-900 border-zinc-800 opacity-60`
            : tw`bg-slate-50 border-slate-100 opacity-60`
          : isDark
            ? tw`bg-zinc-800 border-zinc-700`
            : tw`bg-white border-slate-200`,
      ]}
    >
      {/* Complete/Incomplete Checkbox Toggle */}
      <TouchableOpacity
        onPress={() => onToggle(id)}
        style={tw`p-1 mr-2 mt-0.5`}
        accessibilityLabel={`Toggle task: ${title}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: completed }}
      >
        {completed ? (
          <CheckCircle2 size={22} color={isDark ? '#6366F1' : '#4F46E5'} />
        ) : (
          <Circle size={22} color={isDark ? '#71717A' : '#94A3B8'} />
        )}
      </TouchableOpacity>

      {/* Task Details */}
      <View style={tw`flex-1 mr-2`}>
        <Text
          style={[
            tw`text-base font-semibold leading-5`,
            completed
              ? [tw`line-through`, isDark ? tw`text-zinc-500` : tw`text-slate-400`]
              : isDark ? tw`text-white` : tw`text-slate-800`,
          ]}
        >
          {title}
        </Text>

        {description ? (
          <Text
            style={[
              tw`text-sm mt-1 leading-4`,
              completed
                ? isDark ? tw`text-zinc-600` : tw`text-slate-400`
                : isDark ? tw`text-zinc-400` : tw`text-slate-500`,
            ]}
          >
            {description}
          </Text>
        ) : null}

        {/* Optional Due Date Badge */}
        {dueDate && (
          <View style={tw`flex-row items-center mt-2.5`}>
            <View
              style={[
                tw`flex-row items-center px-2 py-1 rounded-md border`,
                showOverdue
                  ? isDark
                    ? tw`bg-rose-950/30 border-rose-900/50`
                    : tw`bg-rose-50 border-rose-100`
                  : isDark
                    ? tw`bg-zinc-700/50 border-zinc-600`
                    : tw`bg-slate-100 border-slate-200`,
              ]}
            >
              <Calendar
                size={12}
                color={showOverdue ? '#F43F5E' : isDark ? '#A1A1AA' : '#64748B'}
                style={tw`mr-1`}
              />
              <Text
                style={[
                  tw`text-xs font-semibold`,
                  showOverdue
                    ? tw`text-rose-600`
                    : isDark
                      ? tw`text-zinc-400`
                      : tw`text-slate-600`,
                ]}
              >
                {showOverdue ? `Overdue: ${formattedDate}` : `Due: ${formattedDate}`}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Action buttons: edit + delete */}
      <View style={tw`flex-col items-center gap-1.5`}>
        <TouchableOpacity
          onPress={() => onEdit(task)}
          style={tw`p-1.5 rounded-full border border-transparent`}
          accessibilityLabel={`Edit task: ${title}`}
          accessibilityRole="button"
        >
          <Pencil size={16} color={isDark ? '#818CF8' : '#6366F1'} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onDelete(id)}
          style={tw`p-1.5 rounded-full border border-transparent`}
          accessibilityLabel={`Delete task: ${title}`}
          accessibilityRole="button"
        >
          <Trash2 size={16} color={isDark ? '#F43F5E' : '#E11D48'} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
});
