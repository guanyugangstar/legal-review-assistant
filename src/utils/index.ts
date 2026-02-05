import { v4 as uuidv4 } from 'uuid';

// 生成唯一 ID
export function generateId(): string {
  return uuidv4();
}

// 格式化文件大小
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// 格式化时间
export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('zh-CN');
}

// 获取文件扩展名
export function getFileExtension(fileName: string): string {
  return fileName.slice(((fileName.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
}

// 验证文件类型
export function isValidFileType(fileName: string): boolean {
  const ext = getFileExtension(fileName);
  return ['docx', 'pdf', 'txt', 'md'].includes(ext);
}
