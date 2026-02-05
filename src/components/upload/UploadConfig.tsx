import React from 'react';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Select } from '@/components/common/Select';
import { ParameterSlider } from '@/components/settings/ParameterSlider';
import { useConfigStore } from '@/stores';
import { PARAMETER_PRESETS, ParameterPresetType } from '@/constants';
import type { ModelProvider } from '@/types';

interface UploadConfigProps {
  onReset?: () => void;
}

export const UploadConfig: React.FC<UploadConfigProps> = ({ onReset }) => {
  const { initialConfig, finalConfig, setInitialConfig, setFinalConfig } = useConfigStore();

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
      topP: preset.topP,
    });

    // Apply to final config
    setFinalConfig({
      ...finalConfig,
      temperature: preset.temperature,
      topP: preset.topP,
    });
  };

  const renderGlobalPresets = () => (
    <div className="flex gap-2 mb-4 bg-gray-50/50 p-3 rounded-lg border border-gray-100">
      <span className="text-sm font-medium text-text-secondary self-center mr-2">全局预设:</span>
      {Object.entries(PARAMETER_PRESETS).map(([key, preset]) => (
        <Button
          key={key}
          variant="secondary"
          onClick={() => applyGlobalPreset(key as ParameterPresetType)}
          size="sm"
          className="text-xs py-1 px-2 h-auto"
        >
          {preset.label}
        </Button>
      ))}
    </div>
  );

  return (
    <Card className="h-full">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-lg font-heading font-semibold text-text-primary">模型配置</h2>
        {onReset && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-text-muted hover:text-red-500 h-8 text-xs"
          >
            重置配置
          </Button>
        )}
      </div>

      {renderGlobalPresets()}

      <div className="grid grid-cols-1 gap-6">
        {/* Initial Review Config */}
        <div className="bg-white/50 p-4 rounded-lg border border-gray-100/50">
          <h3 className="text-sm font-heading font-semibold text-primary mb-4 flex items-center gap-2">
            <span className="w-1 h-3 bg-primary rounded-full"></span>
            初审配置 (Initial)
          </h3>
          <div className="space-y-4">
            <Select
              label="模型选择"
              options={modelOptions}
              value={initialConfig.provider}
              onChange={(v) => setInitialConfig({ ...initialConfig, provider: v as ModelProvider })}
            />
            <div className="grid grid-cols-2 gap-4">
              <ParameterSlider
                label="随机性"
                value={initialConfig.temperature}
                min={0}
                max={2}
                step={0.1}
                onChange={(v) => setInitialConfig({ ...initialConfig, temperature: v })}
              />
              <ParameterSlider
                label="核采样"
                value={initialConfig.topP}
                min={0}
                max={1}
                step={0.1}
                onChange={(v) => setInitialConfig({ ...initialConfig, topP: v })}
              />
            </div>
          </div>
        </div>

        {/* Final Review Config */}
        <div className="bg-white/50 p-4 rounded-lg border border-gray-100/50">
          <h3 className="text-sm font-heading font-semibold text-primary mb-4 flex items-center gap-2">
            <span className="w-1 h-3 bg-primary rounded-full"></span>
            复审配置 (Final)
          </h3>
          <div className="space-y-4">
            <Select
              label="模型选择"
              options={modelOptions}
              value={finalConfig.provider}
              onChange={(v) => setFinalConfig({ ...finalConfig, provider: v as ModelProvider })}
            />
            <div className="grid grid-cols-2 gap-4">
              <ParameterSlider
                label="随机性"
                value={finalConfig.temperature}
                min={0}
                max={2}
                step={0.1}
                onChange={(v) => setFinalConfig({ ...finalConfig, temperature: v })}
              />
              <ParameterSlider
                label="核采样"
                value={finalConfig.topP}
                min={0}
                max={1}
                step={0.1}
                onChange={(v) => setFinalConfig({ ...finalConfig, topP: v })}
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
