import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from "@/app/components/ui/theme-provider";
import { TriageProvider } from '@/app/contexts/TriageContext';

// Layouts
import AuthLayout from '@/app/layouts/AuthLayout';
import DashboardLayout from '@/app/layouts/DashboardLayout';

// Pages
import Login from '@/app/pages/Login';
import DashboardPage from '@/app/pages/DashboardPage';
import CheckupPage from '@/app/pages/CheckupPage';
import PatientsPage from '@/app/pages/PatientsPage';
import AppointmentPage from '@/app/pages/AppointmentPage';
import { VisionAI } from '@/app/components/VisionAI';
import { AcousticAI } from '@/app/components/AcousticAI';
import { ClinicalRules } from '@/app/components/ClinicalRules';
import { Results } from '@/app/components/Results';

export default function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <TriageProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
            </Route>

            {/* Protected Routes */}
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/checkup" element={<CheckupPage />} />
              <Route path="/patients" element={<PatientsPage />} />
              <Route path="/appointments" element={<AppointmentPage />} />
              <Route path="/vision-ai" element={<VisionAI />} />
              <Route path="/acoustic-ai" element={<AcousticAI />} />
              <Route path="/clinical-rules" element={<ClinicalRules />} />
              <Route path="/results" element={<Results />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </TriageProvider>
    </ThemeProvider>
  );
}
