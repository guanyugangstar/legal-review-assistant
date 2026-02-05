import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, title, padding = 'md', className = '' }) => {
  const paddingStyles = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <div
      className={`bg-surface/80 backdrop-blur-sm rounded-xl shadow-glass border border-white/50 ${className}`}
    >
      {title && (
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-heading font-semibold text-text-primary">{title}</h3>
        </div>
      )}
      <div className={paddingStyles[padding]}>{children}</div>
    </div>
  );
};
