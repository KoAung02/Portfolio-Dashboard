import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { Transaction, Investment } from '../types';

const fmt = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);
const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const EMPTY = { investment_id: '', transaction_type: 'buy', quantity: '', price: '', notes: '' };

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    const [txRes, invRes] = await Promise.all([api.get('/transactions/'), api.get('/investments/')]);
    setTransactions(txRes.data);
    setInvestments(invRes.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post('/transactions/', {
        investment_id: parseInt(form.investment_id),
        transaction_type: form.transaction_type,
        quantity: parseFloat(form.quantity),
        price: parseFloat(form.price),
        notes: form.notes || undefined,
      });
      setShowForm(false);
      setForm(EMPTY);
      await fetchData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setFormError(e.response?.data?.detail ?? 'Failed to add transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition text-sm';

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Transaction History</h1>
            <p className="text-gray-500 text-sm mt-1">All buy &amp; sell transactions</p>
          </div>
          {investments.length > 0 && (
            <button
              onClick={() => setShowForm((v) => !v)}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors text-sm"
            >
              {showForm ? 'Cancel' : '+ Add Transaction'}
            </button>
          )}
        </div>

        {showForm && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">New Transaction</h2>
            {formError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{formError}</div>}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Investment *</label>
                <select name="investment_id" required value={form.investment_id} onChange={set} className={inputClass + ' bg-white'}>
                  <option value="">Select…</option>
                  {investments.map((inv) => (
                    <option key={inv.id} value={inv.id}>{inv.name}{inv.symbol ? ` (${inv.symbol})` : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Type *</label>
                <select name="transaction_type" value={form.transaction_type} onChange={set} className={inputClass + ' bg-white'}>
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Quantity *</label>
                <input name="quantity" type="number" step="any" min="0.0001" required value={form.quantity} onChange={set} className={inputClass} placeholder="10" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Price (USD) *</label>
                <input name="price" type="number" step="any" min="0" required value={form.price} onChange={set} className={inputClass} placeholder="150.00" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                <input name="notes" value={form.notes} onChange={set} className={inputClass} placeholder="Optional notes…" />
              </div>
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold rounded-lg transition-colors text-sm">
                  {submitting ? 'Adding…' : 'Add Transaction'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 text-center text-gray-400 text-sm">
            <p>No transactions yet.</p>
            <p className="mt-1">Transactions are logged automatically when you add investments.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Investment</th>
                    <th className="px-6 py-3 text-right">Qty</th>
                    <th className="px-6 py-3 text-right">Price</th>
                    <th className="px-6 py-3 text-right">Total</th>
                    <th className="px-6 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{fmtDate(tx.transaction_date)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${tx.transaction_type === 'buy' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                          {tx.transaction_type.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{tx.investment_name ?? '—'}</p>
                        {tx.investment_symbol && <p className="text-xs text-gray-400">{tx.investment_symbol}</p>}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">{tx.quantity}</td>
                      <td className="px-6 py-4 text-right text-gray-700">{fmt(tx.price)}</td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-900">{fmt(tx.total_amount)}</td>
                      <td className="px-6 py-4 text-gray-500">{tx.notes ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
