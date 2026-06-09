import React from 'react';
import axios from 'axios';

export default function Navbar({ user, setView, setUser }) {
  const handleLogout = async () => {
    await axios.post('/api/auth/logout', {}, { withCredentials: true });
    setUser(null);
  };

  return (
    <nav className="navbar">
      <h2>SRMS - Sales Management System</h2>
      <div>
        <span style={{fontSize:13}}>Welcome, {user.UserName}</span>
        <button onClick={() => setView('dashboard')}>Dashboard</button>
        <button onClick={() => setView('items')}>Items</button>
        <button onClick={() => setView('sales')}>Sales</button>
        <button onClick={() => setView('report')}>Report</button>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
