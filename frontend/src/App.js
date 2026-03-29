import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/authStore';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { LanguageProvider } from './contexts/LanguageContext';
import WhatsAppButton from './components/common/WhatsAppButton';

// Public Pages
import Home from './pages/public/Home';
import Rooms from './pages/public/Rooms';
import RoomDetail from './pages/public/RoomDetail';
import Login from './pages/public/Login';
import Register from './pages/public/Register';

// Customer Pages
import CustomerLayout from './pages/customer/CustomerLayout';
import MyBookings from './pages/customer/MyBookings';
import Profile from './pages/customer/Profile';
import Feedback from './pages/customer/Feedback';

// Receptionist Pages
import ReceptionistLayout from './pages/receptionist/ReceptionistLayout';
import ReceptionistDashboard from './pages/receptionist/Dashboard';
import ReceptionistBookings from './pages/receptionist/Bookings';
import RoomGrid from './pages/receptionist/RoomGrid';
import BillGenerator from './pages/receptionist/BillGenerator';
import WalkIn from './pages/receptionist/WalkIn';
import ReceptionistMaintenance from './pages/receptionist/Maintenance';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/Dashboard';
import ManageRooms from './pages/admin/ManageRooms';
import ManageStaff from './pages/admin/ManageStaff';
import AllBookings from './pages/admin/AllBookings';
import Reports from './pages/admin/Reports';
import Inventory from './pages/admin/Inventory';
import MaintenanceAdmin from './pages/admin/MaintenanceAdmin';
import FeedbackAdmin from './pages/admin/FeedbackAdmin';
import Enquiries from './pages/admin/Enquiries';
import Customers from './pages/admin/Customers';
import Settings from './pages/admin/Settings';

// Worker Pages
import WorkerLayout from './pages/worker/WorkerLayout';
import MyTasks from './pages/worker/MyTasks';
import ReportIssue from './pages/worker/ReportIssue';
import WorkerSchedule from './pages/worker/Schedule';

const WORKER_ROLES = ['housekeeping', 'kitchen', 'server'];
const STAFF_ROLES = ['receptionist', 'manager', ...WORKER_ROLES];
const ADMIN_ROLES = ['admin', 'manager'];
const RECEP_ROLES = ['receptionist', 'admin', 'manager'];

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <WhatsAppButton />
          <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:id" element={<RoomDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<Home />} />
          <Route path="/contact" element={<Home />} />

          {/* Customer Routes */}
          <Route element={<ProtectedRoute roles={['customer']}><CustomerLayout /></ProtectedRoute>}>
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/my-feedback" element={<Feedback />} />
          </Route>

          {/* Receptionist Routes */}
          <Route element={<ProtectedRoute roles={RECEP_ROLES}><ReceptionistLayout /></ProtectedRoute>}>
            <Route path="/receptionist/dashboard" element={<ReceptionistDashboard />} />
            <Route path="/receptionist/bookings" element={<ReceptionistBookings />} />
            <Route path="/receptionist/rooms" element={<RoomGrid />} />
            <Route path="/receptionist/bill" element={<BillGenerator />} />
            <Route path="/receptionist/walkin" element={<WalkIn />} />
            <Route path="/receptionist/maintenance" element={<ReceptionistMaintenance />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute roles={ADMIN_ROLES}><AdminLayout /></ProtectedRoute>}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/rooms" element={<ManageRooms />} />
            <Route path="/admin/staff" element={<ManageStaff />} />
            <Route path="/admin/bookings" element={<AllBookings />} />
            <Route path="/admin/reports" element={<Reports />} />
            <Route path="/admin/inventory" element={<Inventory />} />
            <Route path="/admin/maintenance" element={<MaintenanceAdmin />} />
            <Route path="/admin/feedback" element={<FeedbackAdmin />} />
            <Route path="/admin/enquiries" element={<Enquiries />} />
            <Route path="/admin/customers" element={<Customers />} />
            <Route path="/admin/settings" element={<Settings />} />
          </Route>

          {/* Worker Routes */}
          <Route element={<ProtectedRoute roles={WORKER_ROLES}><WorkerLayout /></ProtectedRoute>}>
            <Route path="/worker/tasks" element={<MyTasks />} />
            <Route path="/worker/report" element={<ReportIssue />} />
            <Route path="/worker/schedule" element={<WorkerSchedule />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
