import { Routes, Route } from "react-router-dom";

import HomePage from "../pages/public/HomePage";
import LoginPage from "../pages/public/LoginPage";
import RegisterPage from "../pages/public/RegisterPage";

import StudentDashboard from "../pages/student/StudentDashboard";
import CompleteProfilePage from "../pages/student/CompleteProfilePage";
import ApplyPassPage from "../pages/student/ApplyPassPage";
import ApplicationHistoryPage from "../pages/student/ApplicationHistoryPage";
import ProfilePage from "../pages/student/ProfilePage";
import NotificationsPage from "../pages/student/NotificationsPage";

import AdminLoginPage from "../pages/admin/AdminLoginPage";
import AdminDashboard from "../pages/admin/AdminDashboard";
import PassGenerationPage from "../pages/admin/PassGenerationPage";
import AllStudentsPage from "../pages/admin/AllStudentsPage";
import StudentDetailPage from "../pages/admin/StudentDetailPage";

import AdminNotificationsPage from "../pages/admin/AdminNotificationsPage";
import AdminVerificationsPage from "../pages/admin/AdminVerificationsPage";
import AdminVerificationDetailPage from "../pages/admin/AdminVerificationDetailPage";

import PassPrintPage from "../pages/admin/PassPrintPage";

import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/admin/notifications" element={<AdminNotificationsPage />} />

      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile-complete"
        element={
          <ProtectedRoute>
            <CompleteProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/apply-pass"
        element={
          <ProtectedRoute>
            <ApplyPassPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/history"
        element={
          <ProtectedRoute>
            <ApplicationHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/notifications"
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/verifications" element={<AdminVerificationsPage />} />
      <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
      <Route
        path="/admin/verifications/:uid/:applicationId"
        element={<AdminVerificationDetailPage />}
      />
      <Route path="/admin/pass-generation" element={<PassGenerationPage />} />
      <Route path="/admin/students" element={<AllStudentsPage />} />
      <Route path="/admin/student/:id" element={<StudentDetailPage />} />

      <Route path="/admin/verifications" element={<AdminVerificationsPage />} />
<Route path="/admin/verifications/:uid/:applicationId" element={<AdminVerificationDetailPage />} />
<Route path="/admin/pass-generation" element={<PassGenerationPage />} />
<Route path="/admin/pass-print/:uid/:applicationId" element={<PassPrintPage />} />
    </Routes>
  );
}

export default AppRoutes;