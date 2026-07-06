import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import VolunteerLogin from './pages/VolunteerLogin';
import VolunteerDashboard from './pages/VolunteerDashboard';
import AdminPortal from './pages/AdminPortal';

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/volunteer/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/volunteer/dashboard" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/volunteer/login" element={<VolunteerLogin />} />
          <Route
            path="/volunteer/dashboard"
            element={
              <ProtectedRoute roles={['volunteer']}>
                <VolunteerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/portal"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminPortal />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/volunteer/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
