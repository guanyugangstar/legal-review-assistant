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
      className={`bg-surface/80 backdrop-blur-sm rounded-xl shadow-glass border border-white/50 transition-all duration-200 hover:shadow-lg hover:-translate-y-[2px] ${className}`}
    >
      {title && (
        <div className="px-6 py-4 border-b border-gray-100/50">
          <h3 className="text-lg font-heading font-semibold text-primary flex items-center gap-2">
            {title}
          </h3>
        </div>
      )}
      <div className={paddingStyles[padding]}>{children}</div>
    </div>
  );
};
