import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AppLayout } from './layouts/AppLayout';
import { StaffOnly, AdminOnly, LiaisonOnly } from './components/StaffOnly';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { StudentsPage } from './pages/StudentsPage';
import { StudentFormPage } from './pages/StudentFormPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { PeriodsPage } from './pages/PeriodsPage';
import { AttendancePage } from './pages/AttendancePage';
import { AttendanceHistoryPage } from './pages/AttendanceHistoryPage';
import { AttendanceReportsPage } from './pages/AttendanceReportsPage';
import { BooksPage } from './pages/BooksPage';
import { ExamConfigPage } from './pages/ExamConfigPage';
import { ExamMarksPage } from './pages/ExamMarksPage';
import { ExamProgressPage } from './pages/ExamProgressPage';
import { ExamResultsPage } from './pages/ExamResultsPage';
import { PrintResultPage } from './pages/PrintResultPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { BatchesPage } from './pages/BatchesPage';
import { UsersPage } from './pages/UsersPage';
import { ParentLiaisonPage } from './pages/ParentLiaisonPage';

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-full items-center justify-center bg-background text-on-surface-variant">
        Loading…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function StaffLayout() {
  return (
    <StaffOnly>
      <Outlet />
    </StaffOnly>
  );
}

function AdminLayout() {
  return (
    <AdminOnly>
      <Outlet />
    </AdminOnly>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <Protected>
            <AppLayout />
          </Protected>
        }
      >
        <Route
          path="liaison"
          element={
            <LiaisonOnly>
              <ParentLiaisonPage />
            </LiaisonOnly>
          }
        />
        <Route element={<StaffLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="students/new" element={<StudentFormPage />} />
          <Route path="students/:id/edit" element={<StudentFormPage />} />
          <Route path="students/:id" element={<StudentProfilePage />} />
          <Route path="batches" element={<BatchesPage />} />
          <Route path="periods" element={<PeriodsPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="attendance/history" element={<AttendanceHistoryPage />} />
          <Route path="attendance/reports" element={<AttendanceReportsPage />} />
          <Route path="books" element={<BooksPage />} />
          <Route path="exams/config" element={<ExamConfigPage />} />
          <Route path="exams/marks" element={<ExamMarksPage />} />
          <Route path="exams/progress/:studentId?" element={<ExamProgressPage />} />
          <Route path="exams/results" element={<ExamResultsPage />} />
          <Route path="exams/results/:studentId/print" element={<PrintResultPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route element={<AdminLayout />}>
            <Route path="users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}