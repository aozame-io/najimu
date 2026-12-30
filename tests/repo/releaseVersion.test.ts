import { describe, expect, test } from 'bun:test';

import {
  allowedNext,
  distTag,
  newest,
  nextVersion,
  parse,
  previousOf,
  VERSION_RE,
} from '../../scripts/releaseVersion';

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

test('distTag はプレリリースの段の名前、正式版は latest', () => {
  expect(distTag('0.1.0')).toBe('latest');
  expect(distTag('0.1.1-alpha.1')).toBe('alpha');
  expect(distTag('0.2.0-beta.3')).toBe('beta');
  expect(distTag('0.2.0-rc.2')).toBe('rc');
});

describe('allowedNext', () => {
  // 正式版とプレリリースは別々に進む
  const both = ['0.1.0', '0.2.0-alpha.1', '0.2.0-alpha.2'];
  test.each([
    [[], '0.1.0'],
    [['0.0.0-placeholder.0'], '0.1.0'],
    [['0.1.4'], '0.1.5'],
    [['0.1.4'], '0.1.5-alpha.1'],
    [['0.1.4'], '0.2.0'],
    [['0.1.4'], '1.0.0-rc.1'],
    [['0.1.0', '0.2.0-rc.1'], '0.2.0'],
    [both, '0.1.1'],
    [both, '0.2.0-alpha.3'],
    [both, '0.2.0-beta.1'],
    [both, '0.2.0'],
  ])('%j → %s は通す', (published, next) => {
    expect(allowedNext(published, next)).toBe(true);
  });
  test.each([
    [[], '0.0.1'],
    [[], '0.1.0-alpha.1'],
    [[], '1.0.0'],
    [['0.1.0'], '0.1.0'],
    [['0.1.4'], '0.1.3'],
    [['0.1.4'], '0.1.6'],
    [['0.1.4'], '0.2.1'],
    [['0.1.4'], '1.0.0-rc.2'],
    [['0.1.4'], '2.0.0'],
    [both, '0.1.2'],
    [both, '0.2.0-alpha.4'],
    // alpha の dist-tag が 0.2.0-alpha.2 から戻ってしまう
    [both, '0.1.1-alpha.1'],
    [[...both, '0.2.0-beta.1'], '0.2.0-alpha.3'],
  ])('%j → %s は落とす', (published, next) => {
    expect(allowedNext(published, next)).toBe(false);
  });
});

describe('nextVersion', () => {
  test.each([
    [[], 'patch', '0.1.0'],
    [['0.1.4'], 'patch', '0.1.5'],
    [['0.1.4'], 'alpha', '0.1.5-alpha.1'],
    [['0.1.4'], 'minor', '0.2.0'],
    [['0.1.4'], 'major', '1.0.0'],
    [['0.1.0', '0.2.0-alpha.1'], 'alpha', '0.2.0-alpha.2'],
    [['0.1.0', '0.2.0-alpha.1'], 'beta', '0.2.0-beta.1'],
    [['0.1.0', '0.2.0-beta.1'], 'alpha', undefined],
    [['0.1.0', '0.2.0-rc.1'], 'patch', '0.2.0'],
    [['0.1.0', '0.2.0-alpha.1'], '0.1.1', '0.1.1'],
    [['0.1.0'], '0.1.2', undefined],
    [['0.1.0'], '', undefined],
  ])('%j を「%s」で上げると %s', (published, how, next) => {
    expect(nextVersion(published, how)).toBe(next);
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
