/** What the components say in each language, over all packages. */
import { expect, test } from 'bun:test';

import { en as chatEn, chatJa, chatZhHans } from '../../packages/chat/src/words';
import {
  en as dashboardEn,
  dashboardJa,
  dashboardZhHans,
} from '../../packages/dashboard/src/words';
import { en as mediaEn, mediaJa, mediaZhHans } from '../../packages/media/src/words';
import {
  en as organizationEn,
  organizationJa,
  organizationZhHans,
} from '../../packages/organization/src/words';
import { en as enUi, ja as jaUi, zhHans as zhHansUi } from '../../packages/ui/src/jsx/words/words';

const en = { ...enUi, ...chatEn, ...dashboardEn, ...mediaEn, ...organizationEn };
const ja = { ...jaUi, ...chatJa, ...dashboardJa, ...mediaJa, ...organizationJa };
const zhHans = {
  ...zhHansUi,
  ...chatZhHans,
  ...dashboardZhHans,
  ...mediaZhHans,
  ...organizationZhHans,
};

test('a player says where it is in each language', () => {
  expect(en.timeOf('1 minute', '3 minutes')).toBe('1 minute of 3 minutes');
  expect(ja.timeOf('1 分', '3 分')).toBe('3 分 のうち 1 分');
  expect(zhHans.timeOf('1分钟', '3分钟')).toBe('1分钟，共 3分钟');
});

test('a rating and the people who are not shown have their words in each language', () => {
  expect([en.outOf(3, 5), en.more(2)]).toEqual(['3 of 5', '2 more']);
  expect([ja.outOf(3, 5), ja.more(2)]).toEqual(['5 のうち 3', 'ほか 2 人']);
  expect([zhHans.outOf(3, 5), zhHans.more(2)]).toEqual(['3（满分 5）', '另外 2 人']);
  expect([en.levels(2), en.edit('Title')]).toEqual(['2 more levels', 'Edit Title']);
  expect([en.goToSlide(2), ja.goToSlide(2), zhHans.goToSlide(2)]).toEqual([
    'Slide 2',
    'スライド 2',
    '第 2 张',
  ]);
  expect([en.back(10), ja.back(10), zhHans.back(10)]).toEqual([
    'Back 10 seconds',
    '10 秒戻す',
    '后退 10 秒',
  ]);
  expect([en.ahead(10), ja.ahead(10), zhHans.ahead(10)]).toEqual([
    'Forward 10 seconds',
    '10 秒進める',
    '前进 10 秒',
  ]);
  expect([
    en.cannotPlayVideo('AVI'),
    ja.cannotPlayVideo('AVI'),
    zhHans.cannotPlayVideo('AVI'),
  ]).toEqual([
    'This browser cannot play this video (AVI).',
    'このブラウザーでは、この動画（AVI）を再生できません。',
    '此浏览器无法播放这个视频（AVI）。',
  ]);
  expect([en.goTo('Talk'), ja.goTo('話'), zhHans.goTo('讲座')]).toEqual([
    'Go to Talk',
    '話へ移る',
    '转到讲座',
  ]);
  expect([en.inSmallWindow('Talk'), ja.inSmallWindow('話'), zhHans.inSmallWindow('讲座')]).toEqual([
    'Talk is in the small window',
    '話は小さいウィンドウにあります',
    '讲座在小窗口中',
  ]);
  expect([ja.levels(2), ja.edit('題名')]).toEqual(['ほか 2 階層', '題名を編集']);
  expect([zhHans.levels(2), zhHans.edit('标题')]).toEqual(['另外 2 级', '编辑标题']);
  expect([en.resize('Details'), ja.resize('詳細'), zhHans.resize('详情')]).toEqual([
    'Resize Details',
    '詳細の幅を変える',
    '调整详情的宽度',
  ]);
});

test('a frame has its words in each language', () => {
  expect([en.frameFailed, en.frameOpen]).toEqual(['This page did not load.', 'Open in a new tab']);
  expect([en.frameLoad('the map'), ja.frameLoad('地図'), zhHans.frameLoad('地图')]).toEqual([
    'Load the map',
    '地図を読み込む',
    '加载地图',
  ]);
});

