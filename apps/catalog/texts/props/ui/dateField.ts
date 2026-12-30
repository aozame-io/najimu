/** The descriptions of the props in dateField of ui. */
export default {
  "The language and the country that say how the date is typed: `de-DE`. With `-u-ca-` also in which calendar: `ja-JP-u-ca-japanese`. Left out, it is that of the provider. Without either it is the browser's own field.":
    {
      ja: '日付の打ち方を決める言語と国。例: `de-DE`。`-u-ca-` を付けると暦も決まります。例: `ja-JP-u-ca-japanese`。省くとプロバイダーに合わせ、それも無ければブラウザーの欄になります。',
      zh: '决定日期输入方式的语言和地区：`de-DE`。加上 `-u-ca-` 还可以指定历法：`ja-JP-u-ca-japanese`。省略时与 provider 相同，两者都没有时为浏览器自带的输入框。',
    },
  "The browser's own field, in the order the user has set, with the picker a phone has for it.": {
    ja: 'ブラウザーの欄にします。使う人が設定した順で打て、スマートフォンでは端末の選び方が出ます。',
    zh: '使用浏览器自带的输入框，顺序按用户的设置，在手机上显示系统的选择器。',
  },
  '`bday` lets the browser fill in the birthday.': {
    ja: '`bday` なら、ブラウザーが誕生日を入れられます。',
    zh: '使用 `bday` 时，浏览器可以填入生日。',
  },
  'The language and the country that say whether there are 12 or 24 hours. As in `DateField`.': {
    ja: '12 時間か 24 時間かを決める言語と国。`DateField` と同じです。',
    zh: '决定使用 12 还是 24 小时制的语言和地区，与 `DateField` 相同。',
  },
  "The browser's own field, as in `DateField`.": {
    ja: 'ブラウザーの欄にします。`DateField` と同じです。',
    zh: '使用浏览器自带的输入框，与 `DateField` 相同。',
  },
  'How far apart the times are, in seconds. Under 60, there are seconds in the field too.': {
    ja: '時刻の刻み（秒）。60 より小さいと、欄に秒も出ます。',
    zh: '时间的间隔，以秒为单位。小于 60 时，输入框中也会有秒。',
  },
};
