import { localeOf, type Lang } from './language';

export const yen = (amount: number, lang: Lang): string =>
  new Intl.NumberFormat(localeOf(lang), { style: 'currency', currency: 'JPY' }).format(amount);
