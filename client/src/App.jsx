import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Notifications from './pages/Notifications';

// Seeker
import SeekerDashboard from './pages/seeker/Dashboard';
import Jobs from './pages/seeker/Jobs';
import Applications from './pages/seeker/Applications';
import SkillGap from './pages/seeker/SkillGap';
import Profile from './pages/seeker/Profile';

// Employer
import EmployerDashboard from './pages/employer/Dashboard';
import PostJob from './pages/employer/PostJob';
import EmployerApplicants from './pages/employer/Applicants';
import EmployerFeedback from './pages/employer/Feedback';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminEmployers from './pages/admin/Employers';
import AdminPlacements from './pages/admin/Placements';
import AdminAnalytics from './pages/admin/Analytics';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
        <p>Loading PlaceMe...</p>
      </div>
    );
  }

  return (
    <>
      {user && <Navbar />}
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={user ? <Navigate to={`/${user.role}/dashboard`} /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={`/${user.role}/dashboard`} /> : <Register />} />

        {/* Seeker Routes */}
        <Route path="/seeker/dashboard" element={<ProtectedRoute roles={['seeker']}><SeekerDashboard /></ProtectedRoute>} />
        <Route path="/seeker/jobs" element={<ProtectedRoute roles={['seeker']}><Jobs /></ProtectedRoute>} />
        <Route path="/seeker/applications" element={<ProtectedRoute roles={['seeker']}><Applications /></ProtectedRoute>} />
        <Route path="/seeker/skill-gap" element={<ProtectedRoute roles={['seeker']}><SkillGap /></ProtectedRoute>} />
        <Route path="/seeker/profile" element={<ProtectedRoute roles={['seeker', 'employer']}><Profile /></ProtectedRoute>} />

        {/* Employer Routes */}
        <Route path="/employer/dashboard" element={<ProtectedRoute roles={['employer']}><EmployerDashboard /></ProtectedRoute>} />
        <Route path="/employer/post-job" element={<ProtectedRoute roles={['employer']}><PostJob /></ProtectedRoute>} />
        <Route path="/employer/applicants/:jobId" element={<ProtectedRoute roles={['employer']}><EmployerApplicants /></ProtectedRoute>} />
        <Route path="/employer/feedback" element={<ProtectedRoute roles={['employer']}><EmployerFeedback /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/employers" element={<ProtectedRoute roles={['admin']}><AdminEmployers /></ProtectedRoute>} />
        <Route path="/admin/placements" element={<ProtectedRoute roles={['admin']}><AdminPlacements /></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute roles={['admin']}><AdminAnalytics /></ProtectedRoute>} />

        {/* Shared Routes */}
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

        {/* Default */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </>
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
