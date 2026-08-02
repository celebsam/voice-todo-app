import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TaskCard } from '../components/TaskCard';
import { Task } from '../types';

describe('TaskCard Component', () => {
  const mockTask: Task = {
    id: '123',
    title: 'Test Task',
    description: 'This is a test task description',
    completed: false,
    createdAt: new Date().toISOString(),
  };

  const mockOnToggle = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnEdit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders correctly with title and description', () => {
    const { getByText } = render(
      <TaskCard task={mockTask} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
    );

    expect(getByText('Test Task')).toBeTruthy();
    expect(getByText('This is a test task description')).toBeTruthy();
  });

  test('calls onToggle when checkmark is pressed', () => {
    const { getByLabelText } = render(
      <TaskCard task={mockTask} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
    );

    const checkbox = getByLabelText('Toggle task: Test Task');
    fireEvent.press(checkbox);

    expect(mockOnToggle).toHaveBeenCalledTimes(1);
    expect(mockOnToggle).toHaveBeenCalledWith('123');
  });

  test('calls onDelete when trash icon is pressed', () => {
    const { getByLabelText } = render(
      <TaskCard task={mockTask} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
    );

    const deleteBtn = getByLabelText('Delete task: Test Task');
    fireEvent.press(deleteBtn);

    expect(mockOnDelete).toHaveBeenCalledTimes(1);
    expect(mockOnDelete).toHaveBeenCalledWith('123');
  });

  test('calls onEdit when edit icon is pressed', () => {
    const { getByLabelText } = render(
      <TaskCard task={mockTask} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
    );

    const editBtn = getByLabelText('Edit task: Test Task');
    fireEvent.press(editBtn);

    expect(mockOnEdit).toHaveBeenCalledTimes(1);
    expect(mockOnEdit).toHaveBeenCalledWith(mockTask);
  });

  test('indicates completed state via accessibility state', () => {
    const completedTask: Task = {
      ...mockTask,
      completed: true,
    };

    const { getByLabelText } = render(
      <TaskCard task={completedTask} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
    );

    const checkbox = getByLabelText('Toggle task: Test Task');
    expect(checkbox.props.accessibilityState.checked).toBe(true);
  });

  test('renders due date badge correctly', () => {
    const datedTask: Task = {
      ...mockTask,
      dueDate: new Date().toISOString(), // Today
    };

    const { getByText } = render(
      <TaskCard task={datedTask} onToggle={mockOnToggle} onDelete={mockOnDelete} onEdit={mockOnEdit} />
    );

    expect(getByText('Due: Today')).toBeTruthy();
  });
});
