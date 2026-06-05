import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import { DashboardLayout } from './layouts/DashboardLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherRegister from './pages/admin/TeacherRegister';
import StudentRegister from './pages/admin/StudentRegister';
import GroupView from './pages/teacher/GroupView';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TaskAssignment from './pages/teacher/TaskAssignment';
import SubmissionReview from './pages/teacher/SubmissionReview';
import TaskView from './pages/student/TaskView';
import StudentDashboard from './pages/student/StudentDashboard';
import ChatInterface from './pages/common/ChatInterface';
import ResourceManager from './pages/teacher/ResourceManager';
import StudentResources from './pages/student/StudentResources';
import AdminAnalytics from './pages/admin/AdminAnalytics';

import Landing from './pages/Landing';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  if (!isAuthenticated) return <Navigate to="/login" />;

  if (allowedRoles && user) {
    const userRole = user.role.toUpperCase();
    if (!allowedRoles.includes(userRole)) {
      // User not authorized for this route, redirect to home which handles redirection
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;

  const role = user.role.toUpperCase();

  switch (role) {
    case 'ADMIN': return <Navigate to="/admin/dashboard" replace />;
    case 'TEACHER': return <Navigate to="/teacher/dashboard" replace />;
    case 'STUDENT': return <Navigate to="/student/dashboard" replace />;
    default: return <Navigate to="/login" replace />;
  }
};

import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<RoleRedirect />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/teachers" element={<ProtectedRoute allowedRoles={['ADMIN']}><TeacherRegister /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['ADMIN']}><StudentRegister /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminAnalytics /></ProtectedRoute>} />

          {/* Teacher Routes */}
          <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherDashboard /></ProtectedRoute>} />
          <Route path="/teacher/groups" element={<ProtectedRoute allowedRoles={['TEACHER']}><GroupView /></ProtectedRoute>} />
          <Route path="/teacher/tasks" element={<ProtectedRoute allowedRoles={['TEACHER']}><TaskAssignment /></ProtectedRoute>} />
          <Route path="/teacher/reviews" element={<ProtectedRoute allowedRoles={['TEACHER']}><SubmissionReview /></ProtectedRoute>} />
          <Route path="/teacher/resources" element={<ProtectedRoute allowedRoles={['TEACHER']}><ResourceManager /></ProtectedRoute>} />

          {/* Student Routes */}
          <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/tasks" element={<ProtectedRoute allowedRoles={['STUDENT']}><TaskView /></ProtectedRoute>} />
          <Route path="/student/resources" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentResources /></ProtectedRoute>} />

          {/* Common Routes */}
          <Route path="/chat" element={<ProtectedRoute allowedRoles={['TEACHER', 'STUDENT']}><ChatInterface /></ProtectedRoute>} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
