import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import CivilianIntake from './pages/CivilianIntake';
import InnovationHub from './pages/InnovationHub';
import VolunteerLogin from './pages/VolunteerLogin';
import VolunteerDashboard from './pages/VolunteerDashboard';
import AdminPortal from './pages/AdminPortal';

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/volunteer/login" />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin/portal' : '/volunteer/dashboard'} />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Page 1: Civilian emergency report and triage portal */}
          <Route path="/" element={<CivilianIntake />} />

          {/* Page 2: Innovation and Edge Bluetooth Mesh Simulator Hub */}
          <Route path="/mesh-hub" element={<InnovationHub />} />

          {/* Page 3: Volunteer & Admin Login / Registration */}
          <Route path="/volunteer/login" element={<VolunteerLogin />} />

          {/* Page 4: Volunteer map-driven proximity panel */}
          <Route
            path="/volunteer/dashboard"
            element={
              <ProtectedRoute roles={['volunteer']}>
                <VolunteerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Page 5: Central Command Dispatch & Analytics Center */}
          <Route
            path="/admin/portal"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminPortal />
              </ProtectedRoute>
            }
          />

          {/* Fallback wildcard */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
