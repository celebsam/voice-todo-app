import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { AddTaskScreen } from '../screens/AddTaskScreen';
import { useTaskStore } from '../store/taskStore';
import { mockGoBack } from './setup';

describe('AddTaskScreen Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset store state
    useTaskStore.setState({
      tasks: [],
      searchQuery: '',
      filter: 'all',
      sortBy: 'createdAt',
      isLoading: false,
    });
  });

  test('renders form elements correctly', () => {
    const { getByPlaceholderText, getByText } = render(<AddTaskScreen />);

    expect(getByPlaceholderText('e.g. Call dentist office')).toBeTruthy();
    expect(getByPlaceholderText('Add details, notes or sub-steps...')).toBeTruthy();
    expect(getByText('No due date set')).toBeTruthy();
  });

  test('shows validation error when attempting to save empty task title', () => {
    const { getByText } = render(<AddTaskScreen />);

    const saveButton = getByText('Save Task');
    fireEvent.press(saveButton);

    expect(getByText('Task title is required')).toBeTruthy();
    expect(mockGoBack).not.toHaveBeenCalled();
  });

  test('successfully calls addTask and goes back on valid form submission', async () => {
    const addTaskSpy = jest.fn();
    useTaskStore.setState({ addTask: addTaskSpy } as any);

    const { getByPlaceholderText, getByText } = render(<AddTaskScreen />);

    const titleInput = getByPlaceholderText('e.g. Call dentist office');
    fireEvent.changeText(titleInput, 'Read book');

    const descInput = getByPlaceholderText('Add details, notes or sub-steps...');
    fireEvent.changeText(descInput, 'Read 2 chapters');

    const saveButton = getByText('Save Task');
    fireEvent.press(saveButton);

    await waitFor(() => {
      expect(addTaskSpy).toHaveBeenCalledTimes(1);
      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });
  });
});
