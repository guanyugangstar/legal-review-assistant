import React, { useCallback, useRef } from 'react';
import { formatFileSize, isValidFileType } from '@/utils';
import { FILE_LIMITS } from '@/constants';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFileSelect,
  selectedFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [onFileSelect]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    if (!isValidFileType(file.name)) {
      alert(`不支持的文件格式，仅支持: ${FILE_LIMITS.allowedTypes.join('、')}`);
      return;
    }
    if (file.size > FILE_LIMITS.maxSize) {
      alert(`文件大小超过限制（最大 ${FILE_LIMITS.maxSize / 1024 / 1024}MB）`);
      return;
    }
    onFileSelect(file);
  };

  const handleClearFile = () => {
    onFileSelect(null as any);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="mb-6">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors"
      >
        {selectedFile ? (
          <div>
            <div className="flex items-center justify-center mb-4">
              <svg
                className="w-12 h-12 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="font-medium text-gray-900">{selectedFile.name}</p>
            <p className="text-sm text-gray-500 mt-1">
              {formatFileSize(selectedFile.size)}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-4"
              onClick={handleClearFile}
            >
              更换文件
            </Button>
          </div>
        ) : (
          <div>
            <svg
              className="mx-auto w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="mt-4 text-lg font-medium text-gray-900">
              拖拽文件到此处，或点击选择
            </p>
            <p className="text-sm text-gray-500 mt-1">
              支持 {FILE_LIMITS.allowedTypes.join('、')} 格式，最大 {FILE_LIMITS.maxSize / 1024 / 1024}MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept={FILE_LIMITS.allowedTypes.join(',')}
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => fileInputRef.current?.click()}
            >
              选择文件
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};
