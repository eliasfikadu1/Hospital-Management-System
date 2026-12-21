import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public Pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";

// Management Pages
import Dashboard from "./pages/Dashboard";
import DoctorPage from "./pages/DoctorPage";
import PatientPage from "./pages/PatientPage";
import NursePage from "./pages/NursePage";
import AppointmentPage from "./pages/AppointmentPage";
import MedicalRecordsPage from "./pages/MedicalRecordsPage";
import PrescriptionPage from "./pages/prescriptionsPage";
import LaboratoryPage from "./pages/LaboratoryPage";
import BillingPage from "./pages/BillingPage";
import ReportsPage from "./pages/ReportsPage";

// Role Dashboards
import DoctorDashboard from "./pages/DoctorDashboard";
import NurseDashboard from "./pages/NurseDashboard";
import PatientDashboard from "./pages/PatientDashboard";

// Route Protection
import ProtectedRoute from "./ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/unauthorized"
          element={<UnauthorizedPage />}
        />

        {/* ADMIN ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/patients" element={<PatientPage />} />
          <Route path="/admin/patients" element={<PatientPage />} />

          <Route path="/doctors" element={<DoctorPage />} />
          <Route path="/admin/doctors" element={<DoctorPage />} />

          <Route path="/nurses" element={<NursePage />} />
          <Route path="/admin/nurses" element={<NursePage />} />

          <Route path="/appointments" element={<AppointmentPage />} />
          <Route path="/medicalrecords" element={<MedicalRecordsPage />} />
          <Route path="/prescriptions" element={<PrescriptionPage />} />
          <Route path="/laboratory" element={<LaboratoryPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>

        {/* DOCTOR ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["doctor"]} />}>
          <Route
            path="/doctor/dashboard"
            element={<DoctorDashboard />}
          />

          <Route
            path="/doctor/patients"
            element={<PatientPage />}
          />

          <Route
            path="/doctor/appointments"
            element={<AppointmentPage />}
          />

          <Route
            path="/doctor/medicalrecords"
            element={<MedicalRecordsPage />}
          />

          <Route
            path="/doctor/prescriptions"
            element={<PrescriptionPage />}
          />

          <Route
            path="/doctor/laboratory"
            element={<LaboratoryPage />}
          />
        </Route>

        {/* NURSE ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["nurse"]} />}>
          <Route
            path="/nurse/dashboard"
            element={<NurseDashboard />}
          />

          <Route
            path="/nurse/patients"
            element={<PatientPage />}
          />

          <Route
            path="/nurse/appointments"
            element={<AppointmentPage />}
          />

          <Route
            path="/nurse/laboratory"
            element={<LaboratoryPage />}
          />
        </Route>

        {/* PATIENT ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
          <Route
            path="/patient/dashboard"
            element={<PatientDashboard />}
          />

          <Route
            path="/patient/appointments"
            element={<AppointmentPage />}
          />
        </Route>
        {/* 404 PAGE */}
        <Route
          path="*"
          element={<h1>404 - Page Not Found</h1>}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;