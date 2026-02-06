import React from 'react';
import { Sidebar } from './Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background text-text-primary selection:bg-primary/20 font-sans">
      <Sidebar />
      <main className="ml-64 min-h-screen transition-all duration-300 relative">
        {/* Background ambient effect */}
        <div className="fixed top-0 left-64 right-0 h-64 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none -z-10" />

        <div className="p-8 max-w-[1400px] mx-auto">{children}</div>
      </main>
    </div>
  );
};
