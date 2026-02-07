import React, { useState } from 'react';
import { FileUploader } from '@/components/upload/FileUploader';
import { UploadConfig } from '@/components/upload/UploadConfig';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Select } from '@/components/common/Select';
import { useReviewFlow } from '@/hooks';
import { useConfigStore } from '@/stores';
import type { ReviewType, UserRole } from '@/types';

export const Home: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [reviewType, setReviewType] = useState<ReviewType>('contract');
  const [userRole, setUserRole] = useState<UserRole | undefined>();

  const { resetConfig } = useConfigStore();
  const { startReview, parseMutation, initialMutation, finalMutation } = useReviewFlow();

  const isLoading = parseMutation.isPending || initialMutation.isPending || finalMutation.isPending;

  const handleStartReview = () => {
    if (!file) {
      showErrorToast('请先上传文件');
      return;
    }
    if (reviewType === 'contract' && !userRole) {
      const confirmed = confirm('未选择角色，是否继续？');
      if (!confirmed) return;
    }
    
    // 检查 API Key 配置
    const deepseekKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
    const qwenKey = import.meta.env.VITE_QWEN_API_KEY;
    
    if (!deepseekKey && !qwenKey) {
      showErrorToast('未配置 API Key，请在 .env.local 中配置 VITE_DEEPSEEK_API_KEY 或 VITE_QWEN_API_KEY');
      return;
    }
    
    startReview(file, reviewType, userRole);
  };

  const showErrorToast = (message: string) => {
    // 简单的错误提示实现
    alert(message);
  };

  const handleReset = () => {
    resetConfig();
    setReviewType('contract');
    setUserRole(undefined);
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col max-w-7xl mx-auto">
      <div className="flex-none mb-6">
        <Header title="法律文档审查" subtitle="上传文档，选择审查类型，开始智能审查" />
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6">
        {/* Left Column: Upload & Context (Major Functionality - 66%) */}
        <div className="lg:col-span-8 flex flex-col gap-6 h-full overflow-hidden">
          {/* File Uploader - Flexible height */}
          <div className="flex-1 min-h-0">
            <FileUploader selectedFile={file} onFileSelect={setFile} />
          </div>

          {/* Basic Config Card - Moved from right column */}
          <Card className="flex-none">
            <h3 className="text-md font-heading font-semibold text-text-primary mb-4">基本信息</h3>
            <div className="space-y-4">
              <Select
                label="审查类型"
                options={[
                  { value: 'contract', label: '合同审查' },
                  { value: 'policy', label: '政策审查' },
                ]}
                value={reviewType}
                onChange={(v) => setReviewType(v as ReviewType)}
              />

              {reviewType === 'contract' && (
                <div className="animate-fadeIn">
                  <Select
                    label="您的角色（可选）"
                    options={[
                      { value: '', label: '未指定' },
                      { value: 'party-a', label: '甲方' },
                      { value: 'party-b', label: '乙方' },
                      { value: 'party-c', label: '丙方' },
                    ]}
                    value={userRole || ''}
                    onChange={(v) => setUserRole(v ? (v as UserRole) : undefined)}
                  />
                </div>
              )}

              <div className="pt-4 mt-2 flex items-center justify-center border-t border-gray-100">
                <Button
                  size="md"
                  onClick={handleStartReview}
                  loading={isLoading}
                  disabled={isLoading || !file}
                  className="px-8 w-1/4 min-w-[200px] shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
                >
                  {isLoading ? '智能审查中...' : '开始审查'}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Settings (Minor Config - 33%) */}
        <div className="lg:col-span-4 h-full min-h-0 flex flex-col gap-6">
          <div className="flex-1 min-h-0">
            <UploadConfig onReset={handleReset} />
          </div>
        </div>
      </div>
    </div>
  );
};
