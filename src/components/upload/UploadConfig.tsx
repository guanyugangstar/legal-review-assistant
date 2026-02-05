import React from 'react';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Select } from '@/components/common/Select';
import { ParameterSlider } from '@/components/settings/ParameterSlider';
import { useConfigStore } from '@/stores';
import { PARAMETER_PRESETS, ParameterPresetType } from '@/constants';
import type { ReviewType, UserRole, ModelProvider } from '@/types';

interface UploadConfigProps {
  reviewType: ReviewType;
  userRole: UserRole | undefined;
  onReviewTypeChange: (type: ReviewType) => void;
  onUserRoleChange: (role: UserRole | undefined) => void;
}

export const UploadConfig: React.FC<UploadConfigProps> = ({
  reviewType,
  userRole,
  onReviewTypeChange,
  onUserRoleChange,
}) => {
  const { initialConfig, finalConfig, setInitialConfig, setFinalConfig, resetConfig } =
    useConfigStore();

  const modelOptions = [
    { value: 'deepseek', label: 'DeepSeek（推理能力强）' },
    { value: 'qwen', label: 'Qwen（综合均衡）' },
  ];

  const applyGlobalPreset = (presetKey: ParameterPresetType) => {
    const preset = PARAMETER_PRESETS[presetKey];
    
    // Apply to initial config
    setInitialConfig({
      ...initialConfig,
      temperature: preset.temperature,
      topP: preset.topP
    });

    // Apply to final config
    setFinalConfig({
      ...finalConfig,
      temperature: preset.temperature,
      topP: preset.topP
    });
  };

  const handleReset = () => {
    // Reset store config
    resetConfig();
    // Reset local props
    onReviewTypeChange('contract');
    onUserRoleChange(undefined);
  };

  const renderGlobalPresets = () => (
    <div className="flex gap-2 mb-6">
      <span className="text-sm font-medium text-gray-700 self-center mr-2">全局预设:</span>
      {Object.entries(PARAMETER_PRESETS).map(([key, preset]) => (
        <Button 
          key={key} 
          variant="secondary" 
          onClick={() => applyGlobalPreset(key as ParameterPresetType)}
          size="sm"
          className="text-xs"
        >
          {preset.label}
        </Button>
      ))}
    </div>
  );

  return (
    <Card className="mb-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-lg font-semibold text-gray-900">审查配置</h2>
        <Button variant="secondary" size="sm" onClick={handleReset}>
          重置配置
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Select
          label="审查类型"
          options={[
            { value: 'contract', label: '合同审查' },
            { value: 'policy', label: '政策审查' },
          ]}
          value={reviewType}
          onChange={(v) => onReviewTypeChange(v as ReviewType)}
        />

        {reviewType === 'contract' && (
          <Select
            label="您的角色（可选）"
            options={[
              { value: '', label: '未指定' },
              { value: 'party-a', label: '甲方' },
              { value: 'party-b', label: '乙方' },
              { value: 'party-c', label: '丙方' },
            ]}
            value={userRole || ''}
            onChange={(v) => onUserRoleChange(v ? (v as UserRole) : undefined)}
          />
        )}
      </div>

      <div className="border-t border-gray-200 my-6"></div>

      {renderGlobalPresets()}

      <h3 className="text-md font-semibold text-gray-800 mb-4">初审配置 (Initial Review)</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <Select
            label="初审模型"
            options={modelOptions}
            value={initialConfig.provider}
            onChange={(v) => setInitialConfig({ ...initialConfig, provider: v as ModelProvider })}
          />
        </div>
        <div className="space-y-4">
          <ParameterSlider
            label="Temperature (随机性)"
            description="控制输出随机性：低值更保守，高值更创新"
            value={initialConfig.temperature}
            min={0}
            max={2}
            step={0.1}
            onChange={(v) => setInitialConfig({ ...initialConfig, temperature: v })}
          />
          <ParameterSlider
            label="Top P (核采样)"
            description="控制输出多样性：低值更专注，高值更发散"
            value={initialConfig.topP}
            min={0}
            max={1}
            step={0.1}
            onChange={(v) => setInitialConfig({ ...initialConfig, topP: v })}
          />
        </div>
      </div>

      <div className="border-t border-gray-200 my-6"></div>

      <h3 className="text-md font-semibold text-gray-800 mb-4">复审配置 (Final Review)</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Select
            label="复审模型"
            options={modelOptions}
            value={finalConfig.provider}
            onChange={(v) => setFinalConfig({ ...finalConfig, provider: v as ModelProvider })}
          />
        </div>
        <div className="space-y-4">
          <ParameterSlider
            label="Temperature (随机性)"
            description="控制输出随机性：低值更保守，高值更创新"
            value={finalConfig.temperature}
            min={0}
            max={2}
            step={0.1}
            onChange={(v) => setFinalConfig({ ...finalConfig, temperature: v })}
          />
          <ParameterSlider
            label="Top P (核采样)"
            description="控制输出多样性：低值更专注，高值更发散"
            value={finalConfig.topP}
            min={0}
            max={1}
            step={0.1}
            onChange={(v) => setFinalConfig({ ...finalConfig, topP: v })}
          />
        </div>
      </div>
    </Card>
  );
};
