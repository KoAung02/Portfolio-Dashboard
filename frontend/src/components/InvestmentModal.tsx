import { useState, useEffect } from 'react';
import { Investment } from '../types';

interface Props {
  investment?: Investment | null;
  onSave: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}

const DEFAULT = {
  name: '',
  symbol: '',
  asset_type: 'stock',
  quantity: '',
  purchase_price: '',
  current_price: '',
  purchase_date: new Date().toISOString().split('T')[0],
};

export default function InvestmentModal({ investment, onSave, onClose }: Props) {
  const [form, setForm] = useState(DEFAULT);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (investment) {
      setForm({
        name: investment.name,
        symbol: investment.symbol ?? '',
        asset_type: investment.asset_type,
        quantity: String(investment.quantity),
        purchase_price: String(investment.purchase_price),
        current_price: String(investment.current_price),
        purchase_date: investment.purchase_date,
      });
    }
  }, [investment]);

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSave({
        name: form.name,
        symbol: form.symbol || undefined,
        asset_type: form.asset_type,
        quantity: parseFloat(form.quantity),
        purchase_price: parseFloat(form.purchase_price),
        current_price: parseFloat(form.current_price),
        purchase_date: form.purchase_date,
      });
      onClose();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(e.response?.data?.detail ?? 'Failed to save investment.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition text-sm';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            {investment ? 'Edit Investment' : 'Add Investment'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
            <input name="name" required value={form.name} onChange={set} className={inputClass} placeholder="Apple Inc." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Ticker Symbol</label>
              <input name="symbol" value={form.symbol} onChange={set} className={inputClass} placeholder="AAPL" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Asset Type *</label>
              <select name="asset_type" value={form.asset_type} onChange={set} className={inputClass + ' bg-white'}>
                <option value="stock">Stock</option>
                <option value="bond">Bond</option>
                <option value="mutual_fund">Mutual Fund</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Quantity *</label>
              <input name="quantity" type="number" step="any" min="0.0001" required value={form.quantity} onChange={set} className={inputClass} placeholder="10" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Purchase Date *</label>
              <input name="purchase_date" type="date" required value={form.purchase_date} onChange={set} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Purchase Price (USD) *</label>
              <input name="purchase_price" type="number" step="any" min="0" required value={form.purchase_price} onChange={set} className={inputClass} placeholder="150.00" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Current Price (USD) *</label>
              <input name="current_price" type="number" step="any" min="0" required value={form.current_price} onChange={set} className={inputClass} placeholder="175.00" />
            </div>
          </div>

          <div className="flex space-x-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-lg transition-colors text-sm">
              {loading ? 'Saving…' : investment ? 'Update' : 'Add Investment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
