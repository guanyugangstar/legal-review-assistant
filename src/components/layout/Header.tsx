import React from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-heading font-bold text-primary">{title}</h1>
      {subtitle && <p className="text-text-secondary mt-2 text-lg font-light">{subtitle}</p>}
    </header>
  );
};
