import { useState } from "react";
import { Link } from "react-router-dom";
import {
  HeartPulse,
  Stethoscope,
  LocateFixed,
  Upload,
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Clock,
  MapPin,
  Building2,
} from "lucide-react";
import { api, resolveMediaUrl } from "../services/api";
import { getBrowserCoordinates } from "../services/location";

const SPECIALIZATIONS = [
  "Dermatologist",
  "Clinical Dermatologist",
  "Cosmetic Dermatologist",
  "Pediatric Dermatologist",
  "Skin Specialist",
  "Trichologist",
  "Venereologist",
];

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatTime12Hour(timeValue) {
  if (!timeValue) return "";
  const [hourStr, minuteStr] = timeValue.split(":");
  let hour = Number(hourStr);
  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${String(hour).padStart(2, "0")}:${minuteStr} ${period}`;
}

function DoctorRegister() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    specialization: "Dermatologist",
    experience: "",
    hospitalName: "",
    hospitalAddress: "",
    city: "",
    district: "",
    area: "",
    latitude: "",
    longitude: "",
    fee: "",
    startTime: "09:00",
    endTime: "17:00",
  });

  const [selectedDays, setSelectedDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registeredDoctor, setRegisteredDoctor] = useState(null);

  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  function toggleDay(day) {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]
    );
  }

  function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Profile photo must be a valid image file (JPG, JPEG, PNG).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile photo must be smaller than 5 MB.");
      return;
    }

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError("");
  }

  function removePhoto() {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhoto(null);
    setPhotoPreview("");
  }

  async function handleDetectGps() {
    setGpsLoading(true);
    setGpsMessage("");
    setError("");

    try {
      const coords = await getBrowserCoordinates();
      const lat = coords.latitude.toFixed(6);
      const lon = coords.longitude.toFixed(6);

      setForm((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lon,
      }));

      try {
        const resolved = await api.reverseGeocode(coords.latitude, coords.longitude);
        setForm((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lon,
          city: resolved.city && resolved.city !== "Unknown City" ? resolved.city : prev.city,
          district:
            resolved.district && resolved.district !== "Unknown District"
              ? resolved.district
              : prev.district,
          area: resolved.area && resolved.area !== "Unknown Area" ? resolved.area : prev.area,
        }));
        setGpsMessage("GPS coordinates and address fields filled successfully.");
      } catch {
        setGpsMessage("GPS coordinates detected. Please fill City, District, and Area manually.");
      }
    } catch (gpsErr) {
      setError(
        gpsErr?.message ||
          "Could not detect GPS location. You can enter coordinates manually."
      );
    } finally {
      setGpsLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (selectedDays.length === 0) {
      setError("Please select at least one available appointment day.");
      return;
    }

    if (!form.startTime || !form.endTime) {
      setError("Please select appointment start and end timings.");
      return;
    }

    if (!photo) {
      setError("Please upload a profile photo.");
      return;
    }

    const timings = `${formatTime12Hour(form.startTime)} - ${formatTime12Hour(form.endTime)}`;

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("email", form.email);
    formData.append("password", form.password);
    formData.append("phone", form.phone);
    formData.append("specialization", form.specialization);
    formData.append("experience", form.experience);
    formData.append("hospital_name", form.hospitalName);
    formData.append("hospital_address", form.hospitalAddress);
    formData.append("city", form.city);
    formData.append("district", form.district);
    formData.append("area", form.area);
    formData.append("latitude", form.latitude);
    formData.append("longitude", form.longitude);
    formData.append("fee", form.fee);
    formData.append("available_days", JSON.stringify(selectedDays));
    formData.append("available_timings", timings);
    formData.append("photo", photo);

    setSubmitting(true);
    try {
      const data = await api.registerDoctor(formData);
      setRegisteredDoctor(data.doctor);
    } catch (err) {
      setError(err.message || "Doctor registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (registeredDoctor) {
    return (
      <div className="doc-reg-page">
        <header className="analysis-header">
          <Link to="/" className="analysis-logo">
            <HeartPulse size={29} />
            <h2>Skinova <span>AI</span></h2>
          </Link>
          <Link to="/doctors" className="analysis-back">
            View Doctors
          </Link>
        </header>

        <section className="doc-reg-success-card">
          <CheckCircle2 size={58} className="doc-reg-success-icon" />
          <h1>Doctor Account Registered!</h1>
          <p>Your profile is now saved and listed in the dermatologists directory.</p>

          <div className="doc-reg-summary">
            {registeredDoctor.image && (
              <img
                src={resolveMediaUrl(registeredDoctor.image)}
                alt={registeredDoctor.name}
                className="doc-reg-summary-photo"
              />
            )}

            <div className="doc-reg-summary-details">
              <h2>{registeredDoctor.name}</h2>
              <p><strong>Specialization:</strong> {registeredDoctor.specialization}</p>
              <p><strong>Clinic / Hospital:</strong> {registeredDoctor.hospital_name}</p>
              <p><strong>Address:</strong> {registeredDoctor.hospital_address}</p>
              <p>
                <strong>Location:</strong> {registeredDoctor.area}, {registeredDoctor.district}, {registeredDoctor.city}
              </p>
              {registeredDoctor.latitude !== null && registeredDoctor.longitude !== null && (
                <p>
                  <strong>GPS:</strong> {registeredDoctor.latitude}, {registeredDoctor.longitude}
                </p>
              )}
              <p><strong>Consultation Fee:</strong> {registeredDoctor.fee}</p>
              <p><strong>Available Days:</strong> {(registeredDoctor.available_days || []).join(", ")}</p>
              <p><strong>Timings:</strong> {registeredDoctor.available_timings}</p>
              <p><strong>Phone:</strong> {registeredDoctor.phone}</p>
              <p><strong>Email:</strong> {registeredDoctor.email}</p>
            </div>
          </div>

          <div className="doc-reg-success-actions">
            <Link to="/doctors" className="primary-btn">
              View in Doctors Directory <ArrowRight size={17} />
            </Link>
            <Link to="/dashboard" className="location-btn-secondary">
              Go to Dashboard
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="doc-reg-page">
      <header className="analysis-header">
        <Link to="/" className="analysis-logo">
          <HeartPulse size={29} />
          <h2>Skinova <span>AI</span></h2>
        </Link>

        <Link to="/doctors" className="analysis-back">
          <ArrowLeft size={16} /> Back to Doctors
        </Link>
      </header>

      <section className="analysis-heading">
        <span>FOR DERMATOLOGISTS &amp; CLINICS</span>
        <h1>Doctor Registration</h1>
        <p>
          Create your doctor profile so patients near your clinic can discover you
          and book appointments.
        </p>
      </section>

      <form className="doc-reg-form" onSubmit={handleSubmit}>
        {/* PROFILE PHOTO */}
        <section className="doc-reg-card">
          <div className="doc-reg-card-title">
            <Stethoscope size={21} />
            <div>
              <h2>Profile Photo &amp; Identity</h2>
              <p>Upload a clear professional photo and account credentials.</p>
            </div>
          </div>

          <div className="doc-reg-photo-row">
            <div className="doc-reg-photo-preview">
              {photoPreview ? (
                <img src={photoPreview} alt="Doctor preview" />
              ) : (
                <Upload size={28} />
              )}
            </div>

            <div className="doc-reg-photo-controls">
              <label className="doc-reg-upload-btn">
                <Upload size={16} />
                {photo ? "Change Photo" : "Upload Profile Photo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handlePhoto}
                />
              </label>
              {photo && (
                <button
                  type="button"
                  className="location-btn-secondary"
                  onClick={removePhoto}
                >
                  <X size={15} /> Remove
                </button>
              )}
              <small>JPG, PNG, or WEBP · Max 5 MB (required)</small>
            </div>
          </div>

          <div className="doc-reg-grid">
            <label>
              Doctor Name *
              <input
                type="text"
                name="name"
                placeholder="Dr. Full Name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Email Address *
              <input
                type="email"
                name="email"
                placeholder="doctor@clinic.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Phone Number *
              <input
                type="tel"
                name="phone"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Specialization *
              <select
                name="specialization"
                value={form.specialization}
                onChange={handleChange}
                required
              >
                {SPECIALIZATIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Password *
              <div className="doc-reg-password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Min 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <label>
              Confirm Password *
              <div className="doc-reg-password-wrap">
                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <label>
              Experience (Optional)
              <input
                type="text"
                name="experience"
                placeholder="e.g. 8 Years"
                value={form.experience}
                onChange={handleChange}
              />
            </label>

            <label>
              Consultation Fee (₹) *
              <input
                type="number"
                name="fee"
                min="0"
                step="1"
                placeholder="e.g. 500"
                value={form.fee}
                onChange={handleChange}
                required
              />
            </label>
          </div>
        </section>

        {/* HOSPITAL & LOCATION */}
        <section className="doc-reg-card">
          <div className="doc-reg-card-header-row">
            <div className="doc-reg-card-title">
              <Building2 size={21} />
              <div>
                <h2>Clinic / Hospital &amp; Location</h2>
                <p>Enter your clinic address or use GPS to auto-fill coordinates.</p>
              </div>
            </div>

            <button
              type="button"
              className="location-btn-primary"
              onClick={handleDetectGps}
              disabled={gpsLoading}
            >
              <LocateFixed size={16} />
              {gpsLoading ? "Detecting GPS..." : "Use My GPS"}
            </button>
          </div>

          {gpsMessage && (
            <div className="location-alert" style={{ background: "#eaf9f7", color: "#0f766e", border: "1px solid #b6e5e0" }}>
              <MapPin size={17} />
              <span>{gpsMessage}</span>
            </div>
          )}

          <div className="doc-reg-grid" style={{ marginTop: "16px" }}>
            <label className="doc-reg-span-2">
              Hospital / Clinic Name *
              <input
                type="text"
                name="hospitalName"
                placeholder="e.g. Apollo Skin Care Clinic"
                value={form.hospitalName}
                onChange={handleChange}
                required
              />
            </label>

            <label className="doc-reg-span-2">
              Hospital Address *
              <textarea
                name="hospitalAddress"
                rows={3}
                placeholder="Door No., Street Name, Landmark, Pincode"
                value={form.hospitalAddress}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              City *
              <input
                type="text"
                name="city"
                placeholder="e.g. Chennai"
                value={form.city}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              District *
              <input
                type="text"
                name="district"
                placeholder="e.g. Chennai"
                value={form.district}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Area / Locality *
              <input
                type="text"
                name="area"
                placeholder="e.g. Anna Nagar"
                value={form.area}
                onChange={handleChange}
                required
              />
            </label>

            <div className="doc-reg-gps-pair">
              <label>
                GPS Latitude
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  placeholder="13.082680"
                  value={form.latitude}
                  onChange={handleChange}
                />
              </label>

              <label>
                GPS Longitude
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  placeholder="80.270718"
                  value={form.longitude}
                  onChange={handleChange}
                />
              </label>
            </div>
          </div>
        </section>

        {/* AVAILABILITY */}
        <section className="doc-reg-card">
          <div className="doc-reg-card-title">
            <Clock size={21} />
            <div>
              <h2>Available Appointment Days &amp; Timings</h2>
              <p>Choose the days and clinic hours when patients can book.</p>
            </div>
          </div>

          <div className="doc-reg-days-section">
            <span className="doc-reg-label">Available Days *</span>
            <div className="doc-reg-day-pills">
              {WEEK_DAYS.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={`doc-reg-day-pill ${active ? "active" : ""}`}
                    onClick={() => toggleDay(day)}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="doc-reg-grid">
            <label>
              Start Time *
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              End Time *
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
              />
            </label>
          </div>
        </section>

        {error && (
          <div className="location-alert location-alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" className="analysis-submit" disabled={submitting}>
          {submitting ? "Registering Doctor..." : "Register Doctor Account"}
          {!submitting && <ArrowRight size={18} />}
        </button>

        <p className="doc-reg-footer-note">
          Already registering as a patient? <Link to="/register">Patient Registration</Link>
        </p>
      </form>
    </div>
  );
}

export default DoctorRegister;
