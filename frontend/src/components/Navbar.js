// Navbar.js - The top navigation bar shown on all pages after login
// It shows the company name, navigation links, and a logout button

import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation(); // Tells us which page we are on

  // Logout: clear saved data and go back to login
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/');
  };

  const username = localStorage.getItem('username');

  // Helper to highlight the active link
  const linkClass = (path) =>
    location.pathname === path
      ? 'bg-green-800 px-4 py-2 rounded text-white font-semibold'
      : 'px-4 py-2 rounded text-green-100 hover:bg-green-700';

  return (
    <nav className="bg-green-700 text-white shadow">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">

        {/* Company name */}
        <span className="font-bold text-lg">Rugoma Global Tech Ltd</span>

        {/* Navigation links */}
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard" className={linkClass('/dashboard')}>Products</Link>
          <Link to="/stock-in" className={linkClass('/stock-in')}>Stock In</Link>
          <Link to="/stock-out" className={linkClass('/stock-out')}>Stock Out</Link>
          <Link to="/reports" className={linkClass('/reports')}>Reports</Link>
        </div>

        {/* User info and logout */}
        <div className="flex items-center gap-3">
          <span className="text-green-200 text-sm">Hello, {username}</span>
          <button
            onClick={handleLogout}
            className="bg-black hover:bg-gray-800 px-3 py-1 rounded text-sm font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
