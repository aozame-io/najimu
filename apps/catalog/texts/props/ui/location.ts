/** The descriptions of the props in location of ui. */
export default {
  'Asks for the best the device can do, such as GPS. It takes longer and uses more of the battery.':
    {
      ja: 'GPS など、端末でいちばん正確な方法で調べます。時間がかかり、電池も多く使います。',
      zh: '使用设备最精确的方式，例如 GPS。需要更长时间，也更耗电。',
    },
  'How many seconds it may take after the person allowed it: 15.': {
    ja: '使う人が許可してから、何秒まで待つか。省くと 15 です。',
    zh: '用户允许之后最多等待多少秒：15。',
  },
  'Takes a location that is at most so many seconds old, without measuring again: 0.': {
    ja: 'この秒数より新しい位置があれば、調べ直さずに使います。省くと 0 です。',
    zh: '如果已有不早于这个秒数的位置，就直接使用，不再重新测量：0。',
  },
  'In degrees, north of the equator. South of it is below 0.': {
    ja: '北緯（度）。赤道より南は 0 より小さくなります。',
    zh: '以度为单位的北纬。赤道以南小于 0。',
  },
  'In degrees, east of Greenwich. West of it is below 0.': {
    ja: '東経（度）。グリニッジより西は 0 より小さくなります。',
    zh: '以度为单位的东经。格林尼治以西小于 0。',
  },
  'It is right to so many meters: about 10 outdoors on a phone, a kilometer and more on some computers.':
    {
      ja: '誤差（メートル）。屋外のスマホで約 10、パソコンでは 1 キロ以上のこともあります。',
      zh: '误差（米）：户外手机约为 10，有些电脑可达一公里以上。',
    },
  'In meters, where the device can tell.': {
    ja: '高度（メートル）。端末がわかるときだけ入ります。',
    zh: '海拔（米），仅在设备能提供时才有。',
  },
  'When it was measured, in milliseconds as `Date.now()`.': {
    ja: '測った日時。`Date.now()` と同じミリ秒です。',
    zh: '测量时间，与 `Date.now()` 相同的毫秒数。',
  },
};
