/** アプリの書き方を新しい props に直すスクリプト（scripts/rewriteLooks.ts）。 */
import { describe, expect, test } from 'bun:test';

import { findings, rewritten } from '../../scripts/rewriteLooks';

describe('what it rewrites', () => {
  test.each([
    ['<Button tone="primary">Save</Button>', '<Button emphasis="strong">Save</Button>'],
    ["<Button tone={'primary'}>Save</Button>", '<Button emphasis="strong">Save</Button>'],
    [
      '<IconButton quiet icon={<X />} label="Close" />',
      '<IconButton emphasis="quiet" icon={<X />} label="Close" />',
    ],
    [
      '<ToggleButton quiet>Bold</ToggleButton>',
      '<ToggleButton emphasis="quiet">Bold</ToggleButton>',
    ],
    [
      '<Button quiet={isSmall}>Go</Button>',
      "<Button emphasis={isSmall ? 'quiet' : 'normal'}>Go</Button>",
    ],
    [
      '<Button quiet={a > 1}>Go</Button>',
      "<Button emphasis={(a > 1) ? 'quiet' : 'normal'}>Go</Button>",
    ],
    [
      "<Button tone={on ? 'primary' : 'neutral'}>Go</Button>",
      "<Button emphasis={on ? 'strong' : 'normal'}>Go</Button>",
    ],
    [
      '<Button quiet tone="danger">Delete</Button>',
      '<Button emphasis="quiet" tone="danger">Delete</Button>',
    ],
    ['<Button tone="primary" quiet>Go</Button>', '<Button emphasis="quiet">Go</Button>'],
    [
      '<Button\n  onClick={() => f({ a: 1 })}\n  tone="primary"\n>',
      '<Button\n  onClick={() => f({ a: 1 })}\n  emphasis="strong"\n>',
    ],
    ['<Notice tone="info">New</Notice>', '<Notice tone="neutral">New</Notice>'],
    [
      '<ConfirmDialog tone="primary" title="Send?" />',
      '<ConfirmDialog tone="neutral" title="Send?" />',
    ],
    [
      "import { type ButtonTone } from '@najimu/ui/react';",
      "import { type ButtonEmphasis } from '@najimu/ui/react';",
    ],
  ])('%s', (before, after) => {
    expect(rewritten(before)).toBe(after);
    expect(rewritten(after)).toBe(after);
  });
  test.each([
    '<Badge tone="info" quiet />',
    '<Buttons quiet tone="primary" />',
    'the quiet <Button>quiet</Button> tone="primary"',
    '<Button title="quiet now" onClick={() => say(" quiet ")}>Go</Button>',
  ])('leaves %s', (text) => {
    expect(rewritten(text)).toBe(text);
  });
});

test('what it cannot decide is listed with its line', () => {
  const text = [
    "toast('Sent', { tone: 'info' });",
    "const actions = [{ tone: 'primary', quiet: true }];",
    '<Button tone="danger">Delete</Button>',
    '<Button emphasis="strong" tone="danger">Delete</Button>',
    '<Notice tone="danger">No</Notice>',
  ].join('\n');
  expect(findings(text).map(({ line }) => line)).toEqual([1, 2, 2, 3]);
});
