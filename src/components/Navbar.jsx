import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, HeartPulse, UserRound, Stethoscope } from "lucide-react";
import { useApp } from "../context/AppContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useApp();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <div className="brand-icon">
          <HeartPulse size={27} />
        </div>
        <div>
          <h2>Skinova <span>AI</span></h2>
          <small>SMART SKIN HEALTH</small>
        </div>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/" onClick={() => setMenuOpen(false)}>
          {t("home")}
        </Link>

        <Link to="/login" className="nav-login" onClick={() => setMenuOpen(false)}>
          <UserRound size={17} /> {t("patientLogin")}
        </Link>

        <Link to="/doctor-login" className="nav-doctor" onClick={() => setMenuOpen(false)}>
          <Stethoscope size={17} /> {t("doctorLogin")}
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
