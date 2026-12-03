import { PDFDocument, PDFDict, PDFName } from 'pdf-lib';
import sharp from 'sharp';
import { matchesLeaseType, maxLeaseBytes } from './lease-format';

export async function isReadableLease(bytes: Buffer, type: string): Promise<boolean> {
  if (!bytes.length || bytes.length > maxLeaseBytes || !matchesLeaseType(bytes, type)) return false;
  try {
    if (type === 'application/pdf') {
      if (!/startxref\s+\d+\s+%%EOF\s*$/.test(bytes.subarray(-2048).toString('latin1'))) return false;
      const pdf = await PDFDocument.load(bytes, { throwOnInvalidObject: true, updateMetadata: false });
      if (!pdf.getPageCount() || pdf.getPages().some(page => !page.getWidth() || !page.getHeight())) return false;
      for (const [, object] of pdf.context.enumerateIndirectObjects()) {
        if (object instanceof PDFDict && (object.has(PDFName.of('JS')) || object.has(PDFName.of('EmbeddedFiles'))
          || object.get(PDFName.of('S')) === PDFName.of('Launch'))) return false;
      }
      return true;
    }
    const image = sharp(bytes, { limitInputPixels: 64_000_000, failOn: 'warning' });
    await image.resize({ width: 32, height: 32, fit: 'inside' }).raw().toBuffer();
    return true;
  } catch {
    return false;
  }
}
