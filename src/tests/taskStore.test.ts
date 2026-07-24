import { useTaskStore } from '../store/taskStore';
import { storageService } from '../services/storage/storageService';

// Mock storageService methods to monitor triggers
jest.spyOn(storageService, 'saveTasks');

describe('Task Store (Zustand)', () => {
  beforeEach(() => {
    // Reset state before each test
    const { getState } = useTaskStore;
    useTaskStore.setState({
      tasks: [],
      searchQuery: '',
      filter: 'all',
      sortBy: 'createdAt',
      isLoading: false,
    });
    jest.clearAllMocks();
  });

  test('should initialize with an empty task array', () => {
    const state = useTaskStore.getState();
    expect(state.tasks).toEqual([]);
    expect(state.searchQuery).toBe('');
    expect(state.filter).toBe('all');
  });

  test('should add a task with default parameters', async () => {
    const { addTask } = useTaskStore.getState();

    await addTask('Buy groceries');

    const state = useTaskStore.getState();
    expect(state.tasks.length).toBe(1);
    expect(state.tasks[0].title).toBe('Buy groceries');
    expect(state.tasks[0].description).toBeUndefined();
    expect(state.tasks[0].completed).toBe(false);
    expect(state.tasks[0].id).toBeDefined();
    expect(state.tasks[0].createdAt).toBeDefined();
    
    // Check that AsyncStorage save was called
    expect(storageService.saveTasks).toHaveBeenCalledTimes(1);
    expect(storageService.saveTasks).toHaveBeenCalledWith(state.tasks);
  });

  test('should add a task with optional description and due date', async () => {
    const { addTask } = useTaskStore.getState();
    const dueDate = new Date().toISOString();

    await addTask('Call Mom', 'Discuss weekend plans', dueDate);

    const state = useTaskStore.getState();
    expect(state.tasks.length).toBe(1);
    expect(state.tasks[0].title).toBe('Call Mom');
    expect(state.tasks[0].description).toBe('Discuss weekend plans');
    expect(state.tasks[0].dueDate).toBe(dueDate);
  });

  test('should toggle task completed status', async () => {
    const { addTask, toggleTask } = useTaskStore.getState();
    await addTask('Wash the car');
    
    const task = useTaskStore.getState().tasks[0];
    expect(task.completed).toBe(false);

    await toggleTask(task.id);
    expect(useTaskStore.getState().tasks[0].completed).toBe(true);

    await toggleTask(task.id);
    expect(useTaskStore.getState().tasks[0].completed).toBe(false);
    expect(storageService.saveTasks).toHaveBeenCalledTimes(3); // 1 add + 2 toggles
  });

  test('should delete a task by ID', async () => {
    const { addTask, deleteTask } = useTaskStore.getState();
    await addTask('Task 1');
    await addTask('Task 2');

    const firstState = useTaskStore.getState().tasks;
    expect(firstState.length).toBe(2);

    const targetId = firstState[0].id;
    await deleteTask(targetId);

    const state = useTaskStore.getState();
    expect(state.tasks.length).toBe(1);
    expect(state.tasks.find((t) => t.id === targetId)).toBeUndefined();
    expect(storageService.saveTasks).toHaveBeenCalledTimes(3); // 2 adds + 1 delete
  });

  test('should update a task details', async () => {
    const { addTask, updateTask } = useTaskStore.getState();
    await addTask('Task 1', 'Desc 1');

    const task = useTaskStore.getState().tasks[0];
    await updateTask(task.id, {
      title: 'Updated Task 1',
      description: 'Updated Desc 1',
    });

    const state = useTaskStore.getState();
    expect(state.tasks[0].title).toBe('Updated Task 1');
    expect(state.tasks[0].description).toBe('Updated Desc 1');
  });
});
