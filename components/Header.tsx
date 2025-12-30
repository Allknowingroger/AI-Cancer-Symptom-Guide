
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-200">
      <div className="container mx-auto max-w-4xl flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-primary">
                <path d="M12 2a10 10 0 1 0 10 10" />
                <path d="M12 2a10 10 0 1 0 10 10" />
                <path d="m15 9-6 6" />
                <path d="m9 9 6 6" />
            </svg>
            <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    AI Cancer Symptom Guide
                </h1>
                <p className="text-xs text-text-secondary font-medium uppercase tracking-wider">AI-Powered Informational Tool</p>
            </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
