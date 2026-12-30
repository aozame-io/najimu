/** How much of what may go wrong is left: 1 is all, 0 is none, and below it is too much. */
export function budgetLeft(target: number, actual: number): number {
  const allowed = 1 - target;
  if (allowed <= 0) return actual >= 1 ? 1 : 0;
  // Without the dust of binary fractions: 0.9995 of 0.999 is half
  return Number((1 - (1 - actual) / allowed).toFixed(6));
}
