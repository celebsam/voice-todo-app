# Voice Todo — AI-Powered Task Manager

A React Native task management app built with Expo that lets you create tasks by speaking. Tap the microphone button, say your tasks out loud, and the app transcribes them using OpenAI Whisper and adds them to your list instantly. You can also create and edit tasks manually with a full form that includes a built-in calendar date picker.

---

## Screenshots

### Empty State & Task List (Light Mode)

| Empty State | Single Task with Due Date |
|:-----------:|:-------------------------:|
| ![Empty state — no tasks yet](./screenshots/Screenshot_2026-08-05-00-30-47-884_host.exp.exponent.jpg) | ![Task list with one active task](./screenshots/Screenshot_2026-08-05-00-26-37-417_host.exp.exponent.jpg) |

### Task List with Mixed States

| Active & Completed Tasks | After Voice Input — Multiple Tasks Added |
|:------------------------:|:----------------------------------------:|
| ![Task list showing active and completed tasks](./screenshots/Screenshot_2026-08-05-00-31-55-919_host.exp.exponent.jpg) | ![Task list after voice input with 4 active tasks](./screenshots/Screenshot_2026-08-05-00-33-14-913_host.exp.exponent.jpg) |

### Voice Recording & Search

| Voice Assistant Active | Live Search Filter |
|:----------------------:|:------------------:|
| ![Voice assistant recording modal](./screenshots/Screenshot_2026-08-05-00-32-52-877_host.exp.exponent.jpg) | ![Search filtering tasks by keyword](./screenshots/Screenshot_2026-08-05-00-33-59-927_host.exp.exponent.jpg) |

### Add Task Form & Dark Mode

| New Task Form | Dark Mode |
|:-------------:|:---------:|
| ![Add task screen with title, description and due date fields](./screenshots/Screenshot_2026-08-05-00-32-14-607_host.exp.exponent.jpg) | ![Dark mode task list](./screenshots/Screenshot_2026-08-05-00-33-27-852_host.exp.exponent.jpg) |

---

## Features

### Voice Input
- Tap the floating microphone button (FAB) on the main screen to open the Voice Assistant modal
- Speak one or more tasks naturally — the recording timer counts up in real time with an animated audio waveform
- On stop, the audio is sent to OpenAI Whisper for transcription and the resulting tasks are added to your list automatically
- Gracefully falls back to a manual simulator if no API key is configured

### Task Management
- **Create** tasks manually via the "New Task" form with a title, optional description, and an optional due date
- **Edit** any existing task — the form pre-populates with the current values and saves changes in place
- **Complete** tasks by tapping the circle checkbox on a task card — completed tasks are visually dimmed and struck through
- **Delete** tasks with the red trash icon on any task card

### Due Dates & Calendar
- A built-in calendar picker lets you select any future date as a due date
- Quick shortcut buttons for Today, Tomorrow, and Next Week
- Due dates are displayed on task cards with a calendar badge

### Search & Filtering
- Live search bar filters tasks by title or description as you type
- Filter tabs — All, Active, Completed — narrow the list to exactly what you need
- Context-aware empty states guide you depending on which filter is active or what you searched for

### Sorting
- Sort tasks by creation date (newest first) using the clock icon
- Sort by due date (earliest first) using the calendar icon — tasks without a due date fall to the bottom

### Dark Mode
- A moon/sun toggle in the top-right corner switches between light and dark themes
- The selected theme is persisted to local storage and restored on next launch

### Persistent Storage
- All tasks and the current theme preference are saved to device storage using `AsyncStorage`
- Data survives app restarts with no server or account required

---

## Tech Stack

