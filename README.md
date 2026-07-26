# 📋 TaskFlow — Production-Quality React Native To-Do App

A **polished, production-ready** React Native to-do list application built with Expo SDK 57. Features intelligent voice-to-task creation via OpenAI Whisper API, live search, smart filtering, due-date management, light/dark theme persistence, smooth animations, and comprehensive unit tests.

> Designed and built as a coding assessment deliverable demonstrating **clean architecture**, **modern React Native patterns**, **scalable state management**, and **thoughtful UI/UX** — ready to defend in a technical interview.

---

## ✨ Features

### Core Task Management
- **Add tasks** with title, optional description, and optional due date
- **Delete tasks** with animated exit transitions
- **Toggle completed/incomplete** with visual differentiation (strikethrough, opacity)
- **Persist all tasks** locally via AsyncStorage — survive app restarts

### 🎙️ Voice Input (AI-Powered)
- **Floating Action Button (FAB)** triggers voice recording
- Records audio using `expo-av` and transcribes via **OpenAI Whisper API**
- **Intelligent task splitting** — spoken compound phrases are parsed into discrete tasks:
  - _"Buy groceries and call mom and wash my car"_ → 3 separate tasks
- **Graceful fallback simulator** when no API key is configured — allows testers to demo the full flow with preset phrases or custom text input
- Handles: permission denied, no speech detected, API failures, recording cancellation

### 🔍 Search & Filter
- **Live search** by task title and description (case-insensitive)
- **Filter tabs**: All | Active | Completed
- **Sort options**: By creation date or by due date

### 📅 Due Dates
- Optional due-date assignment via custom calendar modal
- Quick-set shortcuts: Today, Tomorrow, Next Week, None
- **Overdue detection** with red visual indicators
- Relative date formatting: "Today", "Tomorrow", "Yesterday", or "Jul 24, 2026"

### 🌓 Light / Dark Theme
- Complete theme support affecting all UI surfaces
- Persisted via AsyncStorage — user preference survives app restarts
- Smooth toggle via Sun/Moon icon in header

### 💫 Animations
- **Task cards**: Fade-in-left entrance, fade-out-right exit, spring-based layout shifts
- **FAB voice modal**: Pulsing microphone ring, animated waveform bars
- **Screen transitions**: Slide-from-right via React Navigation

### ♿ Accessibility
- Semantic `accessibilityLabel` on all interactive elements
- Proper `accessibilityRole` declarations (button, checkbox)
- `accessibilityState` on toggle checkboxes
- Touch targets sized for comfortable interaction

---

## 🛠️ Tech Stack

| Technology | Purpose | Why Selected |
|---|---|---|
| **Expo SDK 57** | Framework & build tooling | Industry-standard RN toolchain; zero native config |
| **React Native 0.86** | Cross-platform UI | Assessment requirement |
| **TypeScript** | Type safety | Eliminates runtime type errors; self-documenting code |
| **React Navigation 7** | Screen routing | De facto standard; typed params; native-feel transitions |
| **Zustand** | Global state management | Minimal boilerplate; no providers; excellent TS support |
| **AsyncStorage** | Local data persistence | Simple key-value storage; no native SQLite overhead |
| **twrnc** | Tailwind-style utilities | Readable atomic styles; no StyleSheet verbosity |
| **Lucide React Native** | Iconography | Consistent, modern, tree-shakeable icon library |
| **expo-av** | Audio recording | Native microphone access for speech capture |
| **React Native Reanimated** | Animations | 60fps native-thread animations; layout transitions |
| **Jest + RNTL** | Testing | Standard RN testing toolchain; component + unit coverage |

---

## 📁 Folder Structure

```
├── App.tsx                       # Root entry point — loads theme, boots React Navigation
├── src/
│   ├── components/               # Reusable UI components
│   │   ├── Button/index.tsx      # Configurable button (primary/secondary/danger)
│   │   ├── EmptyState/index.tsx  # Illustrated empty state for no tasks/no results
│   │   ├── FAB/index.tsx         # Voice input floating action button
│   │   ├── Header/index.tsx      # Screen header with theme toggle
│   │   ├── SearchBar/index.tsx   # Live search input
│   │   ├── TaskCard/index.tsx    # Task item with animations
│   │   └── ThemeToggle/index.tsx # Sun/Moon theme switcher
│   ├── hooks/
│   │   └── useDebounce.ts        # Custom debounce hook for search queries
│   ├── navigation/index.tsx      # React Navigation stack config
│   ├── screens/
│   │   ├── AddTaskScreen/index.tsx   # Task creation form
│   │   └── TaskListScreen/index.tsx  # Main task list view
│   ├── services/
│   │   ├── speech/speechService.ts   # Audio recording + Whisper API
│   │   └── storage/storageService.ts # AsyncStorage abstraction
│   ├── store/
│   │   ├── taskStore.ts          # Zustand task state + actions
│   │   └── themeStore.ts         # Zustand theme state + actions
│   ├── tests/
│   │   ├── setup.ts              # Jest mock configuration
│   │   ├── taskStore.test.ts     # Task store unit tests
│   │   ├── themeStore.test.ts    # Theme store unit tests
│   │   ├── TaskCard.test.tsx     # TaskCard component tests
│   │   ├── AddTaskScreen.test.tsx    # Form validation tests
│   │   └── Search.test.ts        # Search/filter/sort tests
│   ├── types/index.ts            # TypeScript interfaces
│   └── utils/
│       ├── dateFormatter.ts      # Due date formatting + overdue detection
│       └── taskParser.ts         # Speech-to-task NLP splitting
```

