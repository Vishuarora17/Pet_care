import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Description from "./pages/Description";

import Dashboard from "./pages/Dashboard";
import Pets from "./pages/Pets";
import AddPet from "./pages/AddPet";
import BookAppointment from "./pages/BookAppointment";
import MyAppointments from "./pages/MyAppointments";
import AppointmentHistory from "./pages/AppointmentHistory";
import PetMedicalHistory from "./pages/PetMedicalHistory";

import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorAppointmentHistory from "./pages/DoctorAppointmentHistory";
import DoctorAddPrescription from "./pages/DoctorAddPrescription";
import AddReport from "./pages/AddReport";

import PetPrescription from "./pages/PetPrescription";

import AdminDashboard from "./pages/AdminDashboard";

/* ================= MARKETPLACE IMPORTS ================= */
import Marketplace from "./pages/MarketPlace";
import ProductDetails from "./pages/ProductDetails";
import CartPage from "./pages/CartPage";
import OrdersPage from "./pages/OrdersPage";
import PaymentSuccess from "./pages/PaymentSuccess";
import AdminMarketplace from "./pages/AdminMarketplace";

/* ================= ERROR BOUNDARY ================= */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "20px", color: "red" }}>
          <h2>Something went wrong!</h2>
          <p>{this.state.error?.toString()}</p>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

/* ================= ROUTES ================= */

function AppRoutes() {
  return (
    <Routes>
      {/* ================= PUBLIC ROUTES ================= */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/description" element={<Description />} />

      {/* ================= OWNER ROUTES ================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pets"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <Pets />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add-pet"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <AddPet />
          </ProtectedRoute>
        }
      />

      <Route
        path="/book-appointment"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <BookAppointment />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-appointments"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <MyAppointments />
          </ProtectedRoute>
        }
      />

      <Route
        path="/appointment-history"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <AppointmentHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/medical-records"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <PetMedicalHistory />
          </ProtectedRoute>
        }
      />

      {/* ================= MARKETPLACE ROUTES ================= */}

      <Route
        path="/marketplace"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <Marketplace />
          </ProtectedRoute>
        }
      />

      <Route
        path="/product/:id"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <ProductDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cart"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <CartPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/orders"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <OrdersPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payment-success"
        element={
          <ProtectedRoute allowedRoles={["OWNER"]}>
            <PaymentSuccess />
          </ProtectedRoute>
        }
      />

      {/* ================= DOCTOR ROUTES ================= */}

      <Route
        path="/doctor-dashboard"
        element={
          <ProtectedRoute allowedRoles={["DOCTOR"]}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/appointments/history"
        element={
          <ProtectedRoute allowedRoles={["DOCTOR"]}>
            <DoctorAppointmentHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/prescription/:petId"
        element={
          <ProtectedRoute allowedRoles={["DOCTOR"]}>
            <DoctorAddPrescription />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/add-report/:petId/:appointmentId"
        element={
          <ProtectedRoute allowedRoles={["DOCTOR"]}>
            <AddReport />
          </ProtectedRoute>
        }
      />

      {/* ================= ADMIN ROUTES ================= */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/marketplace"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminMarketplace />
          </ProtectedRoute>
        }
      />

      {/* ================= SHARED ROUTES ================= */}

      <Route
        path="/pet/:petId/prescriptions"
        element={
          <ProtectedRoute allowedRoles={["OWNER", "DOCTOR"]}>
            <PetPrescription />
          </ProtectedRoute>
        }
      />

      <Route
        path="/prescriptions/:petId"
        element={
          <ProtectedRoute allowedRoles={["OWNER", "DOCTOR"]}>
            <PetPrescription />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

/* ================= MAIN APP ================= */

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Navbar />
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
