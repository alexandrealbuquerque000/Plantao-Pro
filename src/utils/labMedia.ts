import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker } from 'tesseract.js';
import { reconstructPdfLinesFromItems } from './labTranscriber';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function extractTextFromPdfBuffer(buffer: ArrayBuffer): Promise<string> {
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  const pageBlocks: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const rawItems = content.items
      .filter((item) => {
        return (
          typeof item === 'object' &&
          item !== null &&
          'str' in item &&
          'transform' in item &&
          Array.isArray(item.transform)
        );
      })
      .map((item) => {
        const textItem = item as {
          str: string;
          transform: number[];
          width?: number;
        };
        return {
          str: textItem.str,
          x: textItem.transform[4] ?? 0,
          y: textItem.transform[5] ?? 0,
          width: textItem.width ?? 0,
        };
      });

    const lines = reconstructPdfLinesFromItems(rawItems);
    if (lines.length > 0) {
      pageBlocks.push(lines.join('\n'));
    }
  }

  return pageBlocks.join('\n\n');
}

export async function blobToBase64DataUrl(
  blob: Blob
): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve({
          base64: reader.result,
          mimeType: blob.type || 'image/png',
        });
      } else {
        reject(new Error('Falha ao ler imagem em memória.'));
      }
    };
    reader.onerror = () => reject(new Error('Falha ao ler imagem em memória.'));
    reader.readAsDataURL(blob);
  });
}

export async function preprocessImageForOcr(blob: Blob): Promise<string> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Imagem inválida para leitura OCR.'));
      el.src = objectUrl;
    });

    // Alvo de largura p/ o OCR enxergar dígito e separador de milhar:
    // amplia print pequeno e reduz foto gigante (lenta e ruidosa).
    const targetWidth = 2000;
    const scale =
      img.naturalWidth > 0
        ? Math.min(3, Math.max(0.6, targetWidth / img.naturalWidth))
        : 1;

    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return objectUrl;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    // Convert to high-contrast grayscale to sharpen printed laboratory numbers
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const contrast = 1.35;
    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const contrasted = Math.max(0, Math.min(255, (gray - 128) * contrast + 128));
      data[i] = contrasted;
      data[i + 1] = contrasted;
      data[i + 2] = contrasted;
    }
    ctx.putImageData(imageData, 0, 0);

    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function runLocalOcr(
  blob: Blob,
  onProgress: (pct: number, statusText: string) => void
): Promise<string> {
  onProgress(5, 'Otimizando contraste da imagem...');
  const processedDataUrl = await preprocessImageForOcr(blob);

  const worker = await createWorker('por', 1, {
    logger: (m) => {
      if (typeof m.progress === 'number') {
        const pct = Math.min(99, Math.max(10, Math.round(m.progress * 100)));
        const label =
          m.status === 'recognizing text'
            ? 'Lendo exames via OCR local...'
            : 'Carregando modelo OCR (por)...';
        onProgress(pct, label);
      }
    },
  });

  try {
    // Bloco uniforme de texto (tabela de exame) preservando espaços entre
    // colunas: ajuda a não colar resultado com faixa de referência.
    await worker.setParameters({
      tessedit_pageseg_mode: '6' as never,
      preserve_interword_spaces: '1',
    });
    const result = await worker.recognize(processedDataUrl);
    onProgress(100, 'Leitura OCR concluída');
    return result.data.text || '';
  } finally {
    await worker.terminate();
  }
}
