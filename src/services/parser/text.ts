import { ParseError } from '@/types/parser';

export async function parseText(file: File): Promise<string> {
  try {
    const text = await file.text();
    
    if (!text || text.trim().length === 0) {
      throw new ParseError('文本文件内容为空', 'PARSE_FAILED');
    }
    
    return text;
  } catch (error) {
    if (error instanceof ParseError) throw error;
    throw new ParseError(
      `文本文件解析失败: ${error instanceof Error ? error.message : '未知错误'}`,
      'PARSE_FAILED'
    );
  }
}
