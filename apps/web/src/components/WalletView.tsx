import React, { useState, useEffect } from 'react';
import { 
  Wallet, DollarSign, Download, Plus, PieChart, 
  ArrowUpRight, Users, CheckCircle2 
} from 'lucide-react';
import { ExpenseItem, Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface WalletProps {
  lang: Language;
}

export const WalletView: React.FC<WalletProps> = ({ lang }) => {
  const t = i18n[lang];
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [totalSpent, setTotalSpent] = useState<number>(0);
  const [categoryBreakdown, setCategoryBreakdown] = useState<Record<string, number>>({});
  const [showAddModal, setShowAddModal] = useState(false);

  // New Expense form
  const [category, setCategory] = useState('Fuel');
  const [amount, setAmount] = useState(1200);
  const [locationName, setLocationName] = useState('Indian Oil Paratwada');
  const [isGroup, setIsGroup] = useState(false);
  const [splitFriend, setSplitFriend] = useState('Riding Buddy');

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const res = await api.getExpenses();
      setExpenses(res.expenses);
      setTotalSpent(res.total_spent_inr);
      setCategoryBreakdown(res.category_breakdown);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.addExpense({
        category,
        amount,
        location_name: locationName,
        payment_mode: 'UPI',
        is_group_expense: isGroup,
        split_with: isGroup ? [splitFriend] : []
      });
      setShowAddModal(false);
      loadExpenses();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadCsv = async () => {
    try {
      await api.exportExpensesCsv();
    } catch (err) {
      console.error('Failed to export expenses CSV:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR WALLET — TRAVEL EXPENSE MANAGEMENT
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Track road journey expenses, fuel purchases, toll receipts, and split costs fairly among riding buddies.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center space-x-1.5 bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center space-x-1.5 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Record Expense</span>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-forest-900 text-ivory-100 p-5 rounded-2xl border border-sandstone-400/30 adventure-shadow">
          <span className="text-xs font-bold uppercase tracking-wider text-sandstone-400">Total Spent</span>
          <div className="text-3xl font-extrabold font-display text-ivory-50 mt-1">
            ₹{totalSpent}
          </div>
          <span className="text-[11px] text-terracotta-400 font-semibold block mt-1">
            Active Expedition Budget
          </span>
        </div>

        {Object.entries(categoryBreakdown).slice(0, 3).map(([cat, val]) => (
          <div key={cat} className="bg-white border border-sandstone-300 p-5 rounded-2xl adventure-shadow">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{cat} Expenses</span>
            <div className="text-2xl font-bold text-forest-900 mt-1">
              ₹{val}
            </div>
            <div className="w-full bg-sandstone-200 h-1.5 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-terracotta-500 h-full rounded-full" 
                style={{ width: `${Math.min((val / (totalSpent || 1)) * 100, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Expenses History Table */}
      <div className="bg-white border border-sandstone-300 rounded-2xl overflow-hidden adventure-shadow">
        <div className="p-5 border-b border-sandstone-200 flex justify-between items-center">
          <h3 className="font-display font-bold text-xl text-forest-900 uppercase">
            Expense Log & Split Settlements
          </h3>
          <span className="text-xs text-slate-500 font-semibold">{expenses.length} Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory-50 text-forest-900 uppercase tracking-wider border-b border-sandstone-200">
              <tr>
                <th className="px-5 py-3 font-extrabold">Date</th>
                <th className="px-5 py-3 font-extrabold">Category</th>
                <th className="px-5 py-3 font-extrabold">Location / Details</th>
                <th className="px-5 py-3 font-extrabold">Mode</th>
                <th className="px-5 py-3 font-extrabold">Split Status</th>
                <th className="px-5 py-3 font-extrabold text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sandstone-200">
              {expenses.map((e) => (
                <tr key={e.id} className="hover:bg-ivory-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-700">{e.date_incurred}</td>
                  <td className="px-5 py-3.5">
                    <span className="bg-terracotta-500/10 text-terracotta-600 font-bold px-2 py-0.5 rounded text-[11px]">
                      {e.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-forest-900">{e.location_name}</div>
                    {e.notes && <div className="text-slate-500 text-[11px]">{e.notes}</div>}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{e.payment_mode}</td>
                  <td className="px-5 py-3.5">
                    {e.is_group_expense ? (
                      <span className="bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded text-[10px] inline-flex items-center">
                        <Users className="w-3 h-3 mr-1" /> Split (Settled)
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">Solo</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-sm text-forest-900">
                    ₹{e.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-sandstone-400 adventure-shadow animate-fadeIn">
            <div className="flex justify-between items-center pb-2 border-b border-sandstone-200">
              <h3 className="font-display font-extrabold text-xl text-forest-900 uppercase">
                Record Road Expense
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-forest-900 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                >
                  <option value="Fuel">Fuel (Petrol / Diesel / EV)</option>
                  <option value="Food">Food / Dhaba</option>
                  <option value="Toll">Toll Plaza</option>
                  <option value="Stay">Stay / Campsite</option>
                  <option value="Repair">Vehicle Repair / Puncture</option>
                  <option value="Misc">Miscellaneous</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-forest-900 mb-1">Amount (INR)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value))}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-forest-900 mb-1">Location / Vendor</label>
                <input
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="groupExp"
                  checked={isGroup}
                  onChange={(e) => setIsGroup(e.target.checked)}
                  className="rounded text-terracotta-500"
                />
                <label htmlFor="groupExp" className="font-bold text-forest-900">
                  Split this expense with riding companion
                </label>
              </div>

              {isGroup && (
                <div>
                  <label className="block font-bold text-forest-900 mb-1">Companion Name</label>
                  <input
                    type="text"
                    value={splitFriend}
                    onChange={(e) => setSplitFriend(e.target.value)}
                    className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                  />
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider text-xs"
                >
                  Save to Safar Wallet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
