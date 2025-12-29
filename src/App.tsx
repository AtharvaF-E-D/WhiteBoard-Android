import React, { useState, useEffect } from 'react';
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { Toaster, ToastBar } from 'react-hot-toast';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import { Whiteboard } from './pages/Whiteboard';
import { DraggedFileProvider } from './common/DraggedFileProvider';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ✅ Check login on refresh
  useEffect(() => {
    const loginData = localStorage.getItem('loginData');
    if (loginData) {
      setIsLoggedIn(true);
    }
  }, []);

  return (
    <Router>
      <Toaster position="top-right">
        {(t) => (
          <ToastBar
            toast={t}
            style={{
              ...t.style,
              animation: t.visible
                ? 'custom-enter 0.5s ease'
                : 'custom-exit 0.5s ease',
            }}
          />
        )}
      </Toaster>

      <Routes>
        {/* LOGIN */}
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage onLogin={() => setIsLoggedIn(true)} />
            )
          }
        />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            isLoggedIn ? (
              <DashboardPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* WHITEBOARD */}
        <Route
          path="/whiteboard"
          element={
            isLoggedIn ? (
              <DraggedFileProvider>
                <Whiteboard />
              </DraggedFileProvider>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* DEFAULT */}
        <Route
          path="*"
          element={
            <Navigate
              to={isLoggedIn ? '/dashboard' : '/login'}
              replace
            />
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
