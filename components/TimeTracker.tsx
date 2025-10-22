import React, { useState, useMemo } from 'react';
import type { TimeLog, CustomActivity, Meal, Expense } from '../types';
import { ExpenseCategory } from '../types';

// Using a single, more robust form component for both modal (editing old) and inline (today's log)
interface TimeLogFormProps {
    logData: Omit<TimeLog, 'id'>;
    onSave: (log: Omit<TimeLog, 'id'>) => void;
    onCancel?: () => void; // Optional: only for modal
    isTodayLog?: boolean;
}

const TimeLogForm: React.FC<TimeLogFormProps> = ({ logData, onSave, onCancel, isTodayLog = false }) => {
    const [log, setLog] = useState(logData);

    const [newActivityName, setNewActivityName] = useState('');
    const [newActivityStart, setNewActivityStart] = useState('');

    const handleInputChange = (field: keyof TimeLog, value: any) => {
        setLog(prev => ({ ...prev, [field]: value }));
    };
    
    const handleMealChange = (index: number, time: string) => {
        const newMeals = [...log.meals];
        newMeals[index] = { ...newMeals[index], time };
        setLog(prev => ({...prev, meals: newMeals}));
    };

    const handleAddActivity = () => {
        if (!newActivityName || !newActivityStart) return;
        const newActivities = [...log.customActivities, {id: Date.now().toString(), name: newActivityName, startTime: newActivityStart, endTime: ''}];
        setLog(prev => ({...prev, customActivities: newActivities}));
        setNewActivityName('');
        setNewActivityStart('');
    };

    const handleStopTimer = (id: string) => {
        const newActivities = log.customActivities.map(act => act.id === id ? {...act, endTime: new Date().toLocaleTimeString('en-US', {hour12: false, hour: '2-digit', minute: '2-digit'})} : act);
        setLog(prev => ({...prev, customActivities: newActivities}));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(log);
    };

    const formContent = (
      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {!isTodayLog && <input type="date" value={log.date} onChange={e => handleInputChange('date', e.target.value)} required className="w-full bg-surface-hover border border-border rounded-md p-2" />}
          
          <h4 className="font-semibold mt-4 mb-2 border-t border-border pt-4">Core Log</h4>
          <div className="grid grid-cols-2 gap-4">
              <div><label className="text-text-secondary">Wake Time</label><input type="time" value={log.wakeTime} onChange={e => handleInputChange('wakeTime', e.target.value)} required className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
              <div><label className="text-text-secondary">Sleep Time</label><input type="time" value={log.sleepTime} onChange={e => handleInputChange('sleepTime', e.target.value)} required className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
          </div>
          <div className="flex items-center gap-4 pt-2">
              <label className="flex items-center gap-2"><input type="checkbox" checked={log.didWorkout} onChange={e => handleInputChange('didWorkout', e.target.checked)} className="mr-2" /> Did workout?</label>
              {log.didWorkout && <input type="number" value={log.workoutDuration} onChange={e => handleInputChange('workoutDuration', parseInt(e.target.value))} className="w-24 bg-surface-hover border border-border rounded-md p-2" placeholder="Mins" />}
              <label className="flex items-center gap-2"><input type="checkbox" checked={log.tookMedicine} onChange={e => handleInputChange('tookMedicine', e.target.checked)} className="mr-2" /> Took medicine?</label>
          </div>

          <h4 className="font-semibold mt-4 mb-2 border-t border-border pt-4">Work Log</h4>
          <div className="flex items-center gap-4 p-2 bg-surface-hover rounded-md">
            <label className="text-text-secondary">Work Location:</label>
            <button type="button" onClick={() => handleInputChange('workLocation', 'office')} className={`px-3 py-1 rounded-md text-xs ${log.workLocation === 'office' ? 'bg-primary text-white' : 'bg-border'}`}>Office</button>
            <button type="button" onClick={() => handleInputChange('workLocation', 'home')} className={`px-3 py-1 rounded-md text-xs ${log.workLocation === 'home' ? 'bg-primary text-white' : 'bg-border'}`}>Home</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
              {log.workLocation === 'office' ? (
                <>
                  <div><label className="text-text-secondary">Leave Home</label><input type="time" value={log.leaveHomeTime} onChange={e => handleInputChange('leaveHomeTime', e.target.value)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
                  <div><label className="text-text-secondary">Reach Office</label><input type="time" value={log.reachOfficeTime} onChange={e => handleInputChange('reachOfficeTime', e.target.value)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
                  <div><label className="text-text-secondary">Leave Office</label><input type="time" value={log.leaveOfficeTime} onChange={e => handleInputChange('leaveOfficeTime', e.target.value)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
                  <div><label className="text-text-secondary">Reach Home</label><input type="time" value={log.reachHomeTime} onChange={e => handleInputChange('reachHomeTime', e.target.value)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
                </>
              ) : (
                <div><label className="text-text-secondary">Start Work</label><input type="time" value={log.startWorkTime} onChange={e => handleInputChange('startWorkTime', e.target.value)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
              )}
              <div><label className="text-text-secondary">Work Hours</label><input type="number" value={log.workHours} onChange={e => handleInputChange('workHours', parseInt(e.target.value))} required className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
          </div>

          <h4 className="font-semibold mt-4 mb-2 border-t border-border pt-4">Meals & Quick Expenses</h4>
           <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
            {log.meals.map((meal, index) => (
               <div key={index}><label className="text-text-secondary">{meal.name}</label><input type="time" value={meal.time} onChange={e => handleMealChange(index, e.target.value)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4">
              <div><label className="text-text-secondary">Travel Cost (₹)</label><input type="number" placeholder="e.g., 150" value={log.travelCost || ''} onChange={e => handleInputChange('travelCost', e.target.value ? parseFloat(e.target.value): undefined)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
              <div><label className="text-text-secondary">Food Cost (₹)</label><input type="number" placeholder="e.g., 300" value={log.foodCost || ''} onChange={e => handleInputChange('foodCost', e.target.value ? parseFloat(e.target.value): undefined)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
              <div><label className="text-text-secondary">Vices Cost (₹)</label><input type="number" placeholder="e.g., 200" value={log.cigaretteCost || ''} onChange={e => handleInputChange('cigaretteCost', e.target.value ? parseFloat(e.target.value) : undefined)} className="w-full bg-surface-hover border border-border rounded-md p-2" /></div>
          </div>

          <div className="border-t border-border pt-4">
              <h4 className="font-semibold mb-2">Custom Activities</h4>
              <div className="flex gap-2 mb-2">
                 <input type="text" placeholder="Activity Name" value={newActivityName} onChange={e => setNewActivityName(e.target.value)} className="w-full bg-surface-hover border border-border rounded-md p-2" />
                 <input type="time" value={newActivityStart} onChange={e => setNewActivityStart(e.target.value)} className="bg-surface-hover border border-border rounded-md p-2" />
                 <button type="button" onClick={handleAddActivity} className="bg-primary hover:bg-primary-hover text-white font-bold p-2 rounded-md">Start</button>
              </div>
              <ul className="space-y-2">
                  {log.customActivities.map(act => (
                      <li key={act.id} className="bg-surface-hover p-2 rounded-md flex justify-between items-center">
                          <span>{act.name} (Started: {act.startTime})</span>
                          {act.endTime ? <span>Ended: {act.endTime}</span> : <button type="button" onClick={() => handleStopTimer(act.id)} className="bg-danger/80 hover:bg-danger text-white p-1 rounded-md text-xs">Stop</button>}
                      </li>
                  ))}
              </ul>
          </div>

          <div className="flex justify-end gap-4 pt-4">
              {onCancel && <button type="button" onClick={onCancel} className="bg-surface-hover hover:bg-border text-text-primary font-bold py-2 px-4 rounded-md">Cancel</button>}
              <button type="submit" className="bg-primary hover:bg-primary-hover text-text-primary font-bold py-2 px-4 rounded-md">Save Log</button>
          </div>
      </form>
    );

    if (isTodayLog) {
        return <div className="bg-surface border border-border p-4 sm:p-6 rounded-lg shadow-lg">{formContent}</div>;
    }
    
    return (
        <div className="fixed inset-0 bg-background-end bg-opacity-80 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="bg-surface border border-border p-6 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold mb-4">Edit Daily Log</h3>
                {formContent}
            </div>
        </div>
    );
};


interface TimeTrackerProps {
    timeLogs: TimeLog[];
    setTimeLogs: React.Dispatch<React.SetStateAction<TimeLog[]>>;
    setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
}

const TimeTracker: React.FC<TimeTrackerProps> = ({ timeLogs, setTimeLogs, setExpenses }) => {
    const [logToEditInModal, setLogToEditInModal] = useState<TimeLog | null>(null);

    const todayString = new Date().toISOString().split('T')[0];
    const defaultMeals: Meal[] = [
        { name: 'Breakfast', time: '' },
        { name: 'Mid-Morning Snack', time: '' },
        { name: 'Lunch', time: '' },
        { name: 'Evening Snack', time: '' },
        { name: 'Dinner', time: '' },
    ];
    
    const todayLog = useMemo(() => {
        // FIX: Explicitly typing the fallback log object resolves the type inference
        // error for `workLocation` which was inferred as `string` instead of `'home' | 'office'`.
        const fallbackLog: Omit<TimeLog, 'id'> = {
            date: todayString,
            wakeTime: '07:00',
            sleepTime: '23:00',
            didWorkout: false,
            workoutDuration: 30,
            tookMedicine: false,
            meals: defaultMeals,
            workHours: 8,
            customActivities: [],
            workLocation: 'office',
        };
        return timeLogs.find(l => l.date === todayString) || fallbackLog;
    }, [timeLogs, todayString, defaultMeals]);

    const handleSaveLog = (logData: Omit<TimeLog, 'id'>) => {
        const existingLog = timeLogs.find(l => l.date === logData.date);

        if (existingLog) {
            setTimeLogs(prev => prev.map(l => l.id === existingLog.id ? { ...existingLog, ...logData } : l));
        } else {
            setTimeLogs(prev => [{ id: new Date().toISOString(), ...logData }, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        }

        // Debounced or careful expense creation logic could go here.
        // For simplicity, we create/update expenses on every save.
        // A more complex implementation would avoid duplicating expenses.
        const newExpenses: Omit<Expense, 'id'>[] = [];
        if (logData.travelCost && logData.travelCost > 0) {
            newExpenses.push({
                date: logData.date,
                merchant: logData.travelDestination || 'Travel',
                amount: logData.travelCost,
                category: ExpenseCategory.Transport,
                reason: `Daily commute to ${logData.travelDestination || 'destination'}`
            });
        }
        if (logData.foodCost && logData.foodCost > 0) {
            newExpenses.push({
                date: logData.date,
                merchant: 'Daily Meals',
                amount: logData.foodCost,
                category: ExpenseCategory.Food,
                reason: 'Food expenses for the day'
            });
        }
        if (logData.cigaretteCost && logData.cigaretteCost > 0) {
            newExpenses.push({
                date: logData.date,
                merchant: 'Vices',
                amount: logData.cigaretteCost,
                category: ExpenseCategory.TobaccoVices,
                reason: 'Vices/tobacco expenses for the day'
            });
        }
        
        if (newExpenses.length > 0) {
             // A simple approach: remove old auto-generated expenses for this day and add new ones
            setExpenses(prev => {
                const otherExpenses = prev.filter(exp => exp.date !== logData.date || !exp.reason.startsWith('Daily') && !exp.reason.startsWith('Vices'));
                const generatedExpenses = newExpenses.map(exp => ({ id: Date.now().toString() + Math.random(), ...exp }));
                return [...otherExpenses, ...generatedExpenses];
            });
        }

        if (logToEditInModal) setLogToEditInModal(null); // Close modal if open
    };
    
    const pastLogs = timeLogs.filter(l => l.date !== todayString);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-text-primary">Time Tracker</h2>
            </div>

            <div>
                <h3 className="text-2xl font-bold text-primary mb-4">Today's Log ({new Date(todayString).toDateString()})</h3>
                <TimeLogForm logData={todayLog} onSave={handleSaveLog} isTodayLog={true} />
            </div>

            {logToEditInModal && <TimeLogForm logData={logToEditInModal} onSave={handleSaveLog} onCancel={() => setLogToEditInModal(null)} />}
            
            {pastLogs.length > 0 && (
                <div className="space-y-4 pt-8 border-t border-border">
                    <h3 className="text-2xl font-bold text-text-primary">Past Logs</h3>
                    {pastLogs.map(log => (
                        <div key={log.id} onClick={() => setLogToEditInModal(log)} className="bg-surface p-4 rounded-lg shadow-lg cursor-pointer hover:bg-surface-hover border border-border transition-colors">
                            <h3 className="font-bold text-lg text-primary">{new Date(log.date).toDateString()}</h3>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2 text-sm">
                                <p><strong>Wake:</strong> {log.wakeTime}</p>
                                <p><strong>Sleep:</strong> {log.sleepTime}</p>
                                <p><strong>Work:</strong> {log.workHours}h ({log.workLocation || 'N/A'})</p>
                                <p><strong>Workout:</strong> {log.didWorkout ? `${log.workoutDuration}m` : 'No'}</p>
                            </div>
                             {(log.travelCost || log.foodCost || log.cigaretteCost) && (
                                 <div className="border-t border-border mt-3 pt-3 text-xs text-text-secondary grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {log.travelCost && <p><strong>Travel Cost:</strong> ₹{log.travelCost}</p>}
                                    {log.foodCost && <p><strong>Food Cost:</strong> ₹{log.foodCost}</p>}
                                    {log.cigaretteCost && <p><strong>Vices Cost:</strong> ₹{log.cigaretteCost}</p>}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TimeTracker;