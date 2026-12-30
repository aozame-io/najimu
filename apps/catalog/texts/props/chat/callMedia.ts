/** The descriptions of the props in callMedia of chat. */
export default {
  'Whether the microphone is muted.': {
    ja: 'マイクをミュートにしているか。',
    zh: '麦克风是否静音。',
  },
  'The camera in use, or the one that was chosen.': {
    ja: '使っているカメラか、選んだカメラ。',
    zh: '正在使用的摄像头，或选中的摄像头。',
  },
  'Mutes the microphone, or turns it on again.': {
    ja: 'マイクをミュートにしたり、戻したりします。',
    zh: '使麦克风静音，或取消静音。',
  },
  'Turns the camera off, or on again.': {
    ja: 'カメラをオフにしたり、戻したりします。',
    zh: '关闭摄像头，或重新打开。',
  },
  'Goes to another camera: an id of `useCallDevices`.': {
    ja: '別のカメラに切り替えます。`useCallDevices` の id を渡します。',
    zh: '切换到另一个摄像头：传入 `useCallDevices` 的 id。',
  },
  '`asking`: the browser asks the person, or the devices start.': {
    ja: '`asking` は、ブラウザーが利用者に許可を求めているか、機器が動き始めるところです。',
    zh: '`asking`：浏览器正在询问用户，或设备正在启动。',
  },
  'The sound of the microphone, to send. Muted, it goes on and is silent.': {
    ja: '相手に送るマイクの音。ミュート中もトラックは続き、無音になります。',
    zh: '要发送的麦克风声音。静音时轨道仍继续，只是没有声音。',
  },
  'The picture of the camera, to send. It goes away with the camera, and another comes when it is on again.':
    {
      ja: '相手に送るカメラの映像。カメラを切ると無くなり、また入れると別のトラックになります。',
      zh: '要发送的摄像头画面。关闭摄像头后消失，重新打开时会是另一个轨道。',
    },
  'Why there is no sound. Turning the microphone on again tries again.': {
    ja: '音が出せない理由。マイクを入れ直すと、もう一度試します。',
    zh: '没有声音的原因。重新打开麦克风会再次尝试。',
  },
  'Why there is no picture. Turning the camera on again tries again.': {
    ja: '映像が出せない理由。カメラを入れ直すと、もう一度試します。',
    zh: '没有画面的原因。重新打开摄像头会再次尝试。',
  },
  'Off, the camera is let go: its light goes out.': {
    ja: '切るとカメラを放し、カメラのランプも消えます。',
    zh: '关闭时会释放摄像头，指示灯也会熄灭。',
  },
  'The device in use, or the one that was chosen.': {
    ja: '使っている機器。まだ使っていなければ選んだ機器です。',
    zh: '正在使用的设备，或已选择的设备。',
  },
  'Turns on what is not muted or off. Call it from a press, so that the person knows why the browser asks.':
    {
      ja: 'ミュートや停止にしていない物を動かします。利用者が許可を求められる理由をわかるように、押したときの処理から呼びます。',
      zh: '打开未静音或未关闭的设备。请在按下时调用，让用户明白浏览器为何询问。',
    },
  'Lets both go.': { ja: 'マイクとカメラの両方を放します。', zh: '释放两者。' },
  'Goes to another device: an id of `useCallDevices`.': {
    ja: '別の機器に切り替えます。`useCallDevices` の id を渡します。',
    zh: '切换到另一个设备：传入 `useCallDevices` 的 id。',
  },
};