| Layer | Library / Tool |
|---|---|
| Framework | [Expo](https://expo.dev) ~54.0.35 (New Architecture enabled) |
| Language | TypeScript ~5.9 |
| Navigation | React Navigation v7 — Native Stack |
| State Management | [Zustand](https://github.com/pmndrs/zustand) v5 |
| Styling | [twrnc](https://github.com/jaredh159/twrnc) (Tailwind CSS for React Native) |
| Audio Recording | expo-av |
| Speech-to-Text | OpenAI Whisper API (`whisper-1`) |
| Local Storage | @react-native-async-storage/async-storage |
| Icons | lucide-react-native, @expo/vector-icons |
| Animations | react-native-reanimated ~4.1 |
| Gestures | react-native-gesture-handler ~2.28 |
| React | React 19.1, React Native 0.81.5 |
| Testing | Jest + @testing-library/react-native |

---

## Project Structure

```
voice-todo-app/
├── app/                    # Expo Router entry point & root layout
│   └── _layout.tsx         # Root layout — mounts Navigation, SplashScreen, SafeAreaProvider
├── src/
│   ├── screens/
│   │   ├── TaskListScreen/ # Main screen — task list, search, filter, sort, voice FAB
│   │   └── AddTaskScreen/  # Create / Edit task form with calendar date picker
│   ├── store/
│   │   ├── taskStore.ts    # Zustand store — tasks CRUD, search, filter, sort
│   │   └── themeStore.ts   # Zustand store — light/dark theme with persistence
│   ├── services/
│   │   ├── speech/
│   │   │   └── speechService.ts   # Audio recording + OpenAI Whisper transcription
│   │   └── storage/
│   │       └── storageService.ts  # AsyncStorage wrapper for tasks and theme
│   ├── components/         # Shared UI components (TaskCard, FAB, Header, SearchBar, etc.)
│   ├── navigation/         # React Navigation stack setup
│   ├── types/              # TypeScript interfaces (Task, ThemeMode, RootStackParamList)
│   └── utils/              # Helper utilities (date formatting, etc.)
├── components/             # Expo template themed components
├── constants/
│   └── theme.ts            # Color palette and platform-aware font families
├── assets/                 # App icons, splash screen, images
└── app.json                # Expo app configuration
```

---

## Prerequisites

- [Node.js](https://nodejs.org) 18 or later
- [npm](https://npmjs.com) 9 or later (comes with Node)
- [Expo Go](https://expo.dev/go) installed on your Android or iOS device, **or** an Android emulator / iOS simulator set up locally
- An [OpenAI API key](https://platform.openai.com/api-keys) if you want voice transcription (optional — the app works without one)

---

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd voice-todo-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables (optional — for voice transcription)

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-openai-api-key-here
```

> Without this key, the voice button still works but falls back to a manual input simulator instead of real speech recognition.

### 4. Start the development server

```bash
npx expo start
```

This opens the Expo dev tools in your terminal. From there:

- Press `a` to open on an Android emulator
- Press `i` to open on an iOS simulator
- Scan the QR code with the **Expo Go** app on a physical device

### 5. Platform-specific scripts

```bash
# Android only
npm run android

# iOS only
npm run ios

# Web
npm run web
```

---

## Running Tests

```bash
npm test
```

To run tests once without watch mode:

```bash
npx jest --passWithNoTests
```

---

## Linting

```bash
npm run lint
```

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `EXPO_PUBLIC_OPENAI_API_KEY` | No | OpenAI API key used for Whisper audio transcription. If omitted, voice input falls back to a manual simulator. |

All `EXPO_PUBLIC_` prefixed variables are inlined at build time and safe to use in client-side code. Never commit a real API key to source control — add `.env` to your `.gitignore`.

---

## How Voice Input Works

1. User taps the purple microphone FAB at the bottom-right of the task list
2. The app requests microphone permission (first use only)
3. The Voice Assistant modal opens and begins recording immediately, showing a live timer and animated waveform
4. User speaks their task(s) — e.g. *"Wash my car, buy groceries, call mom"*
5. User taps "Tap to finish speaking" to stop the recording
6. The audio file is sent to OpenAI's Whisper API (`whisper-1` model)
7. The transcribed text is parsed and each task is added to the list

---

## Building for Production

Expo uses EAS Build for creating production binaries. Install the EAS CLI and follow the official guide:

```bash
npm install -g eas-cli
eas build --platform android
eas build --platform ios
```

Refer to the [Expo EAS Build documentation](https://docs.expo.dev/build/introduction/) for full setup including credentials and app signing.

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: describe your change"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a pull request

Please keep PRs focused and include screenshots for any UI changes.

---

## License

This project is private. All rights reserved.
