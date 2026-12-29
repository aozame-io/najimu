/**
 * The versions of a site. A released version is at its root, and the others beside it:
 *
 * - the root: the newest release. Until there is one, the newest prerelease
 * - `alpha/`, `beta/`, `rc/`: the newest of them, as long as it is newer than the release
 * - `main/`: what is not released yet. It is at the root while nothing is released
 */
import type { Docs } from './config';

const PRERELEASES = ['alpha', 'beta', 'rc'] as const;
const VERSION = /^\d+\.\d+\.\d+(?:-(?<channel>alpha|beta|rc)\.\d+)?$/u;

export type Channel = {
  /** After the address of the site: `alpha/`. Empty for its root. */
  path: string;
  /** Undefined for main, which is not released. */
  version: string | undefined;
};

const channelOf = (version: string): string | undefined =>
  VERSION.exec(version)?.groups?.['channel'];

/** What to publish, the root of the site first. `versions` are those that can be built, in any order. */
export function channels(versions: readonly string[]): Channel[] {
  const known = versions
    .filter((version) => VERSION.test(version))
    .toSorted((a, b) => Bun.semver.order(b, a));
  const stable = known.find((version) => channelOf(version) === undefined);
  const prereleases = PRERELEASES.flatMap((name) => {
    const version = known.find((v) => channelOf(v) === name);
    const isAhead =
      version !== undefined && (stable === undefined || Bun.semver.order(version, stable) > 0);
    return isAhead ? [{ path: `${name}/`, version }] : [];
  });
  const newest = known.find((version) => channelOf(version) !== undefined);
  if (newest === undefined && stable === undefined) return [{ path: '', version: undefined }];
  return [
    { path: '', version: stable ?? newest },
    ...prereleases,
    { path: 'main/', version: undefined },
  ];
}

const label = ({ version }: Channel): string => (version === undefined ? 'main' : `v${version}`);

/** The environment for the build of a channel. The build of every version reads it, with `currentChannel`. */
export const channelEnv = (
  { url }: Pick<Docs, 'url'>,
  channel: Channel,
  all: readonly Channel[],
): Record<string, string> => ({
  SITE_PATH: channel.path,
  SITE_VERSION: channel.version ?? '',
  SITE_MENU: JSON.stringify(
    all
      // Nobody could tell a channel with the version of the root from it
      .filter(({ path, version }) => path === '' || version !== all[0]?.version)
      .map((other) => ({
        text: other.version === undefined ? 'main (unreleased)' : label(other),
        link: url + other.path,
        target: '_self',
      })),
  ),
});

/** What the pages say on top, when they are not those of a release. */
export type ChannelNotice =
  | { kind: 'prerelease'; version: string; tag: string }
  /** `released` is the address of the released version, if there is one. */
  | { kind: 'unreleased'; released?: string };

export type CurrentChannel = Channel & {
  label: string;
  /** For the menu of versions. Empty in a build that is not of a channel. */
  menu: { text: string; link: string; target: string }[];
  notice: ChannelNotice | undefined;
};

function noticeOf(url: string, { path, version }: Channel): ChannelNotice | undefined {
  if (version === undefined) {
    return path === '' ? { kind: 'unreleased' } : { kind: 'unreleased', released: url };
  }
  const tag = channelOf(version);
  return tag === undefined ? undefined : { kind: 'prerelease', version, tag };
}

/** The channel of this build. Without the environment it is the root, and says nothing on top. */
export function currentChannel(
  { url }: Pick<Docs, 'url'>,
  env: Readonly<Record<string, string | undefined>>,
): CurrentChannel {
  const { SITE_PATH: path = '', SITE_VERSION: given, SITE_MENU: menu = '[]' } = env;
  const channel = { path, version: given === '' ? undefined : given };
  return {
    ...channel,
    label: label(channel),
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- channelEnv wrote it
    menu: JSON.parse(menu) as CurrentChannel['menu'],
    notice: given === undefined ? undefined : noticeOf(url, channel),
  };
}
