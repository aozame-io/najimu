import { describe, expect, test } from 'bun:test';

import {
  allowedBeforePublic,
  allowedNext,
  distTag,
  newest,
  nextVersion,
  parse,
  previousOf,
  VERSION_RE,
} from '../scripts/releaseVersion';

describe('VERSION_RE', () => {
  test.each(['0.0.1', '1.20.300', '0.0.2-alpha.0', '0.0.2-beta.12', '0.0.2-rc.3'])(
    '%s は出せる形',
    (v) => {
      expect(VERSION_RE.test(v)).toBe(true);
    },
  );
  test.each(['0.0', '0.0.1-next.0', '0.0.1-beta', 'v0.0.1', '0.0.1-beta.0.1'])(
    '%s は出せない形',
    (v) => {
      expect(VERSION_RE.test(v)).toBe(false);
    },
  );
});

test('parse は段を alpha=0・beta=1・rc=2・正式版=3 にする', () => {
  expect(parse('1.2.3')).toEqual({ x: 1, y: 2, z: 3, stage: 3, n: 0 });
  expect(parse('1.2.3-alpha.4')).toEqual({ x: 1, y: 2, z: 3, stage: 0, n: 4 });
  expect(parse('1.2.3-beta.0')).toEqual({ x: 1, y: 2, z: 3, stage: 1, n: 0 });
  expect(parse('1.2.3-rc.7')).toEqual({ x: 1, y: 2, z: 3, stage: 2, n: 7 });
  expect(parse('1.2.3-next.1').stage).toBe(3);
});

test('distTag は、正式版が出るまでは latest、出たあとのプレリリースは段の名前', () => {
  expect(distTag([], '0.1.0-alpha.1')).toBe('latest');
  expect(distTag(['0.0.0-placeholder.0', '0.1.0-alpha.1'], '0.1.0-beta.1')).toBe('latest');
  expect(distTag(['0.1.0-rc.1'], '0.1.0')).toBe('latest');
  expect(distTag(['0.1.0'], '0.1.1-alpha.1')).toBe('alpha');
  expect(distTag(['0.1.0'], '0.2.0-rc.2')).toBe('rc');
  expect(distTag(['0.1.0', '0.2.0-rc.2'], '0.1.1')).toBe('latest');
});

test('allowedBeforePublic は 0.1.0 のプレリリースだけ', () => {
  ['0.1.0-alpha.1', '0.1.0-rc.2'].forEach((v) => {
    expect(allowedBeforePublic(v)).toBe(true);
  });
  ['0.0.1', '0.1.0', '0.1.1-alpha.1', '1.0.0'].forEach((v) => {
    expect(allowedBeforePublic(v)).toBe(false);
  });
});

describe('allowedNext（一般公開の前）', () => {
  test.each([
    [[], '0.1.0-alpha.1'],
    [['0.0.0-placeholder.0'], '0.1.0-alpha.1'],
    [['0.1.0-alpha.1'], '0.1.0-alpha.2'],
    [['0.1.0-alpha.1', '0.1.0-alpha.2'], '0.1.0-beta.1'],
    [['0.1.0-alpha.3'], '0.1.0-rc.1'],
  ])('%j → %s は通す', (published, next) => {
    expect(allowedNext(published, next, false)).toBe(true);
  });
  test.each([
    [[], '0.0.1'],
    [[], '0.1.0'],
    [[], '0.1.0-alpha.2'],
    [['0.1.0-alpha.1'], '0.1.0-alpha.1'],
    [['0.1.0-alpha.1'], '0.1.0-alpha.3'],
    [['0.1.0-beta.1'], '0.1.0-alpha.2'],
    [['0.1.0-alpha.2'], '0.1.0-beta.2'],
    [['0.1.0-rc.1'], '0.1.0'],
    [['0.1.0-rc.1'], '0.1.1-alpha.1'],
  ])('%j → %s は落とす', (published, next) => {
    expect(allowedNext(published, next, false)).toBe(false);
  });
});

describe('allowedNext（一般公開のあと）', () => {
  // 正式版とプレリリースは別々に進む
  const both = ['0.1.0', '0.2.0-alpha.1', '0.2.0-alpha.2'];
  test.each([
    [['0.1.0-rc.1'], '0.1.0'],
    [['0.1.4'], '0.1.5'],
    [['0.1.4'], '0.2.0'],
    [['0.1.4'], '1.0.0-rc.1'],
    [both, '0.1.1'],
    [both, '0.2.0-alpha.3'],
    [both, '0.2.0'],
  ])('%j → %s は通す', (published, next) => {
    expect(allowedNext(published, next, true)).toBe(true);
  });
  test.each([
    [['0.1.4'], '0.1.6'],
    [['0.1.4'], '0.2.1'],
    [['0.1.4'], '1.0.0-rc.2'],
    [['0.1.4'], '2.0.0'],
    [both, '0.1.2'],
    // alpha の dist-tag が 0.2.0-alpha.2 から戻ってしまう
    [both, '0.1.1-alpha.1'],
  ])('%j → %s は落とす', (published, next) => {
    expect(allowedNext(published, next, true)).toBe(false);
  });
});

describe('nextVersion', () => {
  test.each([
    [[], 'alpha', false, '0.1.0-alpha.1'],
    [['0.1.0-alpha.1'], 'alpha', false, '0.1.0-alpha.2'],
    [['0.1.0-alpha.3'], 'beta', false, '0.1.0-beta.1'],
    [['0.1.0-alpha.3'], '0.1.0-alpha.4', false, '0.1.0-alpha.4'],
    [['0.1.0-alpha.3'], '0.1.0-alpha.5', false, undefined],
    [['0.1.0-beta.1'], 'alpha', false, undefined],
    [['0.1.0-rc.1'], 'patch', false, undefined],
    [['0.1.0-rc.1'], '', false, undefined],
    [['0.1.0-rc.1'], 'patch', true, '0.1.0'],
    [['0.1.0', '0.2.0-alpha.1'], '0.1.1', true, '0.1.1'],
    [['0.1.4'], 'alpha', true, '0.1.5-alpha.1'],
    [['0.1.4'], 'minor', true, '0.2.0'],
    [['0.1.4'], 'major', true, '1.0.0'],
  ])('%j を「%s」で上げる（一般公開 %p）と %s', (published, how, publicRelease, next) => {
    expect(nextVersion(published, how, publicRelease)).toBe(next);
  });
});

test('previousOf はすぐ下の版（ノートの始まり）', () => {
  const published = ['0.0.2', '0.1.0-alpha.3', '0.0.3'];
  expect(previousOf(published, '0.0.3')).toBe('0.0.2');
  expect(previousOf(published, '0.1.0-alpha.4')).toBe('0.1.0-alpha.3');
  expect(previousOf(['0.0.0-stage'], '0.0.1')).toBeUndefined();
});

test('newest は出してよい形の版のうち一番新しいもの', () => {
  expect(newest([])).toBeUndefined();
  expect(newest(['0.0.1-next.0'])).toBeUndefined();
  expect(newest(['0.0.1', '0.0.2-beta.0', '0.0.2-alpha.5'])).toBe('0.0.2-beta.0');
  expect(newest(['0.0.2-rc.0', '0.0.2', '0.0.1'])).toBe('0.0.2');
  expect(newest(['0.0.10', '0.0.9', '0.1.0-alpha.0'])).toBe('0.1.0-alpha.0');
  expect(newest(['0.0.2-beta.2', '0.0.2-beta.10'])).toBe('0.0.2-beta.10');
});
