/** The descriptions of the props in loadState of ui. */
export default {
  'The content is on its way. `true` says `Loading`, a text says that instead: `Searching`. It shows after 0.3 seconds, so that a quick answer does not flicker. What is already there stays.':
    {
      ja: '中身を取ってきている間に付けます。`true` なら `Loading` と出て、文字列ならその文が出ます。例: `Searching`。すぐ届いたときにちらつかないよう、0.3 秒たってから見えます。すでに出ているものは残ります。',
      zh: '内容正在获取时设置。`true` 显示 `Loading`，传入文字则显示该文字，例如 `Searching`。为了让很快返回的结果不闪烁，它等 0.3 秒才显示。已经显示的内容会保留。',
    },
  'The content could not be fetched: the sentence for the user. It shows in place of the content, or after what is already there.':
    {
      ja: '中身を取ってこられなかったときに、使う人に見せる文。中身の代わりに出るか、すでに出ているものの後ろに出ます。',
      zh: '内容没有取到时给用户看的句子。它代替内容显示，或者跟在已有内容的后面。',
    },
};
