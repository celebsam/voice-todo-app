export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string; // ISO date string
  dueDate?: string; // ISO date string
}

export type ThemeMode = 'light' | 'dark';

export type RootStackParamList = {
  TaskList: undefined;
  AddTask: { initialTitle?: string } | undefined;
  EditTask: { task: Task };
};
