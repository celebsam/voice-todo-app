import { Audio } from 'expo-av';

const OPENAI_WHISPER_URL = 'https://api.openai.com/v1/audio/transcriptions';

export const speechService = {
  recordingInstance: null as Audio.Recording | null,

  /**
   * Request microphone recording permission
   */
  async requestPermissions(): Promise<boolean> {
    try {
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
      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Prepare and start recording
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
   * If no API key is set, returns null to signal the UI to use the interactive simulator.
   */
  async stopRecordingAndTranscribe(): Promise<string | null> {
    if (!this.recordingInstance) {
      throw new Error('No recording in progress');
    }

    try {
      // Stop and unload recording
      await this.recordingInstance.stopAndUnloadAsync();
      const uri = this.recordingInstance.getURI();
      this.recordingInstance = null;

      if (!uri) {
        throw new Error('Recording URI is null');
      }

      // Check if OpenAI API Key is present in environment variables
      const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
      if (!apiKey) {
        // Return null to notify UI that we need to fallback to simulated text
        return null;
      }

      // Prepare multipart form data
      const formData = new FormData();
      
      // Determine file extension and type from URI
      const filename = uri.split('/').pop() || 'recording.m4a';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `audio/${match[1]}` : `audio/m4a`;

      formData.append('file', {
        uri,
        name: filename,
        type,
      } as any);
      formData.append('model', 'whisper-1');

      // Call OpenAI Whisper API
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
  }
};