test('a board and a schedule have their words in each language', () => {
  expect([ja.moveTo('作業中'), ja.movedTo('牛乳', '作業中', 2, 3)]).toEqual([
    '作業中へ移動',
    '牛乳、作業中、3 件中 2 番目',
  ]);
  expect([ja.addOn('12月22日'), ja.moreEvents(4)]).toEqual(['12月22日に追加', 'ほか 4 件']);
  expect([zhHans.moveTo('进行中'), zhHans.movedTo('牛奶', '进行中', 2, 3)]).toEqual([
    '移到进行中',
    '牛奶，进行中，第 2 项，共 3 项',
  ]);
  expect([zhHans.addOn('12月22日'), zhHans.moreEvents(4)]).toEqual(['在12月22日添加', '另外 4 项']);
  expect([ja.movedEvent('朝会', '12月22日'), zhHans.movedEvent('站会', '12月22日')]).toEqual([
    '朝会、12月22日',
    '站会，12月22日',
  ]);
});

test('a chat has its words in each language', () => {
  expect([en.send, en.stop, en.attach, en.attached, en.latest, en.sending, en.retry]).toEqual([
    'Send',
    'Stop',
    'Attach files',
    'Attached files',
    'Go to the latest',
    'Sending',
    'Try again',
  ]);
  expect([en.writing('Najimu'), ja.writing('Najimu'), zhHans.writing('Najimu')]).toEqual([
    'Najimu is writing',
    'Najimuが書いています',
    'Najimu正在输入',
  ]);
});

test('recording has its words in each language', () => {
  expect([en.record, en.recording, en.recordAgain, en.deleteRecording, en.play, en.pause]).toEqual([
    'Record',
    'Recording',
    'Record again',
    'Delete the recording',
    'Play',
    'Pause',
  ]);
  expect([en.recorded('0:12'), ja.recorded('0:12'), zhHans.recorded('0:12')]).toEqual([
    'Recorded, 0:12',
    '録音しました。0:12',
    '已录音，0:12',
  ]);
  // Each reason says what to do next, in every language
  [en, ja, zhHans].forEach((words) => {
    const reasons = [
      words.micDenied,
      words.micMissing,
      words.micBusy,
      words.micUnsupported,
      words.micFailed,
    ];
    expect(new Set(reasons).size).toBe(5);
  });
});

test('a music player names its repeat button by what it is now, in each language', () => {
  expect((['off', 'all', 'one'] as const).map((mode) => en.repeat(mode))).toEqual([
    'Repeat: off',
    'Repeat: all tracks',
    'Repeat: this track',
  ]);
  expect((['off', 'all', 'one'] as const).map((mode) => ja.repeat(mode))).toEqual([
    'リピート: オフ',
    'リピート: すべての曲',
    'リピート: この曲',
  ]);
  expect((['off', 'all', 'one'] as const).map((mode) => zhHans.repeat(mode))).toEqual([
    '循环：关闭',
    '循环：全部曲目',
    '循环：单曲',
  ]);
});

test('the card of an album names its button by the album, in each language', () => {
  expect([en.playItem('Small Hours'), en.pauseItem('Small Hours')]).toEqual([
    'Play Small Hours',
    'Pause Small Hours',
  ]);
  expect([ja.playItem('Small Hours'), ja.pauseItem('Small Hours')]).toEqual([
    'Small Hoursを再生',
    'Small Hoursを一時停止',
  ]);
  expect([zhHans.playItem('Small Hours'), zhHans.pauseItem('Small Hours')]).toEqual([
    '播放Small Hours',
    '暂停Small Hours',
  ]);
});

test('the people of an organization are spoken of in each language', () => {
  expect([en.people(1), en.people(12), ja.people(12), zhHans.people(12)]).toEqual([
    '1 person',
    '12 people',
    '12 人',
    '12 人',
  ]);
  expect([en.roleOf('Ada'), ja.roleOf('エイダ'), zhHans.roleOf('艾达')]).toEqual([
    'Role: Ada',
    '役割: エイダ',
    '角色：艾达',
  ]);
  expect(ja.lastWithRole('オーナー')).toContain('「オーナー」');
  expect(en.isInUnit(['Ada', 'Ben'], 'Sales')).toBe('Ada, Ben: Sales');
  expect([ja.editMember('エイダ'), zhHans.editMember('艾达')]).toEqual([
    'エイダを編集',
    '编辑艾达',
  ]);
  [en, ja, zhHans].forEach((words) => {
    expect(words.removeUnitTitle('X')).toContain('X');
    // It says where the people go, also when that is nowhere
    expect(words.removeUnitHint('Y')).toContain('Y');
    expect(words.removeUnitHint(undefined)).not.toContain('undefined');
  });
});
