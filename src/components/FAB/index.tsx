import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { Mic, MicOff, X, Keyboard, Check, AlertCircle } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import tw from 'twrnc';
import { speechService } from '../../services/speech/speechService';
import { useThemeStore } from '../../store/themeStore';
import { parseTasksFromSpeech } from '../../utils/taskParser';

interface FABProps {
  onTasksCreated: (titles: string[]) => void;
}

export const FAB: React.FC<FABProps> = ({ onTasksCreated }) => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  // UI state
  const [modalVisible, setModalVisible] = useState(false);
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'transcribing' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [showSimulator, setShowSimulator] = useState(false);
  const [customSimText, setCustomSimText] = useState('');

  // Preset speech simulation lines
  const presets = [
    'Buy groceries and call mom and wash my car',
    'Prepare project slides and email the team plus review pull requests',
    'Buy milk, read a chapter of my book, then walk the dog',
    'Call the doctor at 10 AM and finish coding assessment',
  ];

  // Animated Shared Values for Recording Pulse
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.6);
  const waveAnim1 = useSharedValue(1);
  const waveAnim2 = useSharedValue(1);
  const waveAnim3 = useSharedValue(1);

  // Recording Timer
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (recordingState === 'recording') {
      // Start timer
      setSeconds(0);
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);

      // Start pulse animation
      pulseScale.value = withRepeat(
        withTiming(2, { duration: 1500, easing: Easing.out(Easing.ease) }),
        -1,
        false
      );
      pulseOpacity.value = withRepeat(
        withTiming(0, { duration: 1500, easing: Easing.out(Easing.ease) }),
        -1,
        false
      );

      // Waveform animation
      waveAnim1.value = withRepeat(
        withSequence(
          withTiming(2.5, { duration: 400 }),
          withTiming(1, { duration: 400 })
        ),
        -1,
        true
      );
      waveAnim2.value = withRepeat(
        withSequence(
          withTiming(3.5, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1,
        true
      );
      waveAnim3.value = withRepeat(
        withSequence(
          withTiming(2, { duration: 300 }),
          withTiming(1, { duration: 300 })
        ),
        -1,
        true
      );
    } else {
      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      pulseScale.value = 1;
      pulseOpacity.value = 0.6;
      waveAnim1.value = 1;
      waveAnim2.value = 1;
      waveAnim3.value = 1;
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [recordingState]);

  const animatedPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const animatedWave1 = useAnimatedStyle(() => ({ transform: [{ scaleY: waveAnim1.value }] }));
  const animatedWave2 = useAnimatedStyle(() => ({ transform: [{ scaleY: waveAnim2.value }] }));
  const animatedWave3 = useAnimatedStyle(() => ({ transform: [{ scaleY: waveAnim3.value }] }));

  /**
   * Triggers voice capture sequence
   */
  const handleFABPress = async () => {
    setErrorMessage('');
    const hasPermission = await speechService.requestPermissions();
    if (!hasPermission) {
      setRecordingState('error');
      setErrorMessage('Microphone permission denied. Enable microphone access in settings.');
      setModalVisible(true);
      return;
    }

    try {
      setRecordingState('recording');
      setModalVisible(true);
      await speechService.startRecording();
    } catch (e) {
      setRecordingState('error');
      setErrorMessage('Could not initialize recording hardware.');
    }
  };

  /**
   * Stop recording and parse transcription
   */
  const handleStopRecording = async () => {
    setRecordingState('transcribing');
    try {
      const transcription = await speechService.stopRecordingAndTranscribe();
      
      if (transcription === null) {
        // Null means EXPO_PUBLIC_OPENAI_API_KEY is not configured
        // Switch to beautiful custom simulation overlay
        setShowSimulator(true);
        return;
      }

      if (!transcription.trim()) {
        setRecordingState('error');
        setErrorMessage('No speech was detected. Please try again.');
        return;
      }

      // Automatically create tasks
      const titles = parseTasksFromSpeech(transcription);
      if (titles.length > 0) {
        onTasksCreated(titles);
        setModalVisible(false);
        setRecordingState('idle');
      } else {
        setRecordingState('error');
        setErrorMessage('Could not formulate tasks from speech.');
      }
    } catch (e) {
      setRecordingState('error');
      setErrorMessage('OpenAI Whisper transcription API failure or network issue.');
    }
  };

  /**
   * Handle cancel request
   */
  const handleCancel = async () => {
    await speechService.cancelRecording();
    setModalVisible(false);
    setShowSimulator(false);
    setRecordingState('idle');
  };

  /**
   * Formulate tasks from selected or typed simulator speech
   */
  const executeSimulation = (speechText: string) => {
    if (!speechText.trim()) {
      Alert.alert('Empty Speech', 'Please select a preset or write something.');
      return;
    }
    const titles = parseTasksFromSpeech(speechText);
    if (titles.length > 0) {
      onTasksCreated(titles);
      setModalVisible(false);
      setShowSimulator(false);
      setRecordingState('idle');
      setCustomSimText('');
    } else {
      Alert.alert('Simulation Error', 'Failed to parse tasks from input.');
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <View style={tw`absolute bottom-6 right-6 z-40`}>
        <TouchableOpacity
          onPress={handleFABPress}
          activeOpacity={0.8}
          style={[
            tw`w-14 h-14 rounded-full justify-center items-center shadow-lg`,
            isDark ? tw`bg-indigo-500` : tw`bg-indigo-600`,
          ]}
          accessibilityLabel="Create task using voice command"
          accessibilityRole="button"
        >
          <Mic size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Voice Assistant Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <View style={tw`flex-1 bg-black/60 justify-center items-center px-6`}>
          {/* Main Visual Card */}
          <View
            style={[
              tw`w-full max-w-sm rounded-3xl p-6 shadow-2xl items-center border`,
              isDark ? tw`bg-zinc-900 border-zinc-800` : tw`bg-white border-slate-100`,
            ]}
          >
            {/* Header / Cancel Button */}
            <View style={tw`flex-row justify-between items-center w-full mb-6`}>
              <Text
                style={[
                  tw`text-base font-bold`,
                  isDark ? tw`text-zinc-200` : tw`text-slate-800`,
                ]}
              >
                {showSimulator
                  ? 'Voice Command Simulator'
                  : recordingState === 'recording'
                  ? 'Voice Assistant Active'
                  : recordingState === 'transcribing'
                  ? 'Processing Speech...'
                  : 'Voice Recorder Error'}
              </Text>
              <TouchableOpacity
                onPress={handleCancel}
                style={[
                  tw`p-1 rounded-full`,
                  isDark ? tw`bg-zinc-800` : tw`bg-slate-100`,
                ]}
              >
                <X size={16} color={isDark ? '#A1A1AA' : '#64748B'} />
              </TouchableOpacity>
            </View>

            {/* Simulated Transcription Overlay */}
            {showSimulator ? (
              <View style={tw`w-full`}>
                <View
                  style={[
                    tw`flex-row items-center p-3.5 rounded-2xl mb-4 border bg-indigo-500/10 border-indigo-500/20`,
                  ]}
                >
                  <AlertCircle size={16} color="#6366F1" style={tw`mr-2`} />
                  <Text style={[tw`text-xs font-semibold flex-1 leading-4`, isDark ? tw`text-indigo-200` : tw`text-indigo-800`]}>
                    No API Key detected. Select a preset or type custom text to simulate speech transcription.
                  </Text>
                </View>

                {/* Preset List */}
                <Text style={[tw`text-xs font-bold uppercase mb-2`, isDark ? tw`text-zinc-500` : tw`text-slate-400`]}>
                  Choose a Preset Phrase
                </Text>
                {presets.map((preset, idx) => (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => executeSimulation(preset)}
                    style={[
                      tw`p-3.5 rounded-xl border mb-2`,
                      isDark
                        ? tw`bg-zinc-800/50 border-zinc-700/60 active:bg-zinc-800`
                        : tw`bg-slate-50 border-slate-200 active:bg-slate-100`,
                    ]}
                  >
                    <Text style={[tw`text-xs font-medium leading-4`, isDark ? tw`text-zinc-200` : tw`text-slate-700`]}>
                      "{preset}"
                    </Text>
                  </TouchableOpacity>
                ))}

                {/* Custom Input Simulation */}
                <Text style={[tw`text-xs font-bold uppercase mt-2 mb-2`, isDark ? tw`text-zinc-500` : tw`text-slate-400`]}>
                  Or Type Custom Speech
                </Text>
                <View style={tw`flex-row items-center mb-1`}>
                  <TextInput
                    value={customSimText}
                    onChangeText={setCustomSimText}
                    placeholder='Type "Buy milk and write code"...'
                    placeholderTextColor={isDark ? '#52525B' : '#94A3B8'}
                    style={[
                      tw`flex-1 p-3.5 border rounded-xl text-xs font-medium mr-2`,
                      isDark
                        ? tw`bg-zinc-800 border-zinc-700 text-white`
                        : tw`bg-slate-50 border-slate-200 text-slate-800`,
                    ]}
                  />
                  <TouchableOpacity
                    onPress={() => executeSimulation(customSimText)}
                    style={tw`bg-indigo-600 p-3.5 rounded-xl justify-center items-center`}
                  >
                    <Check size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <>
                {/* Visual Speech Interface (Waves & Recording state) */}
                {recordingState === 'recording' && (
                  <View style={tw`items-center my-6`}>
                    {/* Pulsing microphone background */}
                    <View style={tw`relative w-20 h-20 items-center justify-center`}>
                      <Animated.View
                        style={[
                          tw`absolute w-20 h-20 rounded-full bg-indigo-500/30`,
                          animatedPulseStyle,
                        ]}
                      />
                      <View style={tw`w-14 h-14 rounded-full bg-indigo-600 justify-center items-center z-10`}>
                        <Mic size={22} color="#FFFFFF" />
                      </View>
                    </View>

                    {/* Timer indicator */}
                    <Text style={[tw`text-xl font-bold mt-4 tracking-wider`, isDark ? tw`text-white` : tw`text-slate-800`]}>
                      {formatTimer(seconds)}
                    </Text>

                    {/* Fake waveform levels */}
                    <View style={tw`flex-row items-center h-8 gap-1.5 mt-4`}>
                      <Animated.View style={[tw`w-1 h-3 bg-indigo-500 rounded-full`, animatedWave1]} />
                      <Animated.View style={[tw`w-1 h-3 bg-indigo-500 rounded-full`, animatedWave2]} />
                      <Animated.View style={[tw`w-1 h-3 bg-indigo-500 rounded-full`, animatedWave3]} />
                      <Animated.View style={[tw`w-1 h-3 bg-indigo-500 rounded-full`, animatedWave2]} />
                      <Animated.View style={[tw`w-1 h-3 bg-indigo-500 rounded-full`, animatedWave1]} />
                    </View>

                    {/* Action button to finish speaking */}
                    <TouchableOpacity
                      onPress={handleStopRecording}
                      style={tw`mt-8 bg-indigo-600 py-3 px-8 rounded-full shadow-md`}
                    >
                      <Text style={tw`text-white font-bold text-sm`}>Tap to finish speaking</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Loading / Processing Screen */}
                {recordingState === 'transcribing' && (
                  <View style={tw`items-center my-10`}>
                    <ActivityIndicator size="large" color="#6366F1" style={tw`mb-4`} />
                    <Text style={[tw`text-sm font-semibold text-center`, isDark ? tw`text-zinc-300` : tw`text-slate-600`]}>
                      Sending audio file to OpenAI Whisper...
                    </Text>
                    <Text style={[tw`text-xs text-center mt-2 px-6`, isDark ? tw`text-zinc-500` : tw`text-slate-400`]}>
                      Analyzing spoken phrasing to intelligently split compound items.
                    </Text>
                  </View>
                )}

                {/* Error screen */}
                {recordingState === 'error' && (
                  <View style={tw`items-center w-full my-6`}>
                    <View style={tw`p-3 bg-rose-500/10 rounded-full mb-3`}>
                      <MicOff size={32} color="#EF4444" />
                    </View>
                    <Text style={[tw`text-sm font-bold text-center text-rose-500 mb-2`]}>
                      Speech Capture Failure
                    </Text>
                    <Text style={[tw`text-xs text-center font-medium leading-4 px-4 mb-8`, isDark ? tw`text-zinc-400` : tw`text-slate-500`]}>
                      {errorMessage}
                    </Text>
                    
                    <View style={tw`flex-row gap-3 w-full`}>
                      <TouchableOpacity
                        onPress={handleCancel}
                        style={[
                          tw`flex-1 py-3 px-4 rounded-xl items-center border`,
                          isDark ? tw`bg-zinc-800 border-zinc-700` : tw`bg-slate-50 border-slate-200`,
                        ]}
                      >
                        <Text style={[tw`text-xs font-bold`, isDark ? tw`text-zinc-300` : tw`text-slate-600`]}>
                          Cancel
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          // Allow forcing open simulation directly on speech API error
                          setShowSimulator(true);
                          setRecordingState('idle');
                        }}
                        style={tw`flex-1 py-3 px-4 bg-indigo-600 rounded-xl items-center`}
                      >
                        <Text style={tw`text-xs font-bold text-white`}>
                          Use Simulator
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};
