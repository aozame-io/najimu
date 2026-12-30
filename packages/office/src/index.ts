/**
 * Viewers for Excel and Word files in the look of Najimu, for Preact, React and hono/jsx. One source;
 * `pack.ts` compiles it for each. The files are read here, without another library.
 */
export type { DocxPlace } from './docx/docxPlaces';
export { DocxViewer, type DocxViewerProps } from './docx/docxViewer';
export { OfficeError, type OfficeErrorKind } from './shared/errors';
export type { OfficeSource } from './shared/load';
export { docxFiles, xlsxFiles } from './shared/officeFiles';
export { OfficeStyles, type OfficeStylesProps } from './shared/officeStyles';
export type { OfficeViewerProps } from './shared/viewerFrame';
export type { OfficeOwnWords, OfficeWords } from './words';
export { XlsxViewer, type XlsxViewerProps } from './xlsx/xlsxViewer';
export type { XlsxPlace } from './xlsx/xlsxPlaces';
