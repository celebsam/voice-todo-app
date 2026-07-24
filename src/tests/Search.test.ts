import { useTaskStore, selectFilteredTasks } from '../store/taskStore';
import { Task } from '../types';

describe('Search and Filter Engine', () => {
  const mockTasks: Task[] = [
    {
      id: '1',
      title: 'Buy milk',
      description: 'Get fat-free milk from Trader Joes',
      completed: false,
      createdAt: new Date('2026-07-20T10:00:00.000Z').toISOString(),
      dueDate: new Date('2026-07-25T18:00:00.000Z').toISOString(), // Due soon
    },
    {
      id: '2',
      title: 'Call landlord',
      description: 'Discuss lease extension',
      completed: true,
      createdAt: new Date('2026-07-21T10:00:00.000Z').toISOString(),
      // No due date
    },
    {
      id: '3',
      title: 'Read research paper',
      description: 'Read deep learning paper',
      completed: false,
      createdAt: new Date('2026-07-22T10:00:00.000Z').toISOString(),
      dueDate: new Date('2026-07-24T18:00:00.000Z').toISOString(), // Due today/earliest
    },
  ];

  beforeEach(() => {
    useTaskStore.setState({
      tasks: mockTasks,
      searchQuery: '',
      filter: 'all',
      sortBy: 'createdAt',
    });
  });

  test('should return all tasks when no search query or filter is active', () => {
    const results = selectFilteredTasks(useTaskStore.getState());
    expect(results.length).toBe(3);
    // Default sorting is newest created first (id 3, then 2, then 1)
    expect(results[0].id).toBe('3');
    expect(results[1].id).toBe('2');
    expect(results[2].id).toBe('1');
  });

  test('should live filter results by task title search query', () => {
    // Search matching title
    useTaskStore.setState({ searchQuery: 'milk' });
    let results = selectFilteredTasks(useTaskStore.getState());
    expect(results.length).toBe(1);
    expect(results[0].title).toBe('Buy milk');

    // Search matching description
    useTaskStore.setState({ searchQuery: 'lease' });
    results = selectFilteredTasks(useTaskStore.getState());
    expect(results.length).toBe(1);
    expect(results[0].title).toBe('Call landlord');

    // Case-insensitive search
    useTaskStore.setState({ searchQuery: 'RESEARCH' });
    results = selectFilteredTasks(useTaskStore.getState());
    expect(results.length).toBe(1);
    expect(results[0].title).toBe('Read research paper');
  });

  test('should filter by active tasks', () => {
    useTaskStore.setState({ filter: 'active' });
    const results = selectFilteredTasks(useTaskStore.getState());
    expect(results.length).toBe(2);
    expect(results.find((t) => t.id === '2')).toBeUndefined(); // Completed task excluded
  });

  test('should filter by completed tasks', () => {
    useTaskStore.setState({ filter: 'completed' });
    const results = selectFilteredTasks(useTaskStore.getState());
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('2'); // Incomplete tasks excluded
  });

  test('should sort by due date correctly, showing earlier dates first, then no due dates', () => {
    useTaskStore.setState({ sortBy: 'dueDate' });
    const results = selectFilteredTasks(useTaskStore.getState());
    
    expect(results.length).toBe(3);
    // ID 3 is due 07-24 (earliest)
    expect(results[0].id).toBe('3');
    // ID 1 is due 07-25 (latest)
    expect(results[1].id).toBe('1');
    // ID 2 has no due date (sorted last)
    expect(results[2].id).toBe('2');
  });
});
