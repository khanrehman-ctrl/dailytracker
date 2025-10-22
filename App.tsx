import React, { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ExpenseTracker from './components/ExpenseTracker';
import TimeTracker from './components/TimeTracker';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Expense, TimeLog, MerchantReasonMap } from './types';

type View = 'dashboard' | 'expenses' | 'time';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', []);
  const [timeLogs, setTimeLogs] = useLocalStorage<TimeLog[]>('timeLogs', []);
  const [merchantReasons, setMerchantReasons] = useLocalStorage<MerchantReasonMap>('merchantReasons', {});

  const renderView = () => {
    switch (view) {
      case 'expenses':
        return <ExpenseTracker expenses={expenses} setExpenses={setExpenses} merchantReasons={merchantReasons} setMerchantReasons={setMerchantReasons} />;
      case 'time':
        return <TimeTracker timeLogs={timeLogs} setTimeLogs={setTimeLogs} setExpenses={setExpenses} />;
      case 'dashboard':
      default:
        return <Dashboard expenses={expenses} timeLogs={timeLogs} />;
    }
  };

  return (
    <div className="min-h-screen font-sans">
      <Header setView={setView} activeView={view} />
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {renderView()}
      </main>
    </div>
  );
};

export default App;