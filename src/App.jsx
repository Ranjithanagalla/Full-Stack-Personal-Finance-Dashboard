import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api/trans';

export default function App() {
  // Core application states
  const [items, setItems] = useState([]);
  const [text, setText] = useState('');
  const [cash, setCash] = useState('');
  const [isIncome, setIsIncome] = useState(false);

  // Hook to pull live data from the Node.js backend when page opens
  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.error('Database connection error:', err));
  }, []);

  // Compute calculated balance metrics instantly on every user action
  const income = items
    .filter(i => i.isIncome === 1 || i.isIncome === true)
    .reduce((sum, i) => sum + parseFloat(i.cash), 0);
    
  const expense = items
    .filter(i => !i.isIncome || i.isIncome === 0)
    .reduce((sum, i) => sum + parseFloat(i.cash), 0);
    
  const balance = income - expense;

  // Submit form payload data directly to MySQL via Node API
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim() || !cash || parseFloat(cash) <= 0) return;

    const payload = { text: text.trim(), cash: parseFloat(cash), isIncome };

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const newItem = await res.json();
      setItems([newItem, ...items]); // Update the UI view smoothly
      setText('');
      setCash('');
    } catch (err) {
      console.error('Failed to submit entry:', err);
    }
  };

  // Delete matching row entry out of the MySQL database
  const handleDelete = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setItems(items.filter(i => i.id !== id)); // Remove item from screen view
    } catch (err) {
      console.error('Failed to clear row entry:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800 text-center mb-6">Full-Stack Personal Finance Dashboard</h2>

        {/* Dashboard Financial Totals Panel */}
        <div className="grid grid-cols-3 gap-2 bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6 text-center">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Balance</span>
            <div className={`text-lg font-bold mt-1 ${balance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              ${balance.toFixed(2)}
            </div>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Income</span>
            <div className="text-lg font-bold text-emerald-600 mt-1">${income.toFixed(2)}</div>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Expense</span>
            <div className="text-lg font-bold text-rose-600 mt-1">${expense.toFixed(2)}</div>
          </div>
        </div>

        {/* Input Interactive Form Block */}
        <form onSubmit={handleAdd} className="space-y-4 mb-6">
          <input 
            type="text" 
            placeholder="Transaction Name" 
            value={text} 
            onChange={e => setText(e.target.value)} 
            required 
            className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <input 
            type="number" 
            step="0.01" 
            placeholder="Amount ($)" 
            value={cash} 
            onChange={e => setCash(e.target.value)} 
            required 
            className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 select-none">
            <input 
              type="checkbox" 
              checked={isIncome} 
              onChange={e => setIsIncome(e.target.checked)} 
              className="rounded text-blue-500 border-slate-300" 
            />
            Check this box if this transaction is an income stream
          </label>
          <button 
            type="submit" 
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition shadow-md"
          >
            Add Transaction
          </button>
        </form>

        {/* Database Records History Log */}
        <div className="border-t border-slate-100 pt-4">
          <h4 className="font-bold text-slate-500 mb-3 text-xs tracking-wider uppercase">History Log</h4>
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {items.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-4">No records found in database.</p>
            ) : (
              items.map(item => (
                <div key={item.id} className="flex justify-between items-center p-3 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="font-medium text-slate-700 text-sm truncate max-w-[180px]">{item.text}</span>
                  <div className="flex items-center gap-3">
                    <span className={`font-bold text-sm ${(item.isIncome === 1 || item.isIncome === true) ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {(item.isIncome === 1 || item.isIncome === true) ? '+' : '-'}${parseFloat(item.cash).toFixed(2)}
                    </span>
                    <button 
                      onClick={() => handleDelete(item.id)} 
                      className="text-slate-400 hover:text-rose-500 font-bold transition text-xs"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
