
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import { api, saveAuthSession } from "../services/api";

function Login() {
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
      const data = await api.login({ email, password });
      saveAuthSession(data.token, data.user);
      navigate("/dashboard");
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
            YOUR SKIN HEALTH MATTERS
          </span>

          <h1>
            A Healthier Skin Journey
            <span> Starts Here.</span>
          </h1>

          <p>
            Explore AI-assisted skin screening and connect
            with dermatologists through Skinova AI.
          </p>

          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800"
            alt="Dermatologist"
            className="login-doctor-image"
          />

          <div className="login-trust">
            <ShieldCheck size={20} />
            <span>Privacy-focused patient experience</span>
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

          <h1>Patient Login</h1>

          <p className="login-subtitle">
            Enter your details to access your account.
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

            <div className="login-options">
              <label className="remember-label">
                <input type="checkbox" />
                Remember me
              </label>

              <Link to="/forgot-password">
                Forgot password?
              </Link>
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
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <p className="login-security">
            <ShieldCheck size={16} />
            Your personal information deserves care and privacy.
          </p>

          <Link to="/" className="back-home">
            ← Back to Home
          </Link>

        </div>

      </div>

    </div>
  );
}

export default Login;
