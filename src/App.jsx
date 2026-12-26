

import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import SkinAnalysis from "./pages/SkinAnalysis";
import AnalysisResult from "./pages/AnalysisResult";
import MyReports from "./pages/MyReports";
import Doctors from "./pages/Doctors";
import DoctorRegister from "./pages/DoctorRegister";
import DoctorLogin from "./pages/DoctorLogin";
import Appointment from "./pages/Appointment";
import MyAppointments from "./pages/MyAppointments";
import Settings from "./pages/Settings";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
            </>
          }
        />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/doctor-login" element={<DoctorLogin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/analysis" element={<SkinAnalysis />} />
        <Route path="/results" element={<AnalysisResult />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctor-register" element={<DoctorRegister />} />
        <Route path="/appointment" element={<Appointment />} />
        <Route path="/my-appointments" element={<MyAppointments />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
