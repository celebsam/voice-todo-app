import { create } from 'zustand';
import { Task } from '../types';
import { storageService } from '../services/storage/storageService';

export type TaskFilter = 'all' | 'active' | 'completed';
export type TaskSortBy = 'createdAt' | 'dueDate';

interface TaskState {
  tasks: Task[];
  searchQuery: string;
  filter: TaskFilter;
  sortBy: TaskSortBy;
  isLoading: boolean;
  
  // Core Actions
  addTask: (title: string, description?: string, dueDate?: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => Promise<void>;
  
  // Storage Actions
  loadTasks: () => Promise<void>;
  saveTasks: () => Promise<void>;
  
  // UI filter/search/sort Actions
  searchTasks: (query: string) => void;
  filterTasks: (filter: TaskFilter) => void;
  setSortBy: (sortBy: TaskSortBy) => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  searchQuery: '',
  filter: 'all',
  sortBy: 'createdAt',
  isLoading: false,

  addTask: async (title: string, description?: string, dueDate?: string) => {
    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
      title: title.trim(),
      description: description?.trim() || undefined,
      completed: false,
      createdAt: new Date().toISOString(),
      dueDate: dueDate || undefined,
    };

    set((state) => ({
      tasks: [newTask, ...state.tasks],
    }));

    await get().saveTasks();
  },

  deleteTask: async (id: string) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));

    await get().saveTasks();
  },

  toggleTask: async (id: string) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));

    await get().saveTasks();
  },

  updateTask: async (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }));

    await get().saveTasks();
  },

  loadTasks: async () => {
    set({ isLoading: true });
    try {
      const loaded = await storageService.loadTasks();
      set({ tasks: loaded });
    } catch (e) {
      console.error('Failed to load tasks:', e);
    } finally {
      set({ isLoading: false });
    }
  },

  saveTasks: async () => {
    try {
      const currentTasks = get().tasks;
      await storageService.saveTasks(currentTasks);
    } catch (e) {
      console.error('Failed to save tasks:', e);
    }
  },

  searchTasks: (query: string) => {
    set({ searchQuery: query });
  },

  filterTasks: (filter: TaskFilter) => {
    set({ filter });
  },

  setSortBy: (sortBy: TaskSortBy) => {
    set({ sortBy });
  },
}));

/**
 * A selector utility to return filtered, searched, and sorted tasks
 */
export const selectFilteredTasks = (state: TaskState) => {
  let list = [...state.tasks];

  // Search filter (live matching title or description)
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
    );
  }

  // Status Filter
  if (state.filter === 'active') {
    list = list.filter((t) => !t.completed);
  } else if (state.filter === 'completed') {
    list = list.filter((t) => t.completed);
  }

  // Sorting
  list.sort((a, b) => {
    if (state.sortBy === 'dueDate') {
      // Sort tasks with due dates first, then fallback to creation date
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      // If neither has due date, sort by creation date
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else {
      // Default: sort by creation date (newest first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return list;
};
