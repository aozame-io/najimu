import type { Texts } from '../../shared/language';

export type Answer = 'a' | 'b' | 'c';
export type Question = { ask: string; answers: Record<Answer, string>; right: Answer; why: string };

/** Which answer is right does not depend on the language. */
export const RIGHT: readonly Answer[] = ['b', 'a', 'c', 'b', 'a'];

type QuestionText = Omit<Question, 'right'>;
export const QUESTIONS: Texts<readonly QuestionText[]> = {
  en: [
    {
      ask: 'How many legs does a spider have?',
      answers: { a: 'Six', b: 'Eight', c: 'Ten' },
      why: 'Spiders have eight legs. Insects have six.',
    },
    {
      ask: 'Which planet is closest to the Sun?',
      answers: { a: 'Mercury', b: 'Venus', c: 'Mars' },
      why: 'Mercury goes around the Sun in only 88 days.',
    },
    {
      ask: 'What do bees collect from flowers to make honey?',
      answers: { a: 'Seeds', b: 'Leaves', c: 'Nectar' },
      why: 'They bring the sweet nectar home and turn it into honey.',
    },
    {
      ask: 'How many sides does a hexagon have?',
      answers: { a: 'Five', b: 'Six', c: 'Eight' },
      why: 'Six, like the cells of a honeycomb.',
    },
    {
      ask: 'What is ice made of?',
      answers: { a: 'Water', b: 'Salt', c: 'Glass' },
      why: 'Water freezes at 0 °C and becomes ice.',
    },
  ],
  ja: [
    {
      ask: 'クモの足は何本?',
      answers: { a: '6本', b: '8本', c: '10本' },
      why: 'クモの足は8本。昆虫は6本だよ。',
    },
    {
      ask: '太陽にいちばん近い惑星は?',
      answers: { a: '水星', b: '金星', c: '火星' },
      why: '水星は、たった88日で太陽のまわりを1周するよ。',
    },
    {
      ask: 'ミツバチがはちみつを作るために、花から集めるものは?',
      answers: { a: '種', b: '葉っぱ', c: '花の蜜' },
      why: '甘い蜜を巣に持ち帰って、はちみつにするよ。',
    },
    {
      ask: '六角形の辺はいくつ?',
      answers: { a: '5つ', b: '6つ', c: '8つ' },
      why: '6つ。ハチの巣の部屋と同じ形だね。',
    },
    {
      ask: '氷は何からできている?',
      answers: { a: '水', b: '塩', c: 'ガラス' },
      why: '水は0°Cで凍って、氷になるよ。',
    },
  ],
  zh: [
    {
      ask: '蜘蛛有几条腿？',
      answers: { a: '六条', b: '八条', c: '十条' },
      why: '蜘蛛有八条腿，昆虫有六条。',
    },
    {
      ask: '离太阳最近的行星是哪一颗？',
      answers: { a: '水星', b: '金星', c: '火星' },
      why: '水星绕太阳一圈只要 88 天。',
    },
    {
      ask: '蜜蜂从花里采集什么来酿蜜？',
      answers: { a: '种子', b: '叶子', c: '花蜜' },
      why: '它们把甜甜的花蜜带回蜂巢，酿成蜂蜜。',
    },
    {
      ask: '六边形有几条边？',
      answers: { a: '五条', b: '六条', c: '八条' },
      why: '六条，和蜂巢的小格子一样。',
    },
    {
      ask: '冰是由什么变成的？',
      answers: { a: '水', b: '盐', c: '玻璃' },
      why: '水在 0 °C 结冰，变成冰。',
    },
  ],
};

type QuizText = {
  title: string;
  progress: string;
  of: (now: number, all: number) => string;
  check: string;
  choose: string;
  next: string;
  finish: string;
  right: string;
  wrong: (answer: string) => string;
  done: string;
  score: (right: number, all: number) => string;
  stars: string;
  perfect: string;
  again: string;
  made: string;
};
export const QUIZ_TEXTS: Texts<QuizText> = {
  en: {
    title: 'Quiz time',
    progress: 'Progress',
    of: (now, all) => `Question ${String(now)} of ${String(all)}`,
    check: 'Check',
    choose: 'Choose an answer first.',
    next: 'Next question',
    finish: 'See the result',
    right: 'Right!',
    wrong: (answer) => `Not quite. It is “${answer}”.`,
    done: 'All done!',
    score: (right, all) => `${String(right)} of ${String(all)} were right.`,
    stars: 'Your stars',
    perfect: 'Every single one. Wow!',
    again: 'Play again',
    made: 'This is a sample. Nothing you choose is kept.',
  },
  ja: {
    title: 'クイズタイム',
    progress: '進み具合',
    of: (now, all) => `${String(all)}問中 ${String(now)}問目`,
    check: '答え合わせ',
    choose: '先に答えを選んでね。',
    next: '次の問題へ',
    finish: '結果を見る',
    right: '正解!',
    wrong: (answer) => `おしい! 答えは「${answer}」だよ。`,
    done: 'おわり!',
    score: (right, all) => `${String(all)}問中 ${String(right)}問正解でした。`,
    stars: 'もらった星',
    perfect: '全問正解! すごい!',
    again: 'もう一度あそぶ',
    made: 'これはサンプルです。選んだ答えはどこにも残りません。',
  },
  zh: {
    title: '问答时间',
    progress: '进度',
    of: (now, all) => `第 ${String(now)} 题，共 ${String(all)} 题`,
    check: '看看对不对',
    choose: '请先选一个答案。',
    next: '下一题',
    finish: '看结果',
    right: '答对了！',
    wrong: (answer) => `差一点！答案是“${answer}”。`,
    done: '完成！',
    score: (right, all) => `${String(all)} 题答对了 ${String(right)} 题。`,
    stars: '得到的星星',
    perfect: '全部答对，太棒了！',
    again: '再玩一次',
    made: '这是示例。你的选择不会被保存。',
  },
};
