/** Every component that shows a picture asks the decoder of the provider: an app writes it once. */
import { afterEach, describe, expect, mock, test } from 'bun:test';

import { h, type ComponentType, type VNode } from 'preact';

import { flush, setupDom, waitFor } from '../support/dom';
import { all, clear, draw } from '../support/stage';

setupDom();
const [ui, media, files, chat, cards] = await Promise.all([
  import('@najimu/ui/preact'),
  import('@najimu/media/preact'),
  import('@najimu/files/preact'),
  import('@najimu/chat/preact'),
  import('@najimu/cards/preact'),
]);

afterEach(async () => {
  clear();
  await flush(60);
});

const src = 'IMG_1.heic';
const make = <P extends object>(part: ComponentType<P>, props: P): VNode => h(part, props) as VNode;

describe('a HEIC photo is decoded in', () => {
  test.each<[string, number, () => VNode]>([
    ['Avatar', 1, () => make(ui.Avatar, { name: 'Ada', src })],
    [
      'AvatarGroup',
      1,
      () => make(ui.AvatarGroup, { label: 'Team', people: [{ name: 'Ada', src }] }),
    ],
    ['Image', 1, () => make(media.Image, { src, alt: 'A cat' })],
    ['Image and its large picture', 2, () => make(media.Image, { src, alt: 'A cat', zoom: true })],
    [
      'Gallery and its large picture',
      2,
      () => make(media.Gallery, { label: 'Cats', pictures: [{ src, alt: 'A cat' }] }),
    ],
    ['Cover', 1, () => make(media.Cover, { src })],
    ['FileThumbnail', 1, () => make(files.FileThumbnail, { name: src, src })],
    ['ChatAttachment', 1, () => make(chat.ChatAttachment, { name: src, src })],
    ['ChatQuote', 1, () => make(chat.ChatQuote, { name: 'Ada', src, children: 'Look' })],
    [
      'MemberCard',
      1,
      () => make(cards.MemberCard, { organization: 'Gym', holder: 'Ada', photo: src }),
    ],
    ['Ticket', 1, () => make(cards.Ticket, { title: 'Show', image: src })],
  ])('%s', async (_name, count, drawn) => {
    const decodeImage = mock(async () => 'made.png');
    draw(ui.UiProvider, { decodeImage, children: drawn() });
    const shown = (address: string): HTMLElement[] =>
      all('img').filter((img) => img.getAttribute('src') === address);
    expect(shown(src)).toHaveLength(count);
    shown(src).forEach((img) => {
      img.dispatchEvent(new Event('error'));
    });
    await waitFor(() => shown('made.png').length === count);
    expect(decodeImage.mock.calls).toEqual([[src]] as never);
  });
  test('AvatarUpload, which lets people choose such files then', async () => {
    const props = { name: 'Ada', onSave: () => undefined };
    draw(ui.UiProvider, { children: make(media.AvatarUpload, props) });
    const accept = (): string | null | undefined =>
      all('input[type="file"]')[0]?.getAttribute('accept');
    expect(accept()).toBe('image/*');
    draw(ui.UiProvider, {
      decodeImage: async () => 'made.png',
      children: make(media.AvatarUpload, props),
    });
    await flush(60);
    expect(accept()).toBe('image/*,.heic,.heif');
  });
});
