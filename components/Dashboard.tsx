import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import AiSuggestions from './AiSuggestions';
import type { Expense, TimeLog } from '../types';
import { ExpenseCategory } from '../types';

interface DashboardProps {
  expenses: Expense[];
  timeLogs: TimeLog[];
}

const COLORS = ['#6366f1', '#06b6d4', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e', '#f97316'];

const Dashboard: React.FC<DashboardProps> = ({ expenses, timeLogs }) => {
  const expenseData = Object.values(ExpenseCategory).map(category => ({
    name: category,
    value: expenses.filter(e => e.category === category).reduce((acc, cur) => acc + cur.amount, 0),
  })).filter(item => item.value > 0);

  const totalSpent = expenses.reduce((acc, e) => acc + e.amount, 0);

  const timeData = timeLogs.map(log => {
      const work = log.workHours;
      const sleep = (new Date(`1970-01-02T${log.sleepTime}Z`).getTime() - new Date(`1970-01-01T${log.wakeTime}Z`).getTime()) / (1000 * 60 * 60);
      const workout = log.workoutDuration / 60;
      const custom = log.customActivities.reduce((acc, act) => {
          const start = new Date(`1970-01-01T${act.startTime}Z`).getTime();
          const end = new Date(`1970-01-01T${act.endTime}Z`).getTime();
          return acc + (end - start) / (1000 * 60 * 60);
      }, 0);
      const other = 24 - work - sleep - workout - custom;
      
      return {
          date: new Date(log.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
          Work: work,
          Sleep: sleep > 0 ? sleep : 24 + sleep, // handle overnight
          Workout: workout,
          'Custom Activities': custom,
          'Leisure/Other': other > 0 ? other : 0,
      };
  });
  
  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-text-primary">Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-surface border border-border p-6 rounded-lg shadow-lg col-span-1 md:col-span-2 lg:col-span-1">
          <h3 className="text-xl font-semibold mb-4">Expense Breakdown</h3>
          {expenseData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={expenseData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-text-secondary">No expense data to display.</p>}
          <p className="text-center mt-4 font-bold text-lg">Total Spent: ₹{totalSpent.toFixed(2)}</p>
        </div>
        
        <div className="bg-surface border border-border p-6 rounded-lg shadow-lg col-span-1 md:col-span-2">
          <h3 className="text-xl font-semibold mb-4">Weekly Time Distribution</h3>
           {timeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af"/>
                <YAxis stroke="#9ca3af" label={{ value: 'Hours', angle: -90, position: 'insideLeft', fill: '#9ca3af' }} />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }} />
                <Legend />
                <Bar dataKey="Work" stackId="a" fill={COLORS[0]} />
                <Bar dataKey="Sleep" stackId="a" fill={COLORS[1]} />
                <Bar dataKey="Workout" stackId="a" fill={COLORS[2]} />
                <Bar dataKey="Custom Activities" stackId="a" fill={COLORS[3]} />
                <Bar dataKey="Leisure/Other" stackId="a" fill={COLORS[4]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-text-secondary">No time log data to display.</p>}
        </div>
      </div>

      <AiSuggestions expenses={expenses} timeLogs={timeLogs} />
    </div>
  );
};

export default Dashboard;