---

## 🚀 Installation

```bash
# Clone the repository
git clone <repository-url>
cd project

# Install dependencies
npm install

# (Optional) Configure OpenAI Whisper for real speech-to-text
# Create a .env file and add:
# EXPO_PUBLIC_OPENAI_API_KEY=sk-your-api-key-here
```

---

## ▶️ Running

```bash
# Start Expo dev server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web
```

---

## 🧪 Testing

```bash
# Run all unit tests
npm run test

# Run with coverage
npx jest --coverage

# Run a specific test file
npx jest src/tests/taskStore.test.ts
```

### Test Coverage

| Test Suite | Tests | What's Covered |
|---|---|---|
| `taskStore.test.ts` | 6 | addTask, deleteTask, toggleTask, updateTask, AsyncStorage persistence |
| `themeStore.test.ts` | 4 | Default state, toggle, persistence load, null fallback |
| `TaskCard.test.tsx` | 5 | Rendering, toggle callback, delete callback, completed state, due date badge |
| `AddTaskScreen.test.tsx` | 3 | Form rendering, empty title validation, successful submission |
| `Search.test.ts` | 5 | All tasks, title search, description search, active/completed filter, due date sort |

**Total: 23 tests, 5 suites — all passing ✅**

---

## 🏗️ Architecture

### Clean Separation of Concerns

```
UI Layer (Screens/Components)
    ↓ reads state via hooks
State Layer (Zustand Stores)
    ↓ delegates persistence
Service Layer (Storage/Speech Services)
    ↓ interacts with
Platform Layer (AsyncStorage / expo-av / OpenAI API)
```

- **No business logic in UI components** — screens read from stores and dispatch actions
- **Services are injectable** — storageService and speechService are standalone modules, easily mockable
- **Stores are modular** — taskStore and themeStore are independent; no circular dependencies
- **Components are reusable** — Button, TaskCard, EmptyState accept props and don't reference global state directly (except ThemeToggle which reads theme for icon rendering)

### State Management Pattern

Zustand was chosen over Redux or Context API because:
- **Zero boilerplate** — no action types, reducers, or providers
- **Direct store access** **useTaskStore(selector)** with fine-grained re-renders
- **Excellent TypeScript inference** — full type safety without manual typing
- **Built-in subscriptions** — `selectFilteredTasks` is a pure selector computed on read

---

## 🎨 Design Decisions

| Decision | Rationale |
|---|---|
| **Root App.tsx Entry Point** | Bypasses Expo Router folder scan validations in SDK 57, ensuring custom React Navigation stack containers compile cleanly without conflict. |
| **web.output = "single"** | Configures static single-page application bundling for web compilation, resolving Expo CLI validation checks that enforce Expo Router when web.output is set to "static". |
| **Custom calendar modal** | Avoids native date-picker inconsistencies across platforms; provides a consistent, themed experience. |
| **Voice simulator fallback** | Allows evaluators to test the full speech-to-task flow without configuring an API key. |
| **Task parser using regex heuristics** | Simple, deterministic, and runs locally with zero latency. Handles "and", "then", "also", "plus", commas, and semicolons. |
| **`React.memo` on TaskCard** | FlatList renders many items; memo prevents re-renders when sibling tasks change. |
| **Inline twrnc styles** | Co-locating styles with JSX improves readability and eliminates StyleSheet indirection for atomic utilities. |

---

## ⚖️ Trade-offs

| Trade-off | What We Chose | Alternative |
|---|---|---|
| Local NLP vs. LLM parsing | Regex-based task splitting | Could use GPT to semantically parse tasks, but adds latency and cost |
| Custom calendar vs. native picker | Custom modal calendar | `@react-native-community/datetimepicker` — more native feel but less themed control |
| AsyncStorage vs. SQLite | AsyncStorage for simplicity | SQLite via expo-sqlite for large datasets with indexing |
| twrnc vs. StyleSheet | twrnc atomic utilities | StyleSheet.create for zero-runtime overhead; twrnc chosen for readability |

---

## 🔮 Future Improvements

- **Categories/Tags** — Color-coded labels for task organization
- **Drag-to-reorder** — Manual task priority via `react-native-draggable-flatlist`
- **Push notifications** — Remind users of upcoming due dates
- **Cloud sync** — Firebase or Supabase backend for cross-device sync
- **Subtasks** — Nested task hierarchies with progress tracking
- **Offline-first architecture** — Queue mutations and sync when connectivity returns
- **E2E tests** — Detox or Maestro for full user-flow coverage
- **Swipe gestures** — Swipe-to-delete and swipe-to-complete
- **Widget support** — iOS/Android home screen widgets via expo-widgets

---

## 📸 Screenshots

> Screenshots directory: `screenshots/`

The following screens are implemented:

- **Empty Task Screen** — Beautiful illustrated empty state
- **Populated Task Screen** — Tasks with descriptions, due dates, completion states
- **Add Task Screen** — Form with validation, description, and date picker
- **Voice Input Active** — FAB modal with pulsing mic animation and waveform
- **Voice Simulator** — Fallback preset selection and custom text input
- **Search** — Live filtering with results
- **Dark Mode** — Full dark theme across all surfaces
- **Light Mode** — Clean light theme
- **Due Date Calendar** — Custom month-picker with quick shortcuts
- **Completed Tasks** — Visual differentiation with strikethrough and opacity

---

## 📝 License

MIT
