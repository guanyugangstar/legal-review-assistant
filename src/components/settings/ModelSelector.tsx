import React from 'react';
import { Select } from '@/components/common/Select';
import type { ModelProvider } from '@/types';

interface ModelSelectorProps {
  label: string;
  provider: ModelProvider;
  onProviderChange: (provider: ModelProvider) => void;
  className?: string;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  label,
  provider,
  onProviderChange,
  className = '',
}) => {
  const options = [
    { value: 'deepseek', label: 'DeepSeek（推理能力强）' },
    { value: 'qwen', label: 'Qwen（综合均衡）' },
  ];

  return (
    <div className={className}>
      <Select
        label={label}
        options={options}
        value={provider}
        onChange={(v) => onProviderChange(v as ModelProvider)}
      />
    </div>
  );
};
