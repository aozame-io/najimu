/** @jsxImportSource preact */
/** トップページの説明動画。押すまで読み込まず、ひとりでに鳴ることもない。 */
import type { BlockProps } from '@najimu/docs';
import { mediaJa, Video } from '@najimu/media/preact';
import { UiProvider } from '@najimu/ui/preact';

import { homeTexts } from '../homeTexts';
import { VIDEO_DIR } from '../meta';

export default function AboutVideo({ base, language }: BlockProps) {
  const { video } = homeTexts(language);
  if (video === undefined) return null;
  const file = `${base}${VIDEO_DIR}/${video.file}`;
  return (
    <UiProvider page={false} words={{ ja: mediaJa }}>
      <Video
        src={`${file}.mp4`}
        poster={`${file}.webp`}
        title={video.title}
        preload="none"
        className="g-video"
      />
    </UiProvider>
  );
}
