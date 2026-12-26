/**
 * The words the components say themselves, such as the name of a button with only an icon. English
 * comes along; other languages are given to the provider: `words={{ ja, 'zh-Hans': zhHans }}`. An app
 * carries only the ones it names.
 *
 * A component takes its English from the files beside this one, not from here: `wordsOf(enCommon)`.
 * An app then carries the English of the components it uses, and not that of all others.
 */
import { enActions, type ActionWords } from './wordsActions';
import { enCalc, type CalcWords } from './wordsCalc';
import { enCamera, type CameraWords } from './wordsCamera';
import { enCommon, type CommonWords } from './wordsCommon';
import { enDice, type DiceWords } from './wordsDice';
import { enDrag, type DragWords } from './wordsDrag';
import { errorsEn, type ErrorWords } from './wordsErrors';
import { enGuide, type GuideWords } from './wordsGuide';
import { enIcons, type IconWords } from './wordsIcons';
import { enInstall, type InstallWords } from './wordsInstall';
import { enKeyboard, type KeyboardWords } from './wordsKeyboard';
import { paletteEn, type PaletteWords } from './wordsPalette';
import { enTime, type TimeWords } from './wordsTime';

export type Words = ActionWords &
  CameraWords &
  DiceWords &
  DragWords &
  GuideWords &
  IconWords &
  InstallWords &
  KeyboardWords &
  TimeWords &
  CalcWords &
  CommonWords & {
    /** The parts of a color palette. */
    palette: PaletteWords;
    /** ErrorPage: what each kind of error says when the app gives no words of its own. */
    errors: ErrorWords;
  };

export const en: Words = {
  ...enActions,
  ...enCamera,
  ...enGuide,
  ...enIcons,
  ...enInstall,
  ...enDice,
  ...enDrag,
  ...enKeyboard,
  ...enTime,
  ...enCalc,
  ...enCommon,
  palette: paletteEn,
  errors: errorsEn,
};

export { ja } from './wordsJa';
export { zhHans } from './wordsZhHans';
