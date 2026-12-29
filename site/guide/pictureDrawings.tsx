/** @jsxImportSource preact */
/** 部品の一覧の絵のうち、読むファイルやカメラが要るなど、部品だけでは描けないもの。どのページに使うかは pictures.ts。 */
import { MapPinIcon } from '@najimu/icons';
import type { ComponentChildren } from 'preact';

import { HILLS, HOUSES, LIGHTHOUSE, SAILS } from '../../packages/catalog/stories/pictures';

function Sheet({ children }: { children: ComponentChildren }) {
  return <div class="g-sheet">{children}</div>;
}

export function Emoji() {
  return (
    <div class="g-grid">
      {['😀', '😍', '🎉', '👍', '🐻', '🌸', '🍔', '🚗', '⚽', '💡', '❤️', '🏁'].map((one) => (
        <span key={one}>{one}</span>
      ))}
    </div>
  );
}

function Town() {
  return (
    <svg class="g-town" viewBox="0 0 320 200" width="320" height="200">
      <path d="M0 0H320V200H0Z" fill="#f3f1ec" />
      <path d="M0 0H92V74H0Z" fill="#c5e3b8" />
      <path d="M0 176Q120 140 320 186V200H0Z" fill="#a9cfe8" />
      <path d="M0 74H320M92 0V200M0 142H320M236 0V200" stroke="#fff" stroke-width="7" />
      <path d="M0 108H320M160 0V200" stroke="#ffe3a3" stroke-width="12" />
      <path
        d="M104 14h18v16h-18zM128 42h20v18h-20zM176 16h22v18h-22zM206 44h18v18h-18zM250 16h24v18h-24zM286 40h20v20h-20zM106 120h20v14h-20zM182 122h18v12h-18zM254 122h26v12h-26zM20 84h22v14H20zM54 122h22v12H54z"
        fill="#dcd6cb"
      />
    </svg>
  );
}

export function StreetMap() {
  return (
    <div class="g-pinned">
      <Town />
      <MapPinIcon />
    </div>
  );
}

export function Pdf() {
  return (
    <Sheet>
      <strong>Quarterly report</strong>
      <span class="g-line" />
      <span class="g-line" />
      <span class="g-line" />
      <svg viewBox="0 0 120 40" fill="#7b77e8">
        <path d="M0 24h18v16H0zM25 16h18v24H25zM50 20h18v20H50zM75 8h18v32H75zM100 0h18v40h-18z" />
      </svg>
      <span class="g-line" />
      <span class="g-line" />
    </Sheet>
  );
}

const ROWS = [
  ['Harbor', '128,400', '12.4%'],
  ['Station', '98,250', '8.1%'],
  ['Old Town', '74,900', '3.2%'],
  ['Airport', '151,300', '20.7%'],
];

export function Office() {
  return (
    <table class="g-cells">
      <tbody>
        <tr>
          <th aria-label="Row" />
          <th>A</th>
          <th>B</th>
          <th>C</th>
        </tr>
        <tr class="is-head">
          <th>1</th>
          <td>Shop</td>
          <td>Sales</td>
          <td>Change</td>
        </tr>
        {ROWS.map(([shop, ...cells], i) => (
          <tr key={shop}>
            <th>{i + 2}</th>
            <td>{shop}</td>
            {cells.map((cell) => (
              <td key={cell}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Model() {
  return (
    <svg viewBox="0 0 200 180" width="200" height="180" stroke-linejoin="round">
      <path d="M100 170 20 126V54L100 98Z" fill="#3f8f6b" />
      <path d="M100 170 180 126V54L100 98Z" fill="#6fb38f" />
      <path d="M100 98 20 54 100 10 180 54Z" fill="#a8d8bd" />
    </svg>
  );
}

export function Font() {
  return (
    <div class="g-font">
      <span>Aa</span>
      <span>ABCDEFG abcdefg 0123</span>
    </div>
  );
}

export function Camera() {
  return (
    <div class="g-camera">
      <img src={HILLS} alt="" />
      <span class="g-shutter" />
    </div>
  );
}

export function Album() {
  return (
    <div class="g-album">
      {[HILLS, LIGHTHOUSE, HOUSES, SAILS].map((picture) => (
        <img key={picture} src={picture} alt="" />
      ))}
    </div>
  );
}

/** 切り抜く枠。外を暗くして、中を三つに分ける線を引く */
export function Crop() {
  return (
    <div class="g-crop">
      <img src={LIGHTHOUSE} alt="" />
      <span class="g-crop-frame" />
    </div>
  );
}
