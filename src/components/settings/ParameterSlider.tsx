import React from 'react';

interface ParameterSliderProps {
  label: string;
  description?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  className?: string;
}

export const ParameterSlider: React.FC<ParameterSliderProps> = ({
  label,
  description,
  value,
  min,
  max,
  step,
  onChange,
  className = '',
}) => {
  return (
    <div className={className}>
      <div className="flex justify-between mb-1">
        <label className="block text-sm font-medium text-text-secondary">{label}</label>
        <span className="text-sm font-mono text-primary font-medium bg-primary/5 px-2 py-0.5 rounded">
          {value}
        </span>
      </div>
      {description && <p className="text-xs text-text-muted mb-3">{description}</p>}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary-light transition-colors"
      />
    </div>
  );
};
