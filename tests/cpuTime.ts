/**
 * How long the work itself took: the processor time of this process in milliseconds. Beside the other
 * tests, and in CI, a clock on the wall also counts the time in which this process did not get its turn.
 */
export function cpuTime(): () => number {
  const from = process.cpuUsage();
  return () => {
    const { user, system } = process.cpuUsage(from);
    return (user + system) / 1000;
  };
}
