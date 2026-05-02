import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import InvestmentModal from '../components/InvestmentModal';
import api from '../services/api';
import { Investment } from '../types';

const COLORS: Record<string, string> = { stock: '#10b981', bond: '#3b82f6', mutual_fund: '#8b5cf6' };
const LABELS: Record<string, string> = { stock: 'Stock', bond: 'Bond', mutual_fund: 'Mutual Fund' };
const fmt = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);

export default function InvestmentsPage() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Investment | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchInvestments = useCallback(async () => {
    const { data } = await api.get('/investments/');
    setInvestments(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchInvestments(); }, [fetchInvestments]);

  const handleSave = async (data: Record<string, unknown>) => {
    if (editing) {
      await api.put(`/investments/${editing.id}`, data);
    } else {
      await api.post('/investments/', data);
    }
    await fetchInvestments();
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/investments/${id}`);
    setDeleteId(null);
    await fetchInvestments();
  };

  const openAdd = () => { setEditing(null); setShowModal(true); };
  const openEdit = (inv: Investment) => { setEditing(inv); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditing(null); };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Investments</h1>
            <p className="text-gray-500 text-sm mt-1">{investments.length} holding{investments.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={openAdd} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors text-sm">
            + Add Investment
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
          </div>
        ) : investments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 text-center">
            <p className="text-gray-400">No investments yet.</p>
            <button onClick={openAdd} className="mt-4 text-emerald-600 hover:underline text-sm font-medium">
              Add your first investment →
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-3">Asset</th>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3 text-right">Qty</th>
                    <th className="px-6 py-3 text-right">Purchase Price</th>
                    <th className="px-6 py-3 text-right">Current Price</th>
                    <th className="px-6 py-3 text-right">Total Value</th>
                    <th className="px-6 py-3 text-right">Gain / Loss</th>
                    <th className="px-6 py-3 text-right">Return</th>
                    <th className="px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {investments.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{inv.name}</p>
                        {inv.symbol && <p className="text-xs text-gray-400">{inv.symbol}</p>}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: `${COLORS[inv.asset_type]}1a`, color: COLORS[inv.asset_type] }}>
                          {LABELS[inv.asset_type] ?? inv.asset_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">{inv.quantity}</td>
                      <td className="px-6 py-4 text-right text-gray-700">{fmt(inv.purchase_price)}</td>
                      <td className="px-6 py-4 text-right text-gray-700">{fmt(inv.current_price)}</td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-900">{fmt(inv.total_value)}</td>
                      <td className={`px-6 py-4 text-right font-medium ${inv.gain_loss >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{fmt(inv.gain_loss)}</td>
                      <td className={`px-6 py-4 text-right font-medium ${inv.gain_loss_pct >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        {inv.gain_loss_pct >= 0 ? '+' : ''}{inv.gain_loss_pct.toFixed(2)}%
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button onClick={() => openEdit(inv)} className="px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors">
                            Edit
                          </button>
                          {deleteId === inv.id ? (
                            <>
                              <button onClick={() => handleDelete(inv.id)} className="px-3 py-1.5 text-xs font-medium text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors">
                                Confirm
                              </button>
                              <button onClick={() => setDeleteId(null)} className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors">
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button onClick={() => setDeleteId(inv.id)} className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors">
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {showModal && (
        <InvestmentModal investment={editing} onSave={handleSave} onClose={closeModal} />
      )}
    </div>
  );
}
