/** The day of the last change of each file: `forms.md` → `2026-12-29`. Empty without git. */
export async function changedDays(folder: string): Promise<Map<string, string>> {
  const { stdout } = await Bun.$`git log --format=%x00%cs --name-only --relative -- .`
    .cwd(folder)
    .quiet()
    .nothrow();
  const days = new Map<string, string>();
  stdout
    .toString()
    .split('\0')
    .forEach((commit) => {
      const [day = '', ...files] = commit.split('\n').filter((line) => line !== '');
      files
        .filter((file) => !days.has(file))
        .forEach((file) => {
          days.set(file, day);
        });
    });
  return days;
}
