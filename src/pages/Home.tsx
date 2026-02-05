import React, { useState } from 'react';
import { FileUploader } from '@/components/upload/FileUploader';
import { UploadConfig } from '@/components/upload/UploadConfig';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/common/Button';
import { useReviewFlow } from '@/hooks';
import type { ReviewType, UserRole } from '@/types';

export const Home: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [reviewType, setReviewType] = useState<ReviewType>('contract');
  const [userRole, setUserRole] = useState<UserRole | undefined>();
  const [enableLocalSearch, setEnableLocalSearch] = useState(false);

  const { startReview, parseMutation, initialMutation, finalMutation } = useReviewFlow();

  const isLoading = parseMutation.isPending || initialMutation.isPending || finalMutation.isPending;

  const handleStartReview = () => {
    if (!file) {
      alert('请先上传文件');
      return;
    }
    if (reviewType === 'contract' && !userRole) {
      const confirmed = confirm('未选择角色，是否继续？');
      if (!confirmed) return;
    }
    startReview(file, reviewType, userRole);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Header title="法律文档审查" subtitle="上传文档，选择审查类型，开始智能审查" />

      <FileUploader selectedFile={file} onFileSelect={setFile} />

      <UploadConfig
        reviewType={reviewType}
        userRole={userRole}
        onReviewTypeChange={setReviewType}
        onUserRoleChange={setUserRole}
      />

      <div className="flex items-center mb-6 px-1">
        <input
          id="local-search"
          type="checkbox"
          checked={enableLocalSearch}
          onChange={(e) => setEnableLocalSearch(e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="local-search" className="ml-2 block text-sm text-gray-700">
          本地资料智能搜索 (v2功能预留)
        </label>
      </div>

      <div className="flex justify-end">
        <Button
          size="lg"
          onClick={handleStartReview}
          loading={isLoading}
          disabled={isLoading || !file}
        >
          {isLoading ? '审查中...' : '开始审查'}
        </Button>
      </div>
    </div>
  );
};
