import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { PortfolioSummary, Investment } from '../types';

const COLORS: Record<string, string> = {
  stock: '#10b981',
  bond: '#3b82f6',
  mutual_fund: '#8b5cf6',
};
const LABELS: Record<string, string> = {
  stock: 'Stocks',
  bond: 'Bonds',
  mutual_fund: 'Mutual Funds',
};

const fmt = (v: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);
const pct = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;

function StatCard({ label, value, colored }: { label: string; value: string; colored?: boolean }) {
  const isNeg = value.startsWith('-');
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${colored ? (isNeg ? 'text-red-500' : 'text-emerald-600') : 'text-gray-900'}`}>
        {value}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/portfolio/summary'), api.get('/investments/')]).then(
      ([s, i]) => { setSummary(s.data); setInvestments(i.data); }
    ).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
        </div>
      </div>
    );
  }

  const pieData = (summary?.asset_breakdown ?? []).map((b) => ({
    name: LABELS[b.asset_type] ?? b.asset_type,
    value: b.total_value,
    color: COLORS[b.asset_type] ?? '#6b7280',
  }));

  const top5 = [...investments].sort((a, b) => b.total_value - a.total_value).slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolio Overview</h1>
          <p className="text-gray-500 text-sm mt-1">Your investment summary at a glance</p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Value" value={fmt(summary?.total_value ?? 0)} />
          <StatCard label="Cost Basis" value={fmt(summary?.total_cost ?? 0)} />
          <StatCard label="Total Gain / Loss" value={fmt(summary?.total_gain_loss ?? 0)} colored />
          <StatCard label="Overall Return" value={pct(summary?.total_gain_loss_pct ?? 0)} colored />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Asset Allocation</h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={65} outerRadius={105} paddingAngle={3} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmt(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-56 text-gray-400 text-sm">
                <p>No investments yet.</p>
                <Link to="/investments" className="mt-2 text-emerald-600 hover:underline">Add your first →</Link>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">By Asset Type</h2>
            {summary?.asset_breakdown.length ? (
              <div className="space-y-3">
                {summary.asset_breakdown.map((b) => (
                  <div key={b.asset_type} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: COLORS[b.asset_type] ?? '#6b7280' }} />
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{LABELS[b.asset_type] ?? b.asset_type}</p>
                        <p className="text-xs text-gray-500">{b.count} holding{b.count !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900 text-sm">{fmt(b.total_value)}</p>
                      <p className={`text-xs font-medium ${b.gain_loss >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{fmt(b.gain_loss)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No data yet.</div>
            )}
          </div>
        </div>

        {/* Top holdings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Top Holdings</h2>
            <Link to="/investments" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">View all →</Link>
          </div>
          {top5.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                    <th className="pb-3 pr-4">Asset</th>
                    <th className="pb-3 pr-4">Type</th>
                    <th className="pb-3 pr-4 text-right">Value</th>
                    <th className="pb-3 pr-4 text-right">Cost</th>
                    <th className="pb-3 pr-4 text-right">Gain / Loss</th>
                    <th className="pb-3 text-right">Return</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {top5.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-gray-900">{inv.name}</p>
                        {inv.symbol && <p className="text-xs text-gray-400">{inv.symbol}</p>}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: `${COLORS[inv.asset_type]}20`, color: COLORS[inv.asset_type] }}>
                          {LABELS[inv.asset_type] ?? inv.asset_type}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-right font-medium text-gray-900">{fmt(inv.total_value)}</td>
                      <td className="py-3 pr-4 text-right text-gray-500">{fmt(inv.total_cost)}</td>
                      <td className={`py-3 pr-4 text-right font-medium ${inv.gain_loss >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{fmt(inv.gain_loss)}</td>
                      <td className={`py-3 text-right font-medium ${inv.gain_loss_pct >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{pct(inv.gain_loss_pct)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400 text-sm">
              <p>No investments yet.</p>
              <Link to="/investments" className="mt-2 inline-block text-emerald-600 hover:underline">Add your first investment →</Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
