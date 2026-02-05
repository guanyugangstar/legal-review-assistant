import * as pdfjsLib from 'pdfjs-dist';
import { ParseError } from '@/types/parser';

// 配置 PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export async function parsePdf(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item) =>
        'str' in item ? (item as { str: string }).str : '',
      );
      text += strings.join(' ') + '\n\n';
    }

    if (!text || text.trim().length === 0) {
      throw new ParseError('PDF 内容为空或无法读取', 'PARSE_FAILED');
    }

    return text;
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError(
      `PDF 文档解析失败: ${error instanceof Error ? error.message : '未知错误'}`,
      'PARSE_FAILED',
    );
  }
}
