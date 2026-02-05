// 文件类型
export type FileType = 'docx' | 'pdf' | 'txt' | 'md';

// 解析结果
export interface ParseResult {
  content: string;
  fileType: FileType;
  fileName: string;
}

// 解析错误
export class ParseError extends Error {
  constructor(
    message: string,
    public code: 'FILE_TOO_LARGE' | 'UNSUPPORTED_FORMAT' | 'PARSE_FAILED',
  ) {
    super(message);
    this.name = 'ParseError';
  }
}
