import 'react-native-gesture-handler/jestSetup';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => {
  const mockStorage: Record<string, string> = {};
  return {
    setItem: jest.fn((key: string, value: string) => {
      mockStorage[key] = value;
      return Promise.resolve();
    }),
    getItem: jest.fn((key: string) => {
      return Promise.resolve(mockStorage[key] || null);
    }),
    removeItem: jest.fn((key: string) => {
      delete mockStorage[key];
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      Object.keys(mockStorage).forEach(key => delete mockStorage[key]);
      return Promise.resolve();
    }),
  };
});

// Mock react-native-worklets (must be before reanimated)
jest.mock('react-native-worklets', () => ({
  __esModule: true,
  default: {},
}));

// Mock Reanimated (inline mock — do NOT use react-native-reanimated/mock with v4+)
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');

  const AnimatedView = React.forwardRef((props: any, ref: any) =>
    React.createElement(View, { ...props, ref })
  );

  return {
    __esModule: true,
    default: {
      View: AnimatedView,
      createAnimatedComponent: (component: any) => component,
      call: () => {},
      addWhitelistedNativeProps: () => {},
    },
    useSharedValue: (initialValue: any) => ({ value: initialValue }),
    useAnimatedStyle: () => ({}),
    withTiming: (value: any) => value,
    withSpring: (value: any) => value,
    withRepeat: (value: any) => value,
    withSequence: (...values: any[]) => values[0],
    Easing: {
      linear: jest.fn(),
      ease: jest.fn(),
      out: () => jest.fn(),
      in: () => jest.fn(),
    },
    FadeInLeft: { duration: () => ({ duration: () => ({}) }) },
    FadeOutRight: { duration: () => ({ duration: () => ({}) }) },
    Layout: { springify: () => ({ mass: () => ({}) }) },
    View: AnimatedView,
  };
});

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: (props: any) => React.createElement(View, props),
    SafeAreaProvider: (props: any) => React.createElement(View, props),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// Mock Lucide React Native (to avoid SVG rendering issues in testing environment)
jest.mock('lucide-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  
  const createMockIcon = (name: string) => {
    return (props: any) => React.createElement(View, { ...props, testID: `icon-${name.toLowerCase()}` });
  };

  return {
    Mic: createMockIcon('Mic'),
    MicOff: createMockIcon('MicOff'),
    Plus: createMockIcon('Plus'),
    Circle: createMockIcon('Circle'),
    CheckCircle2: createMockIcon('CheckCircle2'),
    Trash2: createMockIcon('Trash2'),
    Search: createMockIcon('Search'),
    Calendar: createMockIcon('Calendar'),
    Moon: createMockIcon('Moon'),
    Sun: createMockIcon('Sun'),
    X: createMockIcon('X'),
    Keyboard: createMockIcon('Keyboard'),
    Check: createMockIcon('Check'),
    AlertCircle: createMockIcon('AlertCircle'),
    ArrowLeft: createMockIcon('ArrowLeft'),
    Pencil: createMockIcon('Pencil'),
    ChevronLeft: createMockIcon('ChevronLeft'),
    ChevronRight: createMockIcon('ChevronRight'),
    Inbox: createMockIcon('Inbox'),
    Clock: createMockIcon('Clock'),
    ListFilter: createMockIcon('ListFilter'),
    ArrowUpDown: createMockIcon('ArrowUpDown'),
  };
});

// Mock expo-av Audio
jest.mock('expo-av', () => {
  return {
    Audio: {
      requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
      setAudioModeAsync: jest.fn().mockResolvedValue(undefined),
      RecordingOptionsPresets: { HIGH_QUALITY: {} },
      Recording: {
        createAsync: jest.fn().mockResolvedValue({
          recording: {
            stopAndUnloadAsync: jest.fn().mockResolvedValue(undefined),
            getURI: jest.fn().mockReturnValue('mock-file-uri.m4a'),
          },
        }),
      },
    },
  };
});

// Mock useNavigation and useRoute from React Navigation
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockRoute = { name: 'AddTask', params: {} };
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: mockNavigate,
      goBack: mockGoBack,
    }),
    useRoute: () => mockRoute,
  };
});

export { mockNavigate, mockGoBack, mockRoute };
