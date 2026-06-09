import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import Login from './components/Login';
import Items from './components/Items';
import Sales from './components/Sales';
import Report from './components/Report';
import Dashboard from './components/Dashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/auth/me', { withCredentials: true })
      .then(({ data }) => { setUser(data.user); })
      .catch(() => { setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) setView('login');
    else setView('dashboard');
  }, [user]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400 text-sm">Loading...</div>;

  if (!user) {
    return <Login setUser={setUser} />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar user={user} view={view} setView={setView} setUser={setUser} />
      <main className="flex-1 min-h-screen">
        {view === 'dashboard' && <Dashboard setView={setView} />}
        {view === 'items' && <Items />}
        {view === 'sales' && <Sales />}
        {view === 'report' && <Report />}
      </main>
    </div>
  );
}
