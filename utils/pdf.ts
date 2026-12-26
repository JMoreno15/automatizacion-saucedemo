import { readFile } from 'node:fs/promises';
import { PDFParse } from 'pdf-parse';

export async function leerPdf(ruta: string) {
  const bytes = await readFile(ruta);
  const firma = bytes.subarray(0, 5).toString();
  const tamano = bytes.length;
  const lector = new PDFParse({ data: new Uint8Array(bytes) });
  try {
    const { text } = await lector.getText();
    return { firma, tamano, texto: text.replace(/\s+/g, ' ') };
  } finally {
    await lector.destroy();
  }
}
