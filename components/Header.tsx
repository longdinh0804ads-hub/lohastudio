
import React from 'react';
import { Logo } from './Logo';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10 border-b border-gray-700">
      <div className="container mx-auto px-4 lg:px-8 py-3 flex items-center gap-4">
        <Logo />
        <h1 className="text-3xl font-extrabold tracking-tight">
          <span className="text-white">Loha</span>
          <span className="text-purple-400"> Studio Pro</span>
        </h1>
      </div>
    </header>
  );
};
    