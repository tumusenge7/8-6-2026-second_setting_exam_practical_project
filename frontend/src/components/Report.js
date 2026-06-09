import React, { useState } from 'react';
import axios from 'axios';

export default function Report() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadReport = async () => {
    setError('');
    try {
      const { data } = await axios.get('/api/reports/daily', {
        params: { date },
        withCredentials: true
      });
      setReport(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load report');
    }
  };

  const filteredItems = report ? report.items.filter(item => item.ItemName.toLowerCase().includes(search.toLowerCase())) : [];

  const handleExportPDF = async () => {
    if (!report || !filteredItems.length) return;
    try {
      const { data } = await axios.get('/api/reports/daily-pdf', {
        params: { date: report.date, item: search.trim() || undefined },
        responseType: 'blob',
        withCredentials: true
      });
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales-report-${report.date}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Failed to download PDF');
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-6 px-6 pb-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center gap-4 flex-wrap mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Daily Sales Report</h3>
          <div className="flex gap-3 items-end flex-wrap">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" />
            </div>
            <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#4f46e5] text-white hover:bg-[#4338ca] shadow-sm hover:shadow" onClick={loadReport}>Generate</button>
            {report && report.items.length > 0 && (
              <>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search item..." className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors w-44" />
                {filteredItems.length > 0 && <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#059669] text-white hover:bg-[#047857] shadow-sm hover:shadow" onClick={handleExportPDF}>Download PDF</button>}
              </>
            )}
          </div>
        </div>

        {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-5 border border-red-200">{error}</div>}

        {report && (
          <>
            <p className="text-sm text-gray-500 mb-4">Report for: <span className="font-semibold text-gray-700">{report.date}</span></p>
            <div className="overflow-x-auto -mx-6">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Item Name</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Specification</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Unit Measure</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Unit Price</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Qty Sold</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">SubTotal</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((row, idx) => (
                    <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
                      <td className="px-3 py-3 text-sm text-gray-900 font-medium">{row.ItemName}</td>
                      <td className="px-3 py-3 text-sm text-gray-500">{row.Specification}</td>
                      <td className="px-3 py-3 text-sm text-gray-700">{row.UnitMeasure}</td>
                      <td className="px-3 py-3 text-sm text-gray-700">{Number(row.UnitPrice).toFixed(2)}</td>
                      <td className="px-3 py-3 text-sm text-gray-700">{row.QuantitySold}</td>
                      <td className="px-3 py-3 text-sm font-medium text-gray-900">{Number(row.SubTotalPrice).toFixed(2)}</td>
                    </tr>
                  ))}
                  {filteredItems.length === 0 && (
                    <tr><td colSpan="6" className="px-3 py-3 text-sm text-center text-gray-400">No sales on this date</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="text-right mt-5 pt-4 border-t border-gray-100">
              <span className="text-lg font-bold text-[#4f46e5]">Grand Total: {filteredItems.reduce((sum, r) => sum + Number(r.SubTotalPrice), 0).toFixed(2)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
