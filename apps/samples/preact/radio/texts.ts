import type { Texts } from '../../shared/language';
import type { Tune } from './tunes';

export type TrackId = 'lamps' | 'rain' | 'roof' | 'last';
export type MoodId = 'calm' | 'awake';

export const TUNES: Readonly<Record<TrackId, Tune & { mood: MoodId }>> = {
  lamps: {
    mood: 'calm',
    notes: [
      0, 2, 4, 2, 1, 3, 5, 3, 0, 2, 4, 6, 5, 3, 1, 0, 0, 2, 4, 2, 1, 3, 5, 3, 4, 2, 1, 0, 0, -1,
    ],
    colors: ['#24104a', '#ff8ad4', '#6b3fd4'],
  },
  rain: {
    mood: 'calm',
    notes: [5, -1, 3, -1, 4, -1, 2, -1, 3, -1, 1, -1, 2, -1, 0, -1, 5, 4, 3, 2, 1, 0, 0, -1],
    colors: ['#0b2447', '#9be8ff', '#19698f'],
  },
  roof: {
    mood: 'awake',
    notes: [0, 4, 0, 5, 0, 6, 5, 4, 1, 4, 1, 5, 1, 6, 5, 4, 2, 4, 2, 5, 2, 6, 5, 4, 0, 0, 4, 6],
    colors: ['#3a0b3d', '#ffd166', '#d6336c'],
  },
  last: {
    mood: 'awake',
    notes: [6, 5, 4, 5, 6, 6, 4, -1, 5, 4, 3, 4, 5, 5, 3, -1, 4, 3, 2, 3, 4, 2, 0, -1],
    colors: ['#101b3b', '#b8f2a0', '#2f7d6b'],
  },
};
export const TRACK_IDS = ['lamps', 'rain', 'roof', 'last'] as const satisfies readonly TrackId[];

type RadioText = {
  title: string;
  heading: string;
  intro: string;
  host: string;
  moods: string;
  moodNames: Record<MoodId, { title: string; text: string }>;
  tonight: string;
  tracks: Record<TrackId, string>;
  like: (title: string) => string;
  liked: string;
  sleep: string;
  sleepHint: string;
  player: string;
  made: string;
};

export const RADIO_TEXTS: Texts<RadioText> = {
  en: {
    title: 'Night radio',
    heading: 'Good evening',
    intro: 'Quiet tunes for late hours.',
    host: 'The Paper Moons',
    moods: 'Moods',
    moodNames: {
      calm: { title: 'Winding down', text: 'Slow and soft' },
      awake: { title: 'Still awake', text: 'A little faster' },
    },
    tonight: 'Tonight',
    tracks: {
      lamps: 'Street Lamps',
      rain: 'Rain on the Window',
      roof: 'Rooftop Walk',
      last: 'Last Train Home',
    },
    like: (title) => `Like ${title}`,
    liked: 'Liked',
    sleep: 'Sleep timer',
    sleepHint: 'The music stops when the time is up.',
    player: 'Now playing',
    made: 'This is a sample. The band is made up, and the tunes are computed in your browser.',
  },
  ja: {
    title: '夜のラジオ',
    heading: 'こんばんは',
    intro: '夜ふけに合う、静かな曲をどうぞ。',
    host: '紙の月バンド',
    moods: '気分',
    moodNames: {
      calm: { title: 'のんびりしたい', text: 'ゆっくり、やさしく' },
      awake: { title: 'まだ眠くない', text: '少し速め' },
    },
    tonight: '今夜の曲',
    tracks: {
      lamps: '街灯',
      rain: '窓の雨',
      roof: '屋上の散歩',
      last: '終電で帰る',
    },
    like: (title) => `${title}をお気に入りに入れる`,
    liked: 'お気に入り',
    sleep: 'おやすみタイマー',
    sleepHint: '時間になると、曲が止まります。',
    player: '再生中',
    made: 'これはサンプルです。架空のバンドで、曲はブラウザーの中で計算して作っています。',
  },
  zh: {
    title: '夜间电台',
    heading: '晚上好',
    intro: '适合深夜的安静曲子。',
    host: '纸月亮乐队',
    moods: '心情',
    moodNames: {
      calm: { title: '想放松', text: '缓慢而柔和' },
      awake: { title: '还不困', text: '稍快一些' },
    },
    tonight: '今晚的曲子',
    tracks: {
      lamps: '路灯',
      rain: '窗上的雨',
      roof: '屋顶散步',
      last: '末班车回家',
    },
    like: (title) => `收藏${title}`,
    liked: '收藏',
    sleep: '睡眠定时器',
    sleepHint: '时间一到，音乐就会停止。',
    player: '正在播放',
    made: '这是示例。乐队是虚构的，曲子由浏览器计算生成。',
  },
};
