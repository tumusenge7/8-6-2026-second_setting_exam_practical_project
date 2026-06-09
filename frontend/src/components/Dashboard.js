import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Dashboard({ setView }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('/api/reports/dashboard', { withCredentials: true })
      .then(({ data }) => setData(data))
      .catch(() => setError('Failed to load dashboard'));
  }, []);

  if (error) return <div className="max-w-6xl mx-auto mt-6 px-6"><div className="bg-red-50 text-red-700 text-sm p-4 rounded-lg border border-red-200">{error}</div></div>;

  if (!data) return <div className="max-w-6xl mx-auto mt-6 px-6 text-center text-gray-400 py-20">Loading dashboard...</div>;

  const statCards = [
    { label: 'Total Items', value: data.totalItems, border: 'border-l-[#4f46e5]', text: 'text-[#4f46e5]' },
    { label: "Today's Sales", value: data.todaySalesCount, border: 'border-l-emerald-500', text: 'text-emerald-600' },
    { label: 'Total Sales', value: data.totalSales, border: 'border-l-cyan-600', text: 'text-cyan-700' },
  ];

  return (
    <div className="max-w-6xl mx-auto mt-6 px-6 pb-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {statCards.map(c => (
          <div key={c.label} className={`bg-white rounded-xl shadow-sm border border-gray-200 p-5 border-l-4 ${c.border}`}>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{c.label}</span>
            <div className={`text-3xl font-bold mt-1 ${c.text}`}>{c.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {data.lowStock.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              Low Stock Alerts
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700">{data.lowStockCount}</span>
            </h3>
            <div className="overflow-x-auto -mx-5">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Item</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Specification</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Stock</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Unit Price</th>
                  </tr>
                </thead>
                <tbody>
                  {data.lowStock.map(item => (
                    <tr key={item.ItemName} className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
                      <td className="px-3 py-3 text-sm text-gray-900 font-medium">{item.ItemName}</td>
                      <td className="px-3 py-3 text-sm text-gray-500">{item.Specification}</td>
                      <td className="px-3 py-3 text-sm"><span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700">{item.Quantity}</span></td>
                      <td className="px-3 py-3 text-sm text-gray-700">{Number(item.UnitPrice).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Sales</h3>
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">ID</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Date</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Customer</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Items</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recentSales.map(s => (
                  <tr key={s.SaleID} className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
                    <td className="px-3 py-3 text-sm text-gray-900 font-medium">#{s.SaleID}</td>
                    <td className="px-3 py-3 text-sm text-gray-500">{new Date(s.SaleDate).toLocaleDateString()}</td>
                    <td className="px-3 py-3 text-sm text-gray-700">{s.CustomerName}</td>
                    <td className="px-3 py-3 text-sm text-gray-700">{s.ItemCount}</td>
                    <td className="px-3 py-3 text-sm font-medium text-gray-900">{Number(s.TotalPrice).toFixed(2)}</td>
                  </tr>
                ))}
                {data.recentSales.length === 0 && (
                  <tr><td colSpan="5" className="px-3 py-3 text-sm text-center text-gray-400">No sales yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#4f46e5] text-white hover:bg-[#4338ca] shadow-sm hover:shadow mt-4" onClick={() => setView('sales')}>View All Sales</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex gap-3 justify-center flex-wrap">
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#4f46e5] text-white hover:bg-[#4338ca] shadow-sm hover:shadow" onClick={() => setView('items')}>Manage Items</button>
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#059669] text-white hover:bg-[#047857] shadow-sm hover:shadow" onClick={() => setView('sales')}>New Sale</button>
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#4f46e5] text-white hover:bg-[#4338ca] shadow-sm hover:shadow" onClick={() => setView('report')}>Daily Report</button>
        </div>
      </div>
    </div>
  );
}
