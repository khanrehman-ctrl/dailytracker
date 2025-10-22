import React, { useState } from 'react';
import type { Expense, MerchantReasonMap } from '../types';
import { ExpenseCategory } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TagIcon } from './icons/TagIcon';

// Mock OCR function
const simulateOcr = (): Partial<Expense> => {
    const categories = Object.values(ExpenseCategory);
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const randomAmount = (Math.random() * 100 + 5).toFixed(2);
    return {
        merchant: 'Scanned Merchant',
        amount: parseFloat(randomAmount),
        category: randomCategory,
        reason: 'From uploaded statement'
    };
};


interface ExpenseFormProps {
    onSave: (expense: Omit<Expense, 'id'>) => void;
    onCancel: () => void;
    expenseToEdit?: Expense | null;
    merchantReasons: MerchantReasonMap;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onSave, onCancel, expenseToEdit, merchantReasons }) => {
    const [merchant, setMerchant] = useState(expenseToEdit?.merchant || '');
    const [amount, setAmount] = useState(expenseToEdit?.amount.toString() || '');
    const [category, setCategory] = useState<ExpenseCategory>(expenseToEdit?.category || ExpenseCategory.Other);
    const [date, setDate] = useState(expenseToEdit?.date || new Date().toISOString().split('T')[0]);
    const [reason, setReason] = useState(expenseToEdit?.reason || '');
    
    const [merchantSuggestions, setMerchantSuggestions] = useState<string[]>([]);
    const [reasonSuggestions, setReasonSuggestions] = useState<string[]>([]);

    const handleMerchantChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setMerchant(value);
        if (value) {
            setMerchantSuggestions(Object.keys(merchantReasons).filter(m => m.toLowerCase().startsWith(value.toLowerCase())));
            setReasonSuggestions(merchantReasons[value] || []);
        } else {
            setMerchantSuggestions([]);
            setReasonSuggestions([]);
        }
    };
    
    const handleSelectMerchant = (m: string) => {
        setMerchant(m);
        setReasonSuggestions(merchantReasons[m] || []);
        setMerchantSuggestions([]);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            date,
            merchant,
            amount: parseFloat(amount),
            category,
            reason,
        });
    };

    return (
        <div className="fixed inset-0 bg-background-end bg-opacity-80 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="bg-surface p-6 rounded-lg shadow-xl w-full max-w-md border border-border">
                <h3 className="text-xl font-bold mb-4">{expenseToEdit ? 'Edit' : 'Add'} Expense</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className="w-full bg-surface-hover border border-border rounded-md p-2 focus:ring-primary focus:border-primary" />
                    <div className="relative">
                       <input type="text" placeholder="Merchant" value={merchant} onChange={handleMerchantChange} required className="w-full bg-surface-hover border border-border rounded-md p-2 focus:ring-primary focus:border-primary" />
                       {merchantSuggestions.length > 0 && (
                           <ul className="absolute z-10 w-full bg-surface-hover border border-border rounded-md mt-1 max-h-40 overflow-y-auto">
                               {merchantSuggestions.map(m => <li key={m} onClick={() => handleSelectMerchant(m)} className="p-2 hover:bg-primary cursor-pointer">{m}</li>)}
                           </ul>
                       )}
                    </div>
                    <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required min="0.01" step="0.01" className="w-full bg-surface-hover border border-border rounded-md p-2 focus:ring-primary focus:border-primary" />
                    <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="w-full bg-surface-hover border border-border rounded-md p-2 focus:ring-primary focus:border-primary">
                        {Object.values(ExpenseCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <div className="relative">
                        <input type="text" placeholder="Reason / Notes" value={reason} onChange={e => setReason(e.target.value)} className="w-full bg-surface-hover border border-border rounded-md p-2 focus:ring-primary focus:border-primary" />
                        {reasonSuggestions.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {reasonSuggestions.map(r => <button type="button" key={r} onClick={() => setReason(r)} className="text-xs bg-surface-hover hover:border-primary border border-border text-text-secondary px-2 py-1 rounded-full">{r}</button>)}
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onCancel} className="bg-surface-hover hover:bg-border text-text-primary font-bold py-2 px-4 rounded-md">Cancel</button>
                        <button type="submit" className="bg-primary hover:bg-primary-hover text-text-primary font-bold py-2 px-4 rounded-md">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


interface ExpenseTrackerProps {
    expenses: Expense[];
    setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
    merchantReasons: MerchantReasonMap;
    setMerchantReasons: React.Dispatch<React.SetStateAction<MerchantReasonMap>>;
}

const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({ expenses, setExpenses, merchantReasons, setMerchantReasons }) => {
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);

    const handleSaveExpense = (expenseData: Omit<Expense, 'id'>) => {
        if (expenseToEdit) {
            setExpenses(prev => prev.map(e => e.id === expenseToEdit.id ? { ...e, ...expenseData } : e));
        } else {
            setExpenses(prev => [{ id: new Date().toISOString(), ...expenseData }, ...prev]);
        }
        
        // Update merchant reasons
        setMerchantReasons(prev => {
            const existingReasons = prev[expenseData.merchant] || [];
            if (expenseData.reason && !existingReasons.includes(expenseData.reason)) {
                return { ...prev, [expenseData.merchant]: [...existingReasons, expenseData.reason] };
            }
            return prev;
        });

        setIsFormVisible(false);
        setExpenseToEdit(null);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            alert("File upload simulated. An expense form will be pre-filled with mock OCR data.");
            const scannedData = simulateOcr();
            const newExpense: Expense = {
                id: '', // Temporary
                date: new Date().toISOString().split('T')[0],
                merchant: scannedData.merchant || '',
                amount: scannedData.amount || 0,
                category: scannedData.category || ExpenseCategory.Other,
                reason: scannedData.reason || '',
            };
            setExpenseToEdit(newExpense);
            setIsFormVisible(true);
        }
    };
    
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-text-primary">Expense Tracker</h2>
                <div className="flex gap-2">
                    <label className="border border-primary text-primary hover:bg-primary hover:text-text-primary transition-colors font-bold py-2 px-4 rounded-md cursor-pointer text-sm">
                        <span>Upload Statement</span>
                        <input type="file" className="hidden" accept=".csv,.pdf,.png,.jpg,.jpeg" onChange={handleFileChange} />
                    </label>
                    <button onClick={() => { setExpenseToEdit(null); setIsFormVisible(true); }} className="bg-primary hover:bg-primary-hover text-text-primary font-bold py-2 px-4 rounded-md flex items-center gap-2 text-sm">
                        <PlusIcon /> Add Expense
                    </button>
                </div>
            </div>

            {isFormVisible && <ExpenseForm onSave={handleSaveExpense} onCancel={() => setIsFormVisible(false)} expenseToEdit={expenseToEdit} merchantReasons={merchantReasons} />}

            <div className="bg-surface shadow-lg rounded-lg overflow-hidden border border-border">
                <ul className="divide-y divide-border">
                    {expenses.length > 0 ? expenses.map(expense => (
                        <li key={expense.id} onClick={() => {setExpenseToEdit(expense); setIsFormVisible(true);}} className="p-4 flex justify-between items-center hover:bg-surface-hover cursor-pointer transition-colors">
                            <div className="flex items-center gap-4">
                               <div className="bg-surface-hover p-2 rounded-full"><TagIcon /></div>
                               <div>
                                   <p className="font-semibold text-text-primary">{expense.merchant}</p>
                                   <p className="text-sm text-text-secondary">{expense.reason || expense.category}</p>
                               </div>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-lg text-danger">-₹{expense.amount.toFixed(2)}</p>
                                <p className="text-sm text-text-tertiary">{new Date(expense.date).toLocaleDateString('en-IN')}</p>
                            </div>
                        </li>
                    )) : (
                        <li className="p-6 text-center text-text-secondary">No expenses logged yet.</li>
                    )}
                </ul>
            </div>
        </div>
    );
};

export default ExpenseTracker;