import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { api, saveAuthSession } from "../services/api";

function DoctorLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const data = await api.loginDoctor({ email, password });
      saveAuthSession(data.token, { ...data.doctor, role: "doctor" });
      navigate("/doctor-dashboard");
    } catch (error) {
      setMessage(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      {/* LEFT SIDE */}
      <div className="login-left">
        <Link to="/" className="login-brand">
          <div className="login-brand-icon">
            <HeartPulse size={28} />
          </div>

          <div>
            <h2>Skinova <span>AI</span></h2>
            <small>SMART SKIN HEALTH</small>
          </div>
        </Link>

        <div className="login-left-content">
          <span className="login-tag">
            FOR DERMATOLOGISTS
          </span>

          <h1>
            Manage Your Practice
            <span> Efficiently.</span>
          </h1>

          <p>
            Access your doctor dashboard to view appointments,
            manage patient requests, and grow your practice.
          </p>

          <img
            src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=800"
            alt="Doctor"
            className="login-doctor-image"
          />

          <div className="login-trust">
            <ShieldCheck size={20} />
            <span>Secure doctor portal for healthcare professionals</span>
          </div>
        </div>

        <p className="login-copyright">
          © 2026 Skinova AI. All rights reserved.
        </p>
      </div>

      {/* RIGHT SIDE */}
      <div className="login-right">
        <div className="login-form-container">
          <div className="mobile-login-brand">
            <HeartPulse size={27} />
            <h2>Skinova <span>AI</span></h2>
          </div>

          <span className="login-welcome">WELCOME BACK</span>

          <h1>Doctor Login</h1>

          <p className="login-subtitle">
            Enter your credentials to access your dashboard.
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>

            <div className="login-input-box">
              <Mail size={19} />
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>

            <div className="login-input-box">
              <Lock size={19} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? "Signing In..." : "Sign In"} {!loading && <ArrowRight size={18} />}
            </button>

            {message && (
              <p className="login-message">{message}</p>
            )}
          </form>

          <div className="login-divider">
            <span>NEW TO SKINOVA AI?</span>
          </div>

          <p className="register-text">
            Don't have a doctor account?
            <Link to="/doctor-register"> Register as Doctor</Link>
          </p>

          <p className="login-security">
            <ShieldCheck size={16} />
            Your professional information is secure.
          </p>

          <Link to="/" className="back-home">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DoctorLogin;
