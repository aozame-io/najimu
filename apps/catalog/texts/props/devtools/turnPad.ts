/** The descriptions of the props in turnPad of devtools. */
export default {
  'How the device is turned now: a name such as `left`, or degrees up to 75.': {
    ja: '今の端末の向き。`left` などの名前か、75 までの角度。',
    zh: '设备当前的朝向：`left` 等名称，或最大 75 的角度。',
  },
  'Called with the new `angle`, while it is dragged and for each key.': {
    ja: 'ドラッグしている間と、キーを押すたびに、新しい `angle` を渡して呼ばれます。',
    zh: '拖动期间以及每次按键时调用，传入新的 `angle`。',
  },
  'The name of the device that it turns, for screen readers.': {
    ja: '向きを変える端末の名前。読み上げソフトが読みます。',
    zh: '所转动设备的名称，供屏幕阅读器使用。',
  },
  'For another place than all of the element around it, or for `touch-action: none` where the page does not scroll: a swipe up or down then turns the device too.':
    {
      ja: '外側の要素全体とは違う位置に置くときに使います。ページがスクロールしない場所では `touch-action: none` にすると、縦になぞっても向きが変わります。',
      zh: '用于放在与外层整个元素不同的位置。在不滚动的页面上设为 `touch-action: none` 后，纵向滑动也会转动设备。',
    },
};
