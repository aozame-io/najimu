/** The words of talking by voice. They are part of `Words` (./words.ts). */
export type VoiceWords = {
  /** VoiceCall: the states, the buttons, and what is said for `listening` while the microphone is muted. */
  voiceStart: string;
  voiceEnd: string;
  voiceConnecting: string;
  voiceListening: string;
  voiceThinking: string;
  voiceSpeaking: string;
  voiceMuted: string;
  muteMic: string;
};

export const enVoice: VoiceWords = {
  voiceStart: 'Start talking',
  voiceEnd: 'End',
  voiceConnecting: 'Connecting',
  voiceListening: 'Listening',
  voiceThinking: 'Thinking',
  voiceSpeaking: 'Speaking',
  voiceMuted: 'Muted',
  muteMic: 'Mute',
};

export const jaVoice: VoiceWords = {
  voiceStart: '話し始める',
  voiceEnd: '終了',
  voiceConnecting: '接続しています',
  voiceListening: '聞いています',
  voiceThinking: '考えています',
  voiceSpeaking: '話しています',
  voiceMuted: 'ミュート中',
  muteMic: 'ミュート',
};

export const zhHansVoice: VoiceWords = {
  voiceStart: '开始对话',
  voiceEnd: '结束',
  voiceConnecting: '正在连接',
  voiceListening: '正在聆听',
  voiceThinking: '正在思考',
  voiceSpeaking: '正在说话',
  voiceMuted: '已静音',
  muteMic: '静音',
};
