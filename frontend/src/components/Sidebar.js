import React, { useState } from 'react';
import axios from 'axios';

const navItems = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'items', label: 'Items' },
  { key: 'sales', label: 'Sales' },
  { key: 'report', label: 'Report' },
];

export default function Sidebar({ user, view, setView, setUser }) {
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await axios.post('/api/auth/logout', {}, { withCredentials: true });
    setUser(null);
  };

  const handleNav = (key) => {
    setView(key);
    setOpen(false);
  };

  return (
    <>
      <button
        className="fixed top-3 left-3 z-50 bg-[#0f172a] text-white w-10 h-10 rounded-xl text-xl flex items-center justify-center md:hidden shadow-lg"
        onClick={() => setOpen(!open)}
      >
        {open ? '✕' : '☰'}
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setOpen(false)} />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-56 bg-[#0f172a] text-[#94a3b8] flex flex-col z-40 transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="px-5 py-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white tracking-tight">SRMS</h2>
          <span className="text-xs text-[#94a3b8]/60 mt-1 block">{user.UserName}</span>
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => handleNav(item.key)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                view === item.key
                  ? 'bg-[#4f46e5] text-white shadow-sm'
                  : 'text-[#94a3b8] hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#94a3b8] hover:bg-red-500/15 hover:text-red-400 transition-all"
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
