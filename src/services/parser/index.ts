import { parseWord } from './word';
import { parsePdf } from './pdf';
import { parseText } from './text';
import { getFileExtension } from '@/utils';
import { FILE_LIMITS } from '@/constants';
import type { FileType, ParseResult } from '@/types/parser';
import { ParseError } from '@/types/parser';

export async function parseDocument(file: File): Promise<ParseResult> {
  // 检查文件大小
  if (file.size > FILE_LIMITS.maxSize) {
    throw new ParseError(
      `文件大小超过限制（最大 ${FILE_LIMITS.maxSize / 1024 / 1024}MB）`,
      'FILE_TOO_LARGE',
    );
  }

  // 检查文件类型
  const ext = getFileExtension(file.name) as FileType;
  if (!FILE_LIMITS.allowedTypes.includes('.' + ext)) {
    throw new ParseError(
      `不支持的文件格式，仅支持: ${FILE_LIMITS.allowedTypes.join('、')}`,
      'UNSUPPORTED_FORMAT',
    );
  }

  let content: string;

  try {
    switch (ext) {
      case 'docx':
        content = await parseWord(file);
        break;
      case 'pdf':
        content = await parsePdf(file);
        break;
      case 'txt':
      case 'md':
        content = await parseText(file);
        break;
      default:
        throw new ParseError('不支持的文件格式', 'UNSUPPORTED_FORMAT');
    }
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError(
      `文档解析失败: ${error instanceof Error ? error.message : '未知错误'}`,
      'PARSE_FAILED',
    );
  }

  return {
    content,
    fileType: ext,
    fileName: file.name,
  };
}

export { ParseError } from '@/types/parser';
export type { ParseResult, FileType } from '@/types/parser';
