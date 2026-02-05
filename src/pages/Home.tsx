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

  const { startReview, parseMutation, initialMutation, finalMutation } =
    useReviewFlow();

  const isLoading =
    parseMutation.isPending ||
    initialMutation.isPending ||
    finalMutation.isPending;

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
      <Header
        title="法律文档审查"
        subtitle="上传文档，选择审查类型，开始智能审查"
      />

      <FileUploader selectedFile={file} onFileSelect={setFile} />

      {file && (
        <>
          <UploadConfig
            reviewType={reviewType}
            userRole={userRole}
            onReviewTypeChange={setReviewType}
            onUserRoleChange={setUserRole}
          />
          <div className="flex justify-end">
            <Button
              size="lg"
              onClick={handleStartReview}
              loading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? '审查中...' : '开始审查'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
