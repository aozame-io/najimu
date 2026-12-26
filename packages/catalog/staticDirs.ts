/** The files that the stories open. `root` is the way from the config to the root of the repository. */
export const staticDirs = (root: string): { from: string; to: string }[] => [
  // What pdf.js needs to read a file whose fonts are not inside it: the PDF viewer's stories point to them
  ...['cmaps', 'standard_fonts'].map((name) => ({
    from: `${root}/node_modules/pdfjs-dist/${name}`,
    to: `/pdfjs/${name}`,
  })),
  // For the font viewer: Geist, with its weights from 400 to 700
  { from: `${root}/tests/samples/fonts`, to: '/fonts' },
];
