import { useState } from "react";
import {
  MapPin,
  LocateFixed,
  RefreshCw,
  AlertCircle,
  Edit3,
  CheckCircle2,
  Navigation,
  ShieldCheck,
} from "lucide-react";
import { api } from "../services/api";
import {
  MANUAL_CITY_PRESETS,
  getBrowserCoordinates,
  loadSavedLocation,
  saveLocation,
} from "../services/location";

function LocationDetector({ onLocationChange, compact = false }) {
  const [location, setLocation] = useState(() => loadSavedLocation());
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [geocodeWarning, setGeocodeWarning] = useState("");

  const [manualPreset, setManualPreset] = useState("");
  const [manualCity, setManualCity] = useState(location?.city || "");
  const [manualDistrict, setManualDistrict] = useState(location?.district || "");
  const [manualArea, setManualArea] = useState(location?.area || "");

  function commitLocation(nextLocation) {
    setLocation(nextLocation);
    saveLocation(nextLocation);
    if (onLocationChange) {
      onLocationChange(nextLocation);
    }
  }

  async function detectGpsLocation() {
    setShowPermissionPrompt(false);
    setLoading(true);
    setError("");
    setGeocodeWarning("");

    try {
      const coords = await getBrowserCoordinates();
      const baseData = {
        source: "gps",
        latitude: Number(coords.latitude.toFixed(6)),
        longitude: Number(coords.longitude.toFixed(6)),
        accuracy: coords.accuracy ? Math.round(coords.accuracy) : null,
        city: "",
        district: "",
        area: "",
        state: "",
        updatedAt: new Date().toISOString(),
      };

      try {
        const resolved = await api.reverseGeocode(coords.latitude, coords.longitude);
        const fullLocation = {
          ...baseData,
          city: resolved.city || "",
          district: resolved.district || "",
          area: resolved.area || "",
          state: resolved.state || "",
        };
        commitLocation(fullLocation);
        setManualCity(fullLocation.city);
        setManualDistrict(fullLocation.district);
        setManualArea(fullLocation.area);
        setShowManualForm(false);
      } catch (geoErr) {
        commitLocation({
          ...baseData,
          city: "Coordinates detected",
          district: "Unavailable",
          area: "Unavailable",
        });
        setGeocodeWarning(
          geoErr.message ||
            "GPS coordinates were detected, but city/district lookup failed. You can enter them manually below."
        );
        setShowManualForm(true);
      }
    } catch (gpsErr) {
      setError(
        gpsErr?.message ||
          "Could not access GPS location. Please choose your location manually."
      );
      setShowManualForm(true);
    } finally {
      setLoading(false);
    }
  }

  function handlePresetChange(e) {
    const selectedCity = e.target.value;
    setManualPreset(selectedCity);
    const match = MANUAL_CITY_PRESETS.find((item) => item.city === selectedCity);
    if (match) {
      setManualCity(match.city);
      setManualDistrict(match.district);
      setManualArea(match.area);
    }
  }

  function handleManualSubmit(e) {
    e.preventDefault();
    const city = manualCity.trim();
    const district = manualDistrict.trim() || city;
    const area = manualArea.trim() || city;

    if (!city) {
      setError("Please enter or select a city.");
      return;
    }

    const manualLocation = {
      source: "manual",
      latitude: location?.source === "gps" ? location.latitude : null,
      longitude: location?.source === "gps" ? location.longitude : null,
      accuracy: null,
      city,
      district,
      area,
      state: "",
      updatedAt: new Date().toISOString(),
    };

    setError("");
    setGeocodeWarning("");
    commitLocation(manualLocation);
    setShowManualForm(false);
  }

  return (
    <section className={`location-card ${compact ? "location-card-compact" : ""}`}>
      <div className="location-card-header">
        <div className="location-title-group">
          <div className="location-icon-badge">
            <MapPin size={22} />
          </div>
          <div>
            <h3>Patient Location</h3>
            <p>
              {location
                ? location.source === "gps"
                  ? "Detected via browser GPS"
                  : "Selected manually"
                : "Share your location to find nearby dermatologists"}
            </p>
          </div>
        </div>

        <div className="location-actions">
          {!location ? (
            <button
              type="button"
              className="location-btn-primary"
              onClick={() => {
                setError("");
                setShowPermissionPrompt(true);
              }}
              disabled={loading}
            >
              <LocateFixed size={16} />
              {loading ? "Detecting..." : "Use My GPS"}
            </button>
          ) : (
            <button
              type="button"
              className="location-btn-primary"
              onClick={detectGpsLocation}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "spin-icon" : ""} />
              {loading ? "Updating..." : "Refresh Location"}
            </button>
          )}

          <button
            type="button"
            className="location-btn-secondary"
            onClick={() => {
              setShowPermissionPrompt(false);
              setShowManualForm((prev) => !prev);
            }}
          >
            <Edit3 size={15} />
            {showManualForm ? "Close Manual" : "Manual Location"}
          </button>
        </div>
      </div>

      {/* EXPLICIT PERMISSION PROMPT BEFORE ACCESSING GPS */}
      {showPermissionPrompt && !loading && (
        <div className="location-permission-box">
          <div className="location-permission-content">
            <ShieldCheck size={20} />
            <div>
              <strong>Allow Skinova AI to access your location?</strong>
              <p>
                We will ask your browser for GPS permission to read your latitude,
                longitude, area, district, and city so we can help you find nearby
                dermatologists.
              </p>
            </div>
          </div>
          <div className="location-permission-buttons">
            <button
              type="button"
              className="location-btn-primary"
              onClick={detectGpsLocation}
            >
              <Navigation size={15} />
              Allow &amp; Detect Location
            </button>
            <button
              type="button"
              className="location-btn-secondary"
              onClick={() => {
                setShowPermissionPrompt(false);
                setShowManualForm(true);
              }}
            >
              Select Manually Instead
            </button>
          </div>
        </div>
      )}

      {/* GPS / VALIDATION ERRORS */}
      {error && (
        <div className="location-alert location-alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* REVERSE GEOCODE WARNING */}
      {geocodeWarning && (
        <div className="location-alert location-alert-warning">
          <AlertCircle size={18} />
          <span>{geocodeWarning}</span>
        </div>
      )}

      {/* DETECTED / SELECTED LOCATION DETAILS */}
      {location && (
        <div className="location-details-grid">
          <div className="location-detail-item">
            <span>City</span>
            <strong>{location.city || "Not available"}</strong>
          </div>
          <div className="location-detail-item">
            <span>District</span>
            <strong>{location.district || "Not available"}</strong>
          </div>
          <div className="location-detail-item">
            <span>Area</span>
            <strong>{location.area || "Not available"}</strong>
          </div>
          <div className="location-detail-item">
            <span>Coordinates (Lat, Lon)</span>
            <strong>
              {location.latitude !== null && location.longitude !== null
                ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
                : "Manual entry"}
            </strong>
          </div>
        </div>
      )}

      {location && (
        <div className="location-meta">
          <CheckCircle2 size={14} />
          <span>
            {location.source === "gps" ? "GPS verified" : "Manual location"}
            {location.accuracy ? ` · ±${location.accuracy}m accuracy` : ""}
            {location.updatedAt
              ? ` · Updated ${new Date(location.updatedAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : ""}
          </span>
        </div>
      )}

      {/* MANUAL LOCATION FORM */}
      {showManualForm && (
        <form className="location-manual-form" onSubmit={handleManualSubmit}>
          <h4>Select Location Manually</h4>

          <div className="location-manual-grid">
            <label>
              Quick City Preset
              <select value={manualPreset} onChange={handlePresetChange}>
                <option value="">Choose a city...</option>
                {MANUAL_CITY_PRESETS.map((preset) => (
                  <option key={preset.city} value={preset.city}>
                    {preset.city} ({preset.area})
                  </option>
                ))}
              </select>
            </label>

            <label>
              City *
              <input
                type="text"
                placeholder="e.g. Chennai"
                value={manualCity}
                onChange={(e) => setManualCity(e.target.value)}
                required
              />
            </label>

            <label>
              District
              <input
                type="text"
                placeholder="e.g. Chennai"
                value={manualDistrict}
                onChange={(e) => setManualDistrict(e.target.value)}
              />
            </label>

            <label>
              Area / Locality
              <input
                type="text"
                placeholder="e.g. T. Nagar"
                value={manualArea}
                onChange={(e) => setManualArea(e.target.value)}
              />
            </label>
          </div>

          <button type="submit" className="location-btn-primary">
            <CheckCircle2 size={16} />
            Save Manual Location
          </button>
        </form>
      )}
    </section>
  );
}

export default LocationDetector;
