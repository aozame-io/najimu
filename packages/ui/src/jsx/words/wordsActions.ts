/** The words that more than one part says, or more than one package. They are part of `Words` (./words.ts). */
export type ActionWords = {
  /** Why nothing was copied, and what to do next. */
  copyDenied: string;
  copyUnsupported: string;
  copyFailed: string;
  /** CopyButton */
  copy: string;
  copied: string;
  /** The buttons that take a widget to another place in the order. */
  moveEarlier: string;
  moveLater: string;
  undo: string;
  redo: string;
  /** Why there is no location, and what to do next. */
  locationDenied: string;
  locationUnavailable: string;
  locationTimeout: string;
  locationUnsupported: string;
  /** LocationButton */
  locate: string;
  /** Said when it is found. */
  located: string;
  /** DateRangePicker: the name of the periods that are chosen with one press. */
  periods: string;
  save: string;
  /** Stat: said before the number it was, and before the number it is now. */
  statBefore: string;
  statNow: string;
  /** The button that ends a reply that is still coming in. */
  stop: string;
  /** ChatReplies */
  replies: (count: number) => string;
  uploading: (name: string) => string;
  cancelUpload: (name: string) => string;
};

export const enActions: ActionWords = {
  copyDenied: 'The browser did not allow copying. Try again, or copy it by hand.',
  copyUnsupported:
    'This browser cannot copy it here. Copy it by hand, or open the page over https in a newer browser.',
  copyFailed: 'It could not be copied. Try again.',
  copy: 'Copy',
  copied: 'Copied',
  moveEarlier: 'Move earlier',
  moveLater: 'Move later',
  undo: 'Undo',
  redo: 'Redo',
  locationDenied:
    'The location is not allowed. Allow it for this site in the settings of the browser and of the device, then try again.',
  locationUnavailable:
    'The location could not be found. Turn on Wi-Fi or the location of the device, then try again.',
  locationTimeout: 'Finding the location took too long. Try again.',
  locationUnsupported:
    'This browser cannot tell the location here. Open the page over https, in a newer browser.',
  locate: 'Use current location',
  located: 'Location found',
  periods: 'Periods',
  save: 'Save',
  statBefore: 'Before',
  statNow: 'Now',
  stop: 'Stop',
  replies: (count) => (count === 1 ? '1 reply' : `${String(count)} replies`),
  uploading: (name) => `Uploading ${name}`,
  cancelUpload: (name) => `Cancel the upload of ${name}`,
};

export const jaActions: ActionWords = {
  copyDenied:
    'ブラウザーがコピーを許可しませんでした。もう一度試すか、手で選んでコピーしてください。',
  copyUnsupported:
    'このブラウザーではここでコピーできません。手で選んでコピーするか、https のページを新しいブラウザーで開いてください。',
  copyFailed: 'コピーできませんでした。もう一度試してください。',
  copy: 'コピー',
  copied: 'コピーしました',
  moveEarlier: '前へ',
  moveLater: '後ろへ',
  undo: '元に戻す',
  redo: 'やり直す',
  locationDenied:
    '位置情報が許可されていません。ブラウザーと端末の設定でこのサイトの位置情報を許可してから、もう一度試してください。',
  locationUnavailable:
    '現在地が見つかりませんでした。Wi-Fi か端末の位置情報をオンにしてから、もう一度試してください。',
  locationTimeout: '現在地を調べるのに時間がかかりすぎました。もう一度試してください。',
  locationUnsupported:
    'このブラウザーではここで現在地を調べられません。https のページを、新しいブラウザーで開いてください。',
  locate: '現在地を使う',
  located: '現在地が見つかりました',
  periods: '期間',
  save: '保存',
  statBefore: '前',
  statNow: '今',
  stop: '止める',
  replies: (count) => `${String(count)} 件の返信`,
  uploading: (name) => `${name}をアップロード中`,
  cancelUpload: (name) => `${name}のアップロードをやめる`,
};

export const zhHansActions: ActionWords = {
  copyDenied: '浏览器不允许复制。请重试，或手动选中后复制。',
  copyUnsupported:
    '此浏览器无法在这里复制。请手动选中后复制，或用较新的浏览器通过 https 打开页面。',
  copyFailed: '无法复制。请重试。',
  copy: '复制',
  copied: '已复制',
  moveEarlier: '前移',
  moveLater: '后移',
  undo: '撤销',
  redo: '重做',
  locationDenied: '位置信息未获允许。请在浏览器和设备的设置中允许此网站使用位置信息，然后重试。',
  locationUnavailable: '未找到当前位置。请打开 Wi-Fi 或设备的定位功能，然后重试。',
  locationTimeout: '查找当前位置用时过长。请重试。',
  locationUnsupported: '此浏览器无法在这里获取位置。请用较新的浏览器通过 https 打开页面。',
  locate: '使用当前位置',
  located: '已找到当前位置',
  periods: '时间段',
  save: '保存',
  statBefore: '之前',
  statNow: '现在',
  stop: '停止',
  replies: (count) => `${String(count)} 条回复`,
  uploading: (name) => `正在上传 ${name}`,
  cancelUpload: (name) => `取消上传 ${name}`,
};
