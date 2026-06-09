import React, { useState } from 'react';
import axios from 'axios';

export default function Login({ setUser }) {
  const [UserName, setUserName] = useState('');
  const [Password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleUserName = (e) => {
    const val = e.target.value.replace(/[^A-Za-z]/g, '');
    setUserName(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (UserName.length < 3) {
      setError('Username must be at least 3 letters');
      return;
    }
    try {
      const { data } = await axios.post('/api/auth/login', { UserName, Password }, { withCredentials: true });
      setUser(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">SRMS</h1>
          <p className="text-sm text-gray-500 mt-1">Sales Management System</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">Sign in</h3>
          {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-5 border border-red-200">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Username</label>
              <input value={UserName} onChange={handleUserName} required className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" placeholder="Enter username" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Password</label>
              <input type="password" value={Password} onChange={e => setPassword(e.target.value)} required className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-colors" placeholder="Enter password" />
            </div>
            <button className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-150 active:scale-[0.98] w-full bg-[#4f46e5] text-white hover:bg-[#4338ca] shadow-sm hover:shadow" type="submit">Sign in</button>
          </form>
        </div>
      </div>
    </div>
  );
}
