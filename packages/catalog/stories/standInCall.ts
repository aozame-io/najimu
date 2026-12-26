/** People for the stories of a call: drawings that move a little. No camera, no sound, nobody real. */
import type { CallPerson } from '@najimu/chat/preact';

import { useEffect, useState } from '#jsx';

const WIDTH = 480;
const HEIGHT = 270;

type Paint = (context: CanvasRenderingContext2D, seconds: number) => void;
type Look = { wall: string; hair: string; skin: string; shirt: string };

const LOOKS: Readonly<Record<string, Look>> = {
  ada: { wall: '#cfe0e8', hair: '#3a2a24', skin: '#e9bd9c', shirt: '#35608f' },
  ben: { wall: '#e5dccb', hair: '#1f1f24', skin: '#9a6a4b', shirt: '#7a4b8c' },
  chika: { wall: '#d6e5d3', hair: '#20222b', skin: '#f0cdb0', shirt: '#b8563f' },
  dan: { wall: '#dcd6e8', hair: '#a5683a', skin: '#f2cfb8', shirt: '#2f6f5e' },
};

const round = (context: CanvasRenderingContext2D, color: string, ...at: number[]): void => {
  const [x = 0, y = 0, wide = 0, high = wide] = at;
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, wide, high, 0, 0, Math.PI * 2);
  context.fill();
};

/** A person from the shoulders up, who nods. */
const person =
  ({ wall, hair, skin, shirt }: Look, late: number): Paint =>
  (context, seconds) => {
    const nod = Math.sin(seconds * 1.6 + late) * 3;
    context.fillStyle = wall;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    round(context, shirt, 240, 290, 105, 88);
    context.fillStyle = skin;
    context.fillRect(222, 170 + nod, 36, 45);
    round(context, hair, 240, 116 + nod, 60, 66);
    round(context, skin, 240, 130 + nod, 47, 56);
    round(context, '#26262b', 222, 126 + nod, 4);
    round(context, '#26262b', 258, 126 + nod, 4);
    round(context, '#8d3f3a', 240, 157 + nod, 11, 2 + Math.abs(Math.sin(seconds * 3 + late)) * 4);
  };

/** A page of slides: a title and a chart. */
const slide: Paint = (context) => {
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = '#26304f';
  context.fillRect(36, 34, 210, 16);
  context.fillStyle = '#c4c9d6';
  context.fillRect(36, 62, 140, 8);
  [70, 105, 90, 140, 165].forEach((high, at) => {
    context.fillStyle = at === 4 ? '#5b5bd6' : '#aab0dc';
    context.fillRect(60 + at * 78, 240 - high, 48, high);
  });
};

function film(paint: Paint): { stream: MediaStream; stop: () => void } {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  const draw = (): void => {
    if (context !== null) paint(context, performance.now() / 1000);
  };
  draw();
  const stream = canvas.captureStream(5);
  // A canvas gives a picture only when it is drawn
  const timer = setInterval(draw, 200);
  return {
    stream,
    stop: () => {
      clearInterval(timer);
      stream.getVideoTracks().forEach((track) => {
        track.stop();
      });
    },
  };
}

/** Gives a picture to each of these: `ada`, `ben`, `chika`, `dan` as themselves, a `screen` as slides. */
export function useStandIns(people: readonly CallPerson[]): CallPerson[] {
  const [streams, setStreams] = useState<Readonly<Record<string, MediaStream>>>({});
  const ids = people.map(({ id, screen }) => (screen === true ? `${id}/screen` : id)).join(' ');
  useEffect(() => {
    const films = ids.split(' ').flatMap((key, at) => {
      const [id = '', screen] = key.split('/');
      const look = LOOKS[id];
      if (screen === undefined && look === undefined) return [];
      return [{ id, ...film(look === undefined ? slide : person(look, at)) }];
    });
    setStreams(Object.fromEntries(films.map(({ id, stream }) => [id, stream])));
    return () =>
      films.forEach(({ stop }) => {
        stop();
      });
  }, [ids]);
  return people.map((one) => ({ ...one, stream: streams[one.id] }));
}
