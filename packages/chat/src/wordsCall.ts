/** The words of calls with a picture. They are part of `Words` (./words.ts). */
export type CallWords = {
  /** VideoCall: where the call is. */
  callCalling: string;
  callConnecting: string;
  callReconnecting: string;
  callEnded: string;
  callAlone: string;
  /** CallControls. Each says the same whether it is on or off. */
  callMute: string;
  callCameraOff: string;
  callShareScreen: string;
  callRaiseHand: string;
  callDevices: string;
  callLeave: string;
  /** CallTile: the person at the screen, and what is said of each. */
  callYou: (name: string) => string;
  callScreenOf: (name: string) => string;
  callMuted: string;
  callHandRaised: string;
  callWeak: string;
  callLost: string;
  callPin: (name: string) => string;
  /** CallGrid */
  callPrevious: string;
  callNext: string;
  callPage: (page: number, pages: number) => string;
  callPeople: string;
  /** CallSound: the browser holds the sound back until something is pressed. */
  callSoundHeld: string;
  callSoundOn: string;
  /** CallDevices. A device without a name gets a number: `Camera 2`. */
  callMicrophone: string;
  callCamera: string;
  callSpeaker: string;
  /** CallLobby */
  callLevel: string;
  callJoin: string;
  /** IncomingCall */
  callFrom: (name: string) => string;
  callAnswer: string;
  callAnswerWithoutCamera: string;
  callDecline: string;
  /** Why the microphone gives nothing, and what to do next. Those of the camera are with `PhotoCamera`. */
  callMicDenied: string;
  callMicMissing: string;
  callMicBusy: string;
  callMicUnsupported: string;
  callMicFailed: string;
};

export const enCall: CallWords = {
  callCalling: 'Calling…',
  callConnecting: 'Connecting…',
  callReconnecting: 'The connection was lost. Connecting again…',
  callEnded: 'The call is over',
  callAlone: 'Nobody else is here yet',
  callMute: 'Mute',
  callCameraOff: 'Camera off',
  callShareScreen: 'Share the screen',
  callRaiseHand: 'Raise hand',
  callDevices: 'Microphone and camera',
  callLeave: 'Leave the call',
  callYou: (name) => `${name} (you)`,
  callScreenOf: (name) => `Screen of ${name}`,
  callMuted: 'Muted',
  callHandRaised: 'Hand raised',
  callWeak: 'Weak connection',
  callLost: 'Connection lost',
  callPin: (name) => `Show large: ${name}`,
  callPrevious: 'Previous people',
  callNext: 'More people',
  callPage: (page, pages) => `${String(page)} of ${String(pages)}`,
  callPeople: 'People in the call',
  callSoundHeld: 'The browser is holding the sound back.',
  callSoundOn: 'Turn on the sound',
  callMicrophone: 'Microphone',
  callCamera: 'Camera',
  callSpeaker: 'Speaker',
  callLevel: 'Level of the microphone',
  callJoin: 'Join',
  callFrom: (name) => `${name} is calling`,
  callAnswer: 'Answer',
  callAnswerWithoutCamera: 'Answer without the camera',
  callDecline: 'Decline',
  callMicDenied:
    'The microphone is not allowed. Allow it for this site in the settings of the browser, then turn it on again.',
  callMicMissing: 'No microphone was found. Connect one, then turn it on again.',
  callMicBusy:
    'The microphone stopped, or another app is using it. Close the other app, then turn it on again.',
  callMicUnsupported:
    'This browser cannot use the microphone here. Open the page over https, in a newer browser.',
  callMicFailed: 'The microphone did not start. Turn it on again.',
};

export const jaCall: CallWords = {
  callCalling: '呼び出しています…',
  callConnecting: '接続しています…',
  callReconnecting: '接続が切れました。つなぎ直しています…',
  callEnded: '通話が終わりました',
  callAlone: 'まだほかの人はいません',
  callMute: 'ミュート',
  callCameraOff: 'カメラをオフ',
  callShareScreen: '画面を共有',
  callRaiseHand: '手を挙げる',
  callDevices: 'マイクとカメラ',
  callLeave: '通話から抜ける',
  callYou: (name) => `${name}(自分)`,
  callScreenOf: (name) => `${name}の画面`,
  callMuted: 'ミュート中',
  callHandRaised: '手を挙げています',
  callWeak: '接続が不安定',
  callLost: '接続が切れています',
  callPin: (name) => `大きく表示: ${name}`,
  callPrevious: '前の人たち',
  callNext: '次の人たち',
  callPage: (page, pages) => `${String(page)} / ${String(pages)}`,
  callPeople: '通話の参加者',
  callSoundHeld: 'ブラウザーが音を止めています。',
  callSoundOn: '音を出す',
  callMicrophone: 'マイク',
  callCamera: 'カメラ',
  callSpeaker: 'スピーカー',
  callLevel: 'マイクの音量',
  callJoin: '参加する',
  callFrom: (name) => `${name}から着信`,
  callAnswer: '出る',
  callAnswerWithoutCamera: 'カメラなしで出る',
  callDecline: '断る',
  callMicDenied:
    'マイクが許可されていません。ブラウザーの設定でこのサイトのマイクを許可してから、もう一度オンにしてください。',
  callMicMissing: 'マイクが見つかりません。マイクをつないでから、もう一度オンにしてください。',
  callMicBusy:
    'マイクが止まったか、ほかのアプリが使っています。そのアプリを閉じてから、もう一度オンにしてください。',
  callMicUnsupported:
    'このブラウザーではここでマイクを使えません。https のページを、新しいブラウザーで開いてください。',
  callMicFailed: 'マイクを始められませんでした。もう一度オンにしてください。',
};

export const zhHansCall: CallWords = {
  callCalling: '正在呼叫…',
  callConnecting: '正在连接…',
  callReconnecting: '连接已断开，正在重新连接…',
  callEnded: '通话已结束',
  callAlone: '还没有其他人',
  callMute: '静音',
  callCameraOff: '关闭摄像头',
  callShareScreen: '共享屏幕',
  callRaiseHand: '举手',
  callDevices: '麦克风和摄像头',
  callLeave: '离开通话',
  callYou: (name) => `${name}（你）`,
  callScreenOf: (name) => `${name}的屏幕`,
  callMuted: '已静音',
  callHandRaised: '已举手',
  callWeak: '连接不稳定',
  callLost: '连接已断开',
  callPin: (name) => `放大显示：${name}`,
  callPrevious: '前面的人',
  callNext: '后面的人',
  callPage: (page, pages) => `${String(page)} / ${String(pages)}`,
  callPeople: '通话中的人',
  callSoundHeld: '浏览器阻止了声音。',
  callSoundOn: '打开声音',
  callMicrophone: '麦克风',
  callCamera: '摄像头',
  callSpeaker: '扬声器',
  callLevel: '麦克风音量',
  callJoin: '加入',
  callFrom: (name) => `${name}来电`,
  callAnswer: '接听',
  callAnswerWithoutCamera: '不开摄像头接听',
  callDecline: '拒绝',
  callMicDenied: '麦克风未获允许。请在浏览器设置中允许此网站使用麦克风，然后重新打开。',
  callMicMissing: '未找到麦克风。请连接麦克风后重新打开。',
  callMicBusy: '麦克风已停止，或正被其他应用使用。请关闭该应用，然后重新打开。',
  callMicUnsupported: '此浏览器无法在这里使用麦克风。请用较新的浏览器通过 https 打开页面。',
  callMicFailed: '无法启动麦克风。请重新打开。',
};
