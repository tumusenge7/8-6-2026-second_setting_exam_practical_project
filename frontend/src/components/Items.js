import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Items() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ ItemName: '', Specification: '', UnitMeasure: '', Quantity: '', UnitPrice: '' });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadItems = async () => {
    try {
      const { data } = await axios.get('/api/items', { withCredentials: true });
      setItems(data);
    } catch { setError('Failed to load items'); }
  };

  useEffect(() => { loadItems(); }, []);

  const handleNameChange = (e) => {
    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
    setForm({...form, ItemName: val});
  };

  const handleQtyChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    setForm({...form, Quantity: val});
  };

  const handlePriceChange = (e) => {
    const val = e.target.value.replace(/[^0-9.]/g, '');
    setForm({...form, UnitPrice: val});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.ItemName.trim()) {
      setError('ItemName is required');
      return;
    }
    if (!form.Quantity || Number(form.Quantity) < 0) {
      setError('Quantity must be a positive number');
      return;
    }
    if (!form.UnitPrice || Number(form.UnitPrice) < 0) {
      setError('UnitPrice must be a positive number');
      return;
    }
    try {
      if (editing) {
        await axios.put(`/api/items/${editing}`, form, { withCredentials: true });
      } else {
        await axios.post('/api/items', form, { withCredentials: true });
      }
      setForm({ ItemName: '', Specification: '', UnitMeasure: '', Quantity: '', UnitPrice: '' });
      setEditing(null);
      loadItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (item) => {
    setForm({ ItemName: item.ItemName, Specification: item.Specification || '', UnitMeasure: item.UnitMeasure || '', Quantity: item.Quantity, UnitPrice: item.UnitPrice });
    setEditing(item.ItemName);
  };

  const handleDelete = async (name) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await axios.delete(`/api/items/${name}`, { withCredentials: true });
      loadItems();
    } catch (err) { setError(err.response?.data?.message || 'Delete failed'); }
  };

  const handleCancel = () => {
    setForm({ ItemName: '', Specification: '', UnitMeasure: '', Quantity: '', UnitPrice: '' });
    setEditing(null);
  };

  return (
    <div className="max-w-6xl mx-auto mt-6 px-6 pb-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-5">{editing ? 'Edit Item' : 'Add Item'}</h3>
        {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-5 border border-red-200">{error}</div>}
        <form onSubmit={handleSubmit} className="flex gap-4 items-end flex-wrap">
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs font-medium text-gray-500 mb-1">Item Name</label>
            <input value={form.ItemName} onChange={handleNameChange} required disabled={!!editing} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed" />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs font-medium text-gray-500 mb-1">Specification</label>
            <input value={form.Specification} onChange={e => setForm({...form, Specification: e.target.value})} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs font-medium text-gray-500 mb-1">Unit Measure</label>
            <input value={form.UnitMeasure} onChange={e => setForm({...form, UnitMeasure: e.target.value})} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs font-medium text-gray-500 mb-1">Quantity</label>
            <input value={form.Quantity} onChange={handleQtyChange} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" placeholder="0" />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs font-medium text-gray-500 mb-1">Unit Price</label>
            <input value={form.UnitPrice} onChange={handlePriceChange} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" placeholder="0.00" />
          </div>
          <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#059669] text-white hover:bg-[#047857] shadow-sm hover:shadow" type="submit">{editing ? 'Update' : 'Add'}</button>
          {editing && <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-gray-100 text-gray-700 hover:bg-gray-200" type="button" onClick={handleCancel}>Cancel</button>}
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Items</h3>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name..." className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors w-56" />
        </div>
        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Item Name</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Specification</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Unit Measure</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Quantity</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Unit Price</th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50/80">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.filter(item => item.ItemName.toLowerCase().includes(search.toLowerCase())).map(item => (
                <tr key={item.ItemName} className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
                  <td className="px-3 py-3 text-sm text-gray-900 font-medium">{item.ItemName}</td>
                  <td className="px-3 py-3 text-sm text-gray-500">{item.Specification}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">{item.UnitMeasure}</td>
                  <td className="px-3 py-3 text-sm">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${item.Quantity < 10 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{item.Quantity}</span>
                  </td>
                  <td className="px-3 py-3 text-sm font-medium text-gray-900">{Number(item.UnitPrice).toFixed(2)}</td>
                  <td className="px-3 py-3 text-sm">
                    <button className="inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#4f46e5] text-white hover:bg-[#4338ca] shadow-sm hover:shadow mr-2" onClick={() => handleEdit(item)}>Edit</button>
                    <button className="inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] bg-[#dc2626] text-white hover:bg-[#b91c1c] shadow-sm hover:shadow" onClick={() => handleDelete(item.ItemName)}>Delete</button>
                  </td>
                </tr>
              ))}
              {items.filter(item => item.ItemName.toLowerCase().includes(search.toLowerCase())).length === 0 && <tr><td colSpan="6" className="px-3 py-3 text-sm text-center text-gray-400">No items found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
