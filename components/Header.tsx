import React from 'react';
import { ChartBarIcon } from './icons/ChartBarIcon';
import { DollarIcon } from './icons/DollarIcon';
import { ClockIcon } from './icons/ClockIcon';

type View = 'dashboard' | 'expenses' | 'time';

interface HeaderProps {
  setView: (view: View) => void;
  activeView: View;
}

const Header: React.FC<HeaderProps> = ({ setView, activeView }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <ChartBarIcon /> },
    { id: 'expenses', label: 'Expenses', icon: <DollarIcon /> },
    { id: 'time', label: 'Time', icon: <ClockIcon /> },
  ];

  const getButtonClass = (view: View) => {
    return `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      activeView === view
        ? 'bg-primary text-text-primary'
        : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
    }`;
  };

  return (
    <header className="bg-surface/80 backdrop-blur-sm sticky top-0 z-40 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-text-primary tracking-tight">Zenith Tracker</h1>
          </div>
          <nav className="flex items-center gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id as View)}
                className={getButtonClass(item.id as View)}
                aria-current={activeView === (item.id as View) ? 'page' : undefined}
              >
                {item.icon}
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;