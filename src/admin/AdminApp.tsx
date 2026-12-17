import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, RequireAuth, RequireSuperAdmin } from './auth/AuthProvider';
import { FeedbackProvider } from './feedback/FeedbackProvider';
import AdminLayout from './AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectFormPage from './pages/ProjectFormPage';
import CategoriesPage from './pages/CategoriesPage';
import ServicesPage from './pages/ServicesPage';
import TeamPage from './pages/TeamPage';
import ClientsPage from './pages/ClientsPage';
import HomeContentPage from './pages/HomeContentPage';
import ContactPage from './pages/ContactPage';
import MessagesPage from './pages/MessagesPage';
import SettingsPage from './pages/SettingsPage';
import AdminsPage from './pages/AdminsPage';

/** Everything under /admin. Loaded lazily so public visitors never download it. */
export default function AdminApp() {
  return (
    <AuthProvider>
      <FeedbackProvider>
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route
            element={
              <RequireAuth>
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/new" element={<ProjectFormPage key="new" />} />
            <Route path="projects/:id" element={<ProjectFormPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="home" element={<HomeContentPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route
              path="admins"
              element={
                <RequireSuperAdmin>
                  <AdminsPage />
                </RequireSuperAdmin>
              }
            />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </FeedbackProvider>
    </AuthProvider>
  );
}
