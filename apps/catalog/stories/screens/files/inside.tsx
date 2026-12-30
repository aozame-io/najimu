/** @jsxImportSource #jsx */
import { fileKind } from '@najimu/files/preact';
import { Image } from '@najimu/media/preact';
import { XlsxViewer } from '@najimu/office/preact';
import { PdfViewer } from '@najimu/pdf/preact';
import { Card } from '@najimu/ui/preact';

import type { ReactNode } from '#jsx';

import { WORKBOOK } from '../../../../../tests/samples/office/files';
import { REPORT, samplePdf } from '../../../../../tests/samples/samplePdf';
import { ORDER_JSON, STOCK_CSV } from '../../files/data';
import type { Stored } from './data';

import s from './filesApp.module.css';

const PDF = samplePdf(REPORT);

/** What the `viewers` of the preview open. Your app gives the address of the file here. */
export const contentOf = ({ id }: Stored): Blob =>
  new Blob([id === 'stock' ? STOCK_CSV : ORDER_JSON]);

/** What is in a file, for the preview. Your app gives the address of the file here. */
export function insideOf({ name, src }: Stored): ReactNode {
  const kind = fileKind(name);
  if (kind === 'image' && src !== undefined) return <Image src={src} alt={name} />;
  if (kind === 'pdf')
    return <PdfViewer className={s['pdf']} src={PDF} label={name} assets="pdfjs/" />;
  if (name.endsWith('.xlsx'))
    return <XlsxViewer className={s['pdf']} src={WORKBOOK} label={name} />;
  if (name.endsWith('.md'))
    return (
      <Card className={s['text']}>
        <p>The shelves come on Monday. Ben asks the printer about the sign.</p>
        <p>We open on March 6.</p>
      </Card>
    );
  return undefined;
}
