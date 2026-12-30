import { enCalc, type CalcWords } from '../calculator/wordsCalc';
import { paletteEn, type PaletteWords } from '../color/wordsPalette';
import { enCamera, type CameraWords } from '../device/wordsCamera';
import { enInstall, type InstallWords } from '../device/wordsInstall';
import { enDice, type DiceWords } from '../dice/wordsDice';
import { errorsEn, type ErrorWords } from '../feedback/wordsErrors';
import { enGuide, type GuideWords } from '../guide/wordsGuide';
import { enIcons, type IconWords } from '../icons/wordsIcons';
import { enKeyboard, type KeyboardWords } from '../keyboard/wordsKeyboard';
import { enDrag, type DragWords } from '../lists/wordsDrag';
import { enTabs, type TabWords } from '../navigation/wordsTabs';
import { enTime, type TimeWords } from '../time/wordsTime';
/**
 * The words the components say themselves, such as the name of a button with only an icon. English
 * comes along; other languages are given to the provider: `words={{ ja, 'zh-Hans': zhHans }}`. An app
 * carries only the ones it names.
 *
 * A component takes its English from the files beside this one, not from here: `wordsOf(enCommon)`.
 * An app then carries the English of the components it uses, and not that of all others.
 */
import { enActions, type ActionWords } from './wordsActions';
import { enCommon, type CommonWords } from './wordsCommon';
import { enField, type FieldWords } from './wordsField';
import { enFilter, type FilterWords } from './wordsFilter';

export type Words = ActionWords &
  CameraWords &
  DiceWords &
  DragWords &
  TabWords &
  FieldWords &
  FilterWords &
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
  ...enField,
  ...enFilter,
  ...enGuide,
  ...enIcons,
  ...enInstall,
  ...enDice,
  ...enDrag,
  ...enTabs,
  ...enKeyboard,
  ...enTime,
  ...enCalc,
  ...enCommon,
  palette: paletteEn,
  errors: errorsEn,
};

export { ja } from './wordsJa';
export { zhHans } from './wordsZhHans';
