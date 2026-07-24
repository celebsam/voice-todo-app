import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, ThemeMode } from '../../types';

const TASKS_KEY = '@todo_app_tasks';
const THEME_KEY = '@todo_app_theme';

export const storageService = {
  /**
   * Save tasks to local storage
   */
  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      const jsonValue = JSON.stringify(tasks);
      await AsyncStorage.setItem(TASKS_KEY, jsonValue);
    } catch (error) {
      console.error('Failed to save tasks to local storage:', error);
      throw new Error('Storage write failure');
    }
  },

  /**
   * Load tasks from local storage
   */
  async loadTasks(): Promise<Task[]> {
    try {
      const jsonValue = await AsyncStorage.getItem(TASKS_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Failed to load tasks from local storage:', error);
      return [];
    }
  },

  /**
   * Save theme preference
   */
  async saveTheme(theme: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  },

  /**
   * Load theme preference
   */
  async loadTheme(): Promise<ThemeMode | null> {
    try {
      const theme = await AsyncStorage.getItem(THEME_KEY);
      if (theme === 'light' || theme === 'dark') {
        return theme;
      }
      return null;
    } catch (error) {
      console.error('Failed to load theme preference:', error);
      return null;
    }
  },
};
