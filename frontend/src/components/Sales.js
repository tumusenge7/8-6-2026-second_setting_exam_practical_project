import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Sales() {
  const [items, setItems] = useState([]);
  const [sales, setSales] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [customer, setCustomer] = useState('');
  const [details, setDetails] = useState([{ ItemName: '', QuantitySold: 1 }]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    axios.get('/api/items', { withCredentials: true }).then(({ data }) => setItems(data)).catch(() => {});
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      const { data } = await axios.get('/api/sales', { withCredentials: true });
      setSales(data);
    } catch {}
  };

  const getItemStock = (itemName) => {
    const found = items.find(i => i.ItemName === itemName);
    return found ? found.Quantity : 0;
  };

  const handleAddDetail = () => {
    setDetails([...details, { ItemName: '', QuantitySold: 1 }]);
  };

  const handleRemoveDetail = (idx) => {
    if (details.length === 1) return;
    setDetails(details.filter((_, i) => i !== idx));
  };

  const handleDetailChange = (idx, field, value) => {
    const updated = [...details];
    updated[idx][field] = field === 'QuantitySold' ? Number(value) : value;
    setDetails(updated);
  };

  const handleCustomerChange = (e) => {
    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
    setCustomer(val);
  };

  const handleQtyChange = (idx, val) => {
    const cleaned = val.replace(/\D/g, '');
    if (cleaned === '') {
      handleDetailChange(idx, 'QuantitySold', '');
    } else {
      handleDetailChange(idx, 'QuantitySold', cleaned);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!customer.trim()) {
      setError('Customer name is required');
      return;
    }
    if (customer.length < 3) {
      setError('Customer name must be at least 3 letters');
      return;
    }
    for (const d of details) {
      if (!d.QuantitySold || Number(d.QuantitySold) < 1) {
        setError('Each item must have a quantity of at least 1');
        return;
      }
    }
    try {
      const { data } = await axios.post('/api/sales', {
        SaleDate: date,
        CustomerName: customer,
        Details: details
      }, { withCredentials: true });
      setSuccess(`Sale #${data.SaleID} created! Total: ${Number(data.TotalPrice).toFixed(2)}`);
      setDetails([{ ItemName: '', QuantitySold: 1 }]);
      setCustomer('');
      loadSales();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create sale');
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-6 px-6 pb-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-5">New Sale</h3>
        {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-4 border border-red-200">{error}</div>}
        {success && <div className="bg-emerald-50 text-emerald-700 text-sm p-3 rounded-lg mb-4 border border-emerald-200">{success}</div>}
        <form onSubmit={handleSubmit}>
          <div className="flex gap-4 items-end flex-wrap mb-5">
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-medium text-gray-500 mb-1">Sale Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" />
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-medium text-gray-500 mb-1">Customer Name</label>
              <input value={customer} onChange={handleCustomerChange} required className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" placeholder="Enter customer name" />
            </div>
          </div>

          <h4 className="text-sm font-semibold text-gray-700 mb-3">Items</h4>

          {details.map((d, idx) => (
            <div key={idx} className="flex gap-3 items-center mb-3 flex-wrap">
              <select value={d.ItemName} onChange={e => handleDetailChange(idx, 'ItemName', e.target.value)} required className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors flex-1 min-w-[180px]">
                <option value="">Select item</option>
                {items.filter(i => i.Quantity > 0).map(i => (
                  <option key={i.ItemName} value={i.ItemName}>
                    {i.ItemName} ({Number(i.UnitPrice).toFixed(2)}, stock: {i.Quantity})
                  </option>
                ))}
              </select>
              <input value={d.QuantitySold} onChange={e => handleQtyChange(idx, e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors w-24" placeholder="Qty" max={getItemStock(d.ItemName)} />
              <button type="button" className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#dc2626] text-white hover:bg-[#b91c1c] shadow-sm hover:shadow" onClick={() => handleRemoveDetail(idx)}>Remove</button>
            </div>
          ))}

          <div className="flex gap-3 mt-4">
            <button type="button" className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-gray-100 text-gray-700 hover:bg-gray-200" onClick={handleAddDetail}>+ Add Item</button>
            <button type="submit" className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#059669] text-white hover:bg-[#047857] shadow-sm hover:shadow">Create Sale</button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales History</h3>
        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Sale ID</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Date</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Customer</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Items</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Total</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(s => (
                <tr key={s.SaleID} className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
                  <td className="px-3 py-3 text-sm text-gray-900 font-medium">#{s.SaleID}</td>
                  <td className="px-3 py-3 text-sm text-gray-500">{new Date(s.SaleDate).toLocaleDateString()}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">{s.CustomerName}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">{s.Details?.length || 0}</td>
                  <td className="px-3 py-3 text-sm font-medium text-gray-900">{Number(s.TotalPrice).toFixed(2)}</td>
                </tr>
              ))}
              {sales.length === 0 && <tr><td colSpan="5" className="px-3 py-3 text-sm text-center text-gray-400">No sales yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
