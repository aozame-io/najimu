/** The words of the parts that ask the browser for something. They are part of `Words` (./words.ts). */
export type DeviceWords = {
  /** DeviceFrame: what turns it, how it is used, and how far it is turned. */
  turnDevice: (name?: string) => string;
  turnDeviceHow: string;
  deviceAngle: (tipped: number, turned: number) => string;
};

export const enDevice: DeviceWords = {
  turnDevice: (name = 'the device') => `Turn ${name}`,
  turnDeviceHow: 'Drag or use the arrow keys to turn, double-click or Home for the front',
  deviceAngle: (tipped, turned) => `Turned ${String(turned)}°, tipped ${String(tipped)}°`,
};

export const jaDevice: DeviceWords = {
  turnDevice: (name = '端末') => `${name}の向きを変える`,
  turnDeviceHow: 'ドラッグか矢印キーで向きを変える。ダブルクリックか Home で正面に戻す',
  deviceAngle: (tipped, turned) => `左右に ${String(turned)}°、上下に ${String(tipped)}°`,
};

export const zhHansDevice: DeviceWords = {
  turnDevice: (name = '设备') => `转动${name}`,
  turnDeviceHow: '拖动或用方向键转动，双击或按 Home 键回到正面',
  deviceAngle: (tipped, turned) => `左右 ${String(turned)}°，上下 ${String(tipped)}°`,
};
