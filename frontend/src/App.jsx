import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ConfigProvider, theme as antTheme, App as AntApp } from 'antd'
import { AnimatePresence } from 'framer-motion'
import { useTheme } from '@/hooks/useTheme'
import { lightTheme, darkTheme } from '@/config/antdTheme'
import { AuthProvider } from '@/contexts/AuthContext'
import { SocketProvider } from '@/contexts/SocketContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { AuthLayout } from '@/components/layouts/AuthLayout'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { RoleRoute } from '@/components/common/RoleRoute'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPatientPage from '@/pages/auth/RegisterPatientPage'
import RegisterDoctorPage from '@/pages/auth/RegisterDoctorPage'
import RegisterLabTechPage from '@/pages/auth/RegisterLabTechPage'
import PendingApprovalPage from '@/pages/auth/PendingApprovalPage'
import PatientDashboard from '@/pages/patient/PatientDashboard'
import DoctorSearchPage from '@/pages/patient/DoctorSearchPage'
import SymptomSearchPage from '@/pages/patient/SymptomSearchPage'
import BookAppointmentPage from '@/pages/patient/BookAppointmentPage'
import MyAppointmentsPage from '@/pages/patient/MyAppointmentsPage'
import MedicalVaultPage from '@/pages/patient/MedicalVaultPage'
import QueueTrackerPage from '@/pages/patient/QueueTrackerPage'
import PatientProfilePage from '@/pages/patient/ProfilePage'
import PatientVideoPage from '@/pages/patient/VideoConsultPage'
import DoctorDashboard from '@/pages/doctor/DoctorDashboard'
import OPDQueuePage from '@/pages/doctor/OPDQueuePage'
import PatientHistoryPage from '@/pages/doctor/PatientHistoryPage'
import CreatePrescriptionPage from '@/pages/doctor/CreatePrescriptionPage'
import RequestLabTestPage from '@/pages/doctor/RequestLabTestPage'
import WalkInPatientPage from '@/pages/doctor/WalkInPatientPage'
import ManageSlotsPage from '@/pages/doctor/ManageSlotsPage'
import DoctorProfilePage from '@/pages/doctor/ProfilePage'
import DoctorVideoPage from '@/pages/doctor/VideoConsultPage'
import LabDashboard from '@/pages/lab/LabDashboard'
import TestQueuePage from '@/pages/lab/TestQueuePage'
import TestDetailPage from '@/pages/lab/TestDetailPage'
import EnterResultsPage from '@/pages/lab/EnterResultsPage'
import LabInventoryPage from '@/pages/lab/InventoryPage'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import VerificationPage from '@/pages/admin/VerificationPage'
import UserManagementPage from '@/pages/admin/UserManagementPage'
import BedGridPage from '@/pages/admin/BedGridPage'
import PharmacyPage from '@/pages/admin/PharmacyPage'
import InventoryApprovalsPage from '@/pages/admin/InventoryApprovalsPage'
import EmergencyModePage from '@/pages/admin/EmergencyModePage'
import ChatPage from '@/pages/common/ChatPage'
import ConversationPage from '@/pages/common/ConversationPage'
import NotificationsPage from '@/pages/common/NotificationsPage'
import LandingPage from '@/pages/LandingPage'

function AppRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/patient" element={<RegisterPatientPage />} />
          <Route path="/register/doctor" element={<RegisterDoctorPage />} />
          <Route path="/register/lab-tech" element={<RegisterLabTechPage />} />
          <Route path="/pending-approval" element={<PendingApprovalPage />} />
        </Route>
        <Route element={<RoleRoute allowedRoles={['patient']}><DashboardLayout /></RoleRoute>}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/search-doctors" element={<DoctorSearchPage />} />
          <Route path="/patient/symptom-search" element={<SymptomSearchPage />} />
          <Route path="/patient/book/:doctorId" element={<BookAppointmentPage />} />
          <Route path="/patient/appointments" element={<MyAppointmentsPage />} />
          <Route path="/patient/medical-vault" element={<MedicalVaultPage />} />
          <Route path="/patient/queue/:doctorId" element={<QueueTrackerPage />} />
          <Route path="/patient/profile" element={<PatientProfilePage />} />
          <Route path="/patient/video/:appointmentId" element={<PatientVideoPage />} />
        </Route>
        <Route element={<RoleRoute allowedRoles={['doctor']}><DashboardLayout /></RoleRoute>}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/opd" element={<OPDQueuePage />} />
          <Route path="/doctor/patient/:patientId" element={<PatientHistoryPage />} />
          <Route path="/doctor/prescribe/:appointmentId" element={<CreatePrescriptionPage />} />
          <Route path="/doctor/lab-request/:appointmentId" element={<RequestLabTestPage />} />
          <Route path="/doctor/walk-in" element={<WalkInPatientPage />} />
          <Route path="/doctor/slots" element={<ManageSlotsPage />} />
          <Route path="/doctor/profile" element={<DoctorProfilePage />} />
          <Route path="/doctor/video/:appointmentId" element={<DoctorVideoPage />} />
        </Route>
        <Route element={<RoleRoute allowedRoles={['labTechnician']}><DashboardLayout /></RoleRoute>}>
          <Route path="/lab/dashboard" element={<LabDashboard />} />
          <Route path="/lab/queue" element={<TestQueuePage />} />
          <Route path="/lab/test/:testId" element={<TestDetailPage />} />
          <Route path="/lab/results/:testId" element={<EnterResultsPage />} />
          <Route path="/lab/inventory" element={<LabInventoryPage />} />
        </Route>
        <Route element={<RoleRoute allowedRoles={['admin']}><DashboardLayout /></RoleRoute>}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/verifications" element={<VerificationPage />} />
          <Route path="/admin/users" element={<UserManagementPage />} />
          <Route path="/admin/beds" element={<BedGridPage />} />
          <Route path="/admin/pharmacy" element={<PharmacyPage />} />
          <Route path="/admin/inventory" element={<InventoryApprovalsPage />} />
          <Route path="/admin/emergency" element={<EmergencyModePage />} />
        </Route>
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/chat/:userId" element={<ConversationPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="/" element={<LandingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

function App() {
  const { isDark } = useTheme()
  const currentTheme = isDark ? darkTheme : lightTheme

  return (
    <ConfigProvider
      theme={{
        ...currentTheme,
        algorithm: isDark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      }}
    >
      <AntApp>
        <BrowserRouter>
          <AuthProvider>
            <SocketProvider>
              <NotificationProvider>
                <AppRoutes />
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: isDark ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                      color: isDark ? '#f1f5f9' : '#0a0a0a',
                      backdropFilter: 'blur(12px)',
                      border: `1px solid ${isDark ? 'rgba(51,65,85,0.3)' : 'rgba(226,232,240,0.3)'}`,
                      borderRadius: '12px',
                      boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(0,0,0,0.06)',
                    },
                  }}
                />
              </NotificationProvider>
            </SocketProvider>
          </AuthProvider>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  )
}

export default App
