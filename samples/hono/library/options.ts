import type { Lang } from '../../shared/language';
import type { LookId, Theme } from '../../shared/looks';

export type PageOptions = { lang: Lang; look: LookId; theme: Theme };

/** The page after the form. A form can only go to an address, as there is no script. */
export const THANKS = 'thanks';
