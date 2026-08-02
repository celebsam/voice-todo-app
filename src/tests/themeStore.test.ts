import { useThemeStore } from '../store/themeStore';
import { storageService } from '../services/storage/storageService';

jest.spyOn(storageService, 'saveTheme');

describe('Theme Store (Zustand)', () => {
  beforeEach(() => {
    useThemeStore.setState({
      theme: 'light',
      isInitialized: false,
    });
    jest.clearAllMocks();
  });

  test('should initialize with light theme by default', () => {
    const state = useThemeStore.getState();
    expect(state.theme).toBe('light');
    expect(state.isInitialized).toBe(false);
  });

  test('should toggle theme from light to dark and save preference', async () => {
    const { toggleTheme } = useThemeStore.getState();

    await toggleTheme();
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(storageService.saveTheme).toHaveBeenCalledWith('dark');

    await toggleTheme();
    expect(useThemeStore.getState().theme).toBe('light');
    expect(storageService.saveTheme).toHaveBeenCalledWith('light');
  });

  test('should load theme from storage preference', async () => {
    const { loadTheme } = useThemeStore.getState();
    
    // Mock loadTheme to return 'dark'
    jest.spyOn(storageService, 'loadTheme').mockResolvedValueOnce('dark');

    await loadTheme();
    
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(useThemeStore.getState().isInitialized).toBe(true);
  });

  test('should keep light theme if storage preference is empty/null', async () => {
    const { loadTheme } = useThemeStore.getState();
    
    // Mock loadTheme to return null
    jest.spyOn(storageService, 'loadTheme').mockResolvedValueOnce(null);

    await loadTheme();
    
    expect(useThemeStore.getState().theme).toBe('light');
    expect(useThemeStore.getState().isInitialized).toBe(true);
  });
});
