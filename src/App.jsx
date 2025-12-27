import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import DoctorRegister from './pages/DoctorRegister';
import AdminDashboard from './pages/AdminDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientManagement from './pages/PatientManagement';
import DoctorProfile from './pages/DoctorProfile';
import DoctorReportPage from './pages/DoctorReportPage';
import DoctorOwnReportPage from './pages/DoctorOwnReportPage';
import DoctorInactivePage from './pages/DoctorInactivePage';

import ProtectedRoute from './components/ProtectedRoute';
import DoctorLayout from './components/DoctorLayout';

import { Toaster } from 'react-hot-toast';


function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/doctor-register" element={<DoctorRegister />} />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/doctor-report/:doctorId"
            element={
              <ProtectedRoute role="admin">
                <DoctorReportPage />
              </ProtectedRoute>
            }
          />

          {/* Doctor Report - No Sidebar */}
          <Route
            path="/doctor/report"
            element={
              <ProtectedRoute role="doctor">
                <DoctorOwnReportPage />
              </ProtectedRoute>
            }
          />


          {/* Inactive Doctor Page */}
          <Route
            path="/doctor/inactive"
            element={
              <ProtectedRoute role="doctor">
                <DoctorInactivePage />
              </ProtectedRoute>
            }
          />

          {/* Doctor Routes with Layout */}
          <Route
            path="/doctor"
            element={
              <ProtectedRoute role="doctor">
                <DoctorLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DoctorDashboard />} />
            {/* <Route path="report" element={<DoctorOwnReportPage />} /> Removed from here */}
            <Route path="patients" element={<PatientManagement />} />
            <Route path="profile" element={<DoctorProfile />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
