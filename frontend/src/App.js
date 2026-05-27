// App.js - The main file that sets up all the pages and routing
// React Router decides which page to show based on the URL

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import StockIn from './pages/StockIn';
import StockOut from './pages/StockOut';
import Reports from './pages/Reports';

// ProtectedRoute: If the user is NOT logged in, send them to the login page
// We check if a token exists in localStorage
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');

  if (!token) {
    // No token means not logged in - redirect to login
    return <Navigate to="/" replace />;
  }

  // Token exists - show the page
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route - Login page */}
        <Route path="/" element={<Login />} />

        {/* Protected routes - only accessible when logged in */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stock-in"
          element={
            <ProtectedRoute>
              <StockIn />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stock-out"
          element={
            <ProtectedRoute>
              <StockOut />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* Catch-all: any unknown URL goes to login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
