// expo-av is loaded lazily to avoid crashing on Expo Go builds that
// don't include the ExponentAV native module (e.g. Play Store SDK 56 build).
// The import is deferred until the first recording action is invoked.

const OPENAI_WHISPER_URL = 'https://api.openai.com/v1/audio/transcriptions';

// Lazily-resolved Audio instance
let _Audio: typeof import('expo-av').Audio | null = null;

async function getAudio(): Promise<typeof import('expo-av').Audio> {
  if (!_Audio) {
    try {
      const av = await import('expo-av');
      _Audio = av.Audio;
    } catch (e) {
      throw new Error(
        'Audio recording is not available on this device or Expo Go build. ' +
        'Please use a development build or the latest Expo Go.'
      );
    }
  }
  return _Audio;
}

export const speechService = {
  recordingInstance: null as any | null,

  /**
   * Request microphone recording permission
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const Audio = await getAudio();
      const { status } = await Audio.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Failed to request audio permissions:', error);
      return false;
    }
  },

  /**
   * Start recording audio
   */
  async startRecording(): Promise<void> {
    try {
      const Audio = await getAudio();

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      this.recordingInstance = recording;
    } catch (error) {
      console.error('Failed to start audio recording:', error);
      throw new Error('Recording failed to start');
    }
  },

  /**
   * Stop recording, extract local URI, and transcribe using Whisper API.
   * Returns null if no API key is set — signals the UI to use the interactive simulator.
   */
  async stopRecordingAndTranscribe(): Promise<string | null> {
    if (!this.recordingInstance) {
      throw new Error('No recording in progress');
    }

    try {
      await this.recordingInstance.stopAndUnloadAsync();
      const uri = this.recordingInstance.getURI();
      this.recordingInstance = null;

      if (!uri) {
        throw new Error('Recording URI is null');
      }

      const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
      if (!apiKey) {
        return null;
      }

      const formData = new FormData();
      const filename = uri.split('/').pop() || 'recording.m4a';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `audio/${match[1]}` : `audio/m4a`;

      formData.append('file', { uri, name: filename, type } as any);
      formData.append('model', 'whisper-1');

      const response = await fetch(OPENAI_WHISPER_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('OpenAI Whisper API error details:', errorData);
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      return data.text || '';
    } catch (error) {
      console.error('Failed to stop recording or transcribe:', error);
      this.recordingInstance = null;
      throw error;
    }
  },

  /**
   * Cancel ongoing recording without transcribing
   */
  async cancelRecording(): Promise<void> {
    try {
      if (this.recordingInstance) {
        await this.recordingInstance.stopAndUnloadAsync();
        this.recordingInstance = null;
      }
    } catch (error) {
      console.error('Failed to cancel recording:', error);
      this.recordingInstance = null;
    }
  },
};
