import React, { useCallback, useRef } from 'react';
import { formatFileSize, isValidFileType } from '@/utils';
import { FILE_LIMITS } from '@/constants';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';

interface FileUploaderProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, selectedFile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      if (!isValidFileType(file.name)) {
        alert(`不支持的文件格式，仅支持: ${FILE_LIMITS.allowedTypes.join('、')}`);
        return;
      }
      if (file.size > FILE_LIMITS.maxSize) {
        alert(`文件大小超过限制（最大 ${FILE_LIMITS.maxSize / 1024 / 1024}MB）`);
        return;
      }
      onFileSelect(file);
    },
    [onFileSelect],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleClearFile = () => {
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="h-full overflow-hidden flex flex-col">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`flex-1 relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 group flex flex-col items-center justify-center ${
          selectedFile
            ? 'border-primary/50 bg-primary/5'
            : 'border-gray-300 hover:border-primary/50 hover:bg-gray-50'
        }`}
      >
        {selectedFile ? (
          <div className="relative z-10 w-full">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-primary"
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
            </div>
            <h3 className="text-lg font-heading font-semibold text-text-primary mb-1 truncate px-4">
              {selectedFile.name}
            </h3>
            <p className="text-sm text-text-secondary mb-6">{formatFileSize(selectedFile.size)}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFile}
              className="hover:bg-white/80"
            >
              更换文件
            </Button>
          </div>
        ) : (
          <div className="relative z-10">
            <div className="w-20 h-20 bg-primary/5 rounded-full mx-auto flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <svg
                className="w-10 h-10 text-primary/60 group-hover:text-primary transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            </div>
            <p className="mb-2 text-xl font-heading font-medium text-text-primary">
              点击或拖拽上传文档
            </p>
            <p className="text-sm text-text-secondary mb-8">
              支持 {FILE_LIMITS.allowedTypes.join('、')} 格式
              <span className="block mt-1 text-xs text-text-muted">
                最大文件大小 {FILE_LIMITS.maxSize / 1024 / 1024}MB
              </span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept={FILE_LIMITS.allowedTypes.join(',')}
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              variant="primary"
              className="px-8"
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
