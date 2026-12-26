
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";
import { api, saveAuthSession } from "../services/api";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleRegister(e) {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    if (form.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const data = await api.register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password
      });
      saveAuthSession(data.token, data.user);
      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="register-page">

      {/* LEFT SIDE */}

      <div className="register-left">

        <Link to="/" className="login-brand">
          <div className="login-brand-icon">
            <HeartPulse size={28} />
          </div>

          <div>
            <h2>Skinova <span>AI</span></h2>
            <small>SMART SKIN HEALTH</small>
          </div>
        </Link>

        <div className="register-left-content">
          <span className="login-tag">WELCOME TO SKINOVA AI</span>

          <h1>
            Your Skin Health Journey
            <span> Begins Today.</span>
          </h1>

          <p>
            Create your patient account to explore AI-assisted
            skin screening and discover dermatologists.
          </p>

          <div className="register-benefits">
            <p>✓ Explore AI-assisted skin screening</p>
            <p>✓ Save your screening reports</p>
            <p>✓ Discover dermatologists</p>
            <p>✓ Manage appointment requests</p>
          </div>
        </div>

        <p className="login-copyright">
          © 2026 Skinova AI. All rights reserved.
        </p>

      </div>

      {/* RIGHT SIDE */}

      <div className="register-right">

        <div className="register-form-container">

          <div className="mobile-login-brand">
            <HeartPulse size={27} />
            <h2>Skinova <span>AI</span></h2>
          </div>

          <span className="login-welcome">CREATE YOUR ACCOUNT</span>

          <h1>Patient Registration</h1>

          <p className="login-subtitle">
            Enter your details to create your patient account.
          </p>

          <form onSubmit={handleRegister}>

            <label>Full Name</label>
            <div className="login-input-box">
              <User size={19} />
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <label>Email Address</label>
            <div className="login-input-box">
              <Mail size={19} />
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <label>Phone Number</label>
            <div className="login-input-box">
              <Phone size={19} />
              <input
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>

            <label>Password</label>
            <div className="login-input-box">
              <Lock size={19} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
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

            <label>Confirm Password</label>
            <div className="login-input-box">
              <Lock size={19} />
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"} {!loading && <ArrowRight size={18} />}
            </button>

            {message && (
              <p className="login-message">{message}</p>
            )}

          </form>

          <p className="register-text register-login-text">
            Already have an account?
            <Link to="/login"> Sign In</Link>
          </p>

          <p className="register-text register-login-text" style={{ marginTop: "8px" }}>
            Are you a dermatologist?
            <Link to="/doctor-register"> Register as a Doctor</Link>
          </p>

          <Link to="/" className="back-home">
            ← Back to Home
          </Link>

        </div>

      </div>

    </div>
  );
}

export default Register;
