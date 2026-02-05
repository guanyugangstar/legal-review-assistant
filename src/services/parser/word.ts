import mammoth from 'mammoth';
import { ParseError } from '@/types/parser';

export async function parseWord(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    if (!result.value || result.value.trim().length === 0) {
      throw new ParseError('文档内容为空或无法读取', 'PARSE_FAILED');
    }
    
    return result.value;
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError(
      `Word 文档解析失败: ${error instanceof Error ? error.message : '未知错误'}`,
      'PARSE_FAILED'
    );
  }
}
