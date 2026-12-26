import { test } from '@playwright/test';
/**
 * ブラウザーで差が出やすい部品の見本を、Safari のエンジンと Firefox で描き、play を最後まで通す。
 *
 * 全部の見本は `mise run test:stories` が Chrome で通すので、Chrome の回にこの試験は無い（playwright.config.ts）。
 * ここに足すのは、ブラウザーの新しい機能や、エンジンごとに作りの違う機能を使う部品だけ。
 * 3D の部品と地図（StreetMap・PlaceField）は WebGL が要り、CI の Firefox には無いので入れない。
 */

import { openStory } from './browserParts';

const STORIES: Record<string, string[]> = {
  'dialogs and what opens over the page': [
    'components-dialog--default',
    'components-drawer--open',
    'components-drawer--confirm',
    'components-popover--default',
    'components-popover--closed-from-inside',
    'components-tooltip--default',
    'components-tooltip--card',
    'components-menu--default',
    'components-menubutton--right-click',
    'components-commandpalette--default',
    'components-gallery--default',
    'components-guide--default',
    'components-toast--from-anywhere',
  ],
  'fields for days, times and colors': [
    'components-datepicker--to-type',
    'components-datepicker--from-to',
    'components-datepicker--with-time',
    'components-timeselect--default',
    'components-timerangepicker--default',
    'components-colorpicker--default',
    'components-colorgroup--plane-and-hue',
    'components-colorgroup--swatches-only',
  ],
  'typing and pasting': [
    'components-numberfield--default',
    'components-inlineedit--default',
    'components-emojipicker--in-a-chat-field',
    'components-keyboard--any-field',
    'components-queryfield--default',
    'components-datagrid--default',
    'markdown-markdowneditor--default',
    'markdown-richtexteditor--default',
  ],
  'sound, video and the camera': [
    'components-video--default',
    'components-video--theater',
    'components-playerbar--default',
    'components-miniwindow--default',
    'components-stagelayout--small-window',
    'components-photocamera--default',
    'components-codescanner--default',
    'components-recorder--default',
    'components-calllobby--default',
    'components-videocall--meeting',
    'components-voicecall--default',
  ],
  'pictures that are read and written': [
    'components-imagecrop--save',
    'components-avatarupload--default',
    'components-image--decoded',
    'components-qrcode--make-and-save',
    'components-drawarea--default',
  ],
  'dragging and dropping': [
    'components-dragarea--default',
    'components-dropzone--default',
    'components-swipeactions--default',
    'components-tiltcard--default',
  ],
  'scrolling and lists that draw what is seen': [
    'components-virtuallist--default',
    'components-carousel--default',
    'components-csvviewer--many-rows',
    'components-schedule--week',
    'code-codeviewer--long-file',
  ],
  'pages in a frame and in a worker': [
    'components-frame--default',
    'components-coderunner--default',
    'components-pagetools--default',
  ],
  'files that are drawn': [
    'pdf-pdfviewer--search',
    'office-docxviewer--default',
    'office-xlsxviewer--default',
    'components-fontviewer--default',
  ],
};

Object.entries(STORIES).forEach(([what, stories]) => {
  test.describe(what, () => {
    stories.forEach((story) => {
      test(`should play its part: ${story}`, async ({ page }) => {
        await openStory(page, story);
      });
    });
  });
});
