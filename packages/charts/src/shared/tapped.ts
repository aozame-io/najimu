/**
 * Lets a tap show the numbers that CSS shows on hover. Safari on iPhone and iPad gives a page the hover
 * of a tap only where something can be clicked or focused, so a chart on a page without script would
 * stay silent. The figure takes the focus of a tap or a click, and is no stop for the Tab key.
 */
export const TAPPED = { tabIndex: -1 } as const;
