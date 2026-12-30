/** Tunes and covers made here from numbers, so that the app carries no sound and no picture of anybody. */
const RATE = 8000;
const STEP = 0.4;
const NOTES = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

/** `notes` are places in the scale; -1 is silence. */
export type Tune = { notes: readonly number[]; colors: readonly [string, string, string] };

export const secondsOf = ({ notes }: Tune): number => notes.length * STEP;

function samplesOf({ notes }: Tune): Int16Array<ArrayBuffer> {
  const each = RATE * STEP;
  return Int16Array.from({ length: notes.length * each }, (_, i) => {
    const hz = NOTES[notes[Math.floor(i / each)] ?? -1];
    if (hz === undefined) return 0;
    const t = (i % each) / RATE;
    // Comes in softly and fades out, with a quiet note an octave below
    const loud = Math.min(1, t * 40) * Math.exp(-3 * t);
    const wave = Math.sin(2 * Math.PI * hz * t) + 0.4 * Math.sin(Math.PI * hz * t);
    return Math.round(wave * loud * 9000);
  });
}

/** The 44 bytes at the start of a WAV file: one channel, 16 bits. */
function headerFor(bytes: number): DataView<ArrayBuffer> {
  const header = new DataView(new ArrayBuffer(44));
  const text = (at: number, value: string): void =>
    new TextEncoder().encode(value).forEach((byte, i) => header.setUint8(at + i, byte));
  text(0, 'RIFF');
  header.setUint32(4, 36 + bytes, true);
  text(8, 'WAVEfmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, RATE, true);
  header.setUint32(28, RATE * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  text(36, 'data');
  header.setUint32(40, bytes, true);
  return header;
}

export function soundOf(tune: Tune): string {
  const samples = samplesOf(tune);
  return URL.createObjectURL(
    new Blob([headerFor(samples.byteLength), samples], { type: 'audio/wav' }),
  );
}

/** A moon over waves, in three colors. */
export function coverOf({ colors: [sky, moon, sea] }: Tune): string {
  const wave = (y: number, opacity: number): string =>
    `<path d="M0 ${String(y)}q25-14 50 0t50 0 50 0 50 0v90H0z" fill="${sea}" opacity="${String(opacity)}"/>`;
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${sky}"/><circle cx="130" cy="72" r="34" fill="${moon}"/>${wave(130, 0.6)}${wave(155, 1)}</svg>`,
  )}`;
}
