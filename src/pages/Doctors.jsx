import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  Star,
  CalendarDays,
  Building2,
  Clock,
  Phone,
  Stethoscope,
  SlidersHorizontal,
  Navigation,
  X,
  Map as MapIcon,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api, resolveMediaUrl } from "../services/api";
import { loadSavedLocation, buildDirectionsUrl } from "../services/location";
import LocationDetector from "../components/LocationDetector";
import NearbyDoctorsMap from "../components/NearbyDoctorsMap";

const DISTANCE_OPTIONS = [
  { value: "", label: "Any distance" },
  { value: "5", label: "Within 5 km" },
  { value: "10", label: "Within 10 km" },
  { value: "25", label: "Within 25 km" },
  { value: "50", label: "Within 50 km" },
  { value: "100", label: "Within 100 km" },
];

const FEE_OPTIONS = [
  { value: "", label: "Any fee" },
  { value: "300", label: "Up to ₹300" },
  { value: "500", label: "Up to ₹500" },
  { value: "800", label: "Up to ₹800" },
  { value: "1000", label: "Up to ₹1,000" },
  { value: "1500", label: "Up to ₹1,500" },
  { value: "2000", label: "Up to ₹2,000" },
];

const DAY_OPTIONS = [
  { value: "", label: "Any day" },
  { value: "Mon", label: "Monday" },
  { value: "Tue", label: "Tuesday" },
  { value: "Wed", label: "Wednesday" },
  { value: "Thu", label: "Thursday" },
  { value: "Fri", label: "Friday" },
  { value: "Sat", label: "Saturday" },
  { value: "Sun", label: "Sunday" },
];

const DEFAULT_SPECIALIZATIONS = [
  "Dermatologist",
  "Clinical Dermatologist",
  "Cosmetic Dermatologist",
  "Pediatric Dermatologist",
  "Skin Specialist",
  "Trichologist",
  "Venereologist",
];

function formatDistance(distanceKm) {
  if (distanceKm === null || distanceKm === undefined) return null;
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m away`;
  }
  return `${Number(distanceKm).toFixed(1)} km away`;
}

function Doctors() {
  const [patientLocation, setPatientLocation] = useState(() => loadSavedLocation());
  const [city, setCity] = useState("");
  const [maxDistanceKm, setMaxDistanceKm] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [availableDay, setAvailableDay] = useState("");

  const [doctors, setDoctors] = useState([]);
  const [serverSpecs, setServerSpecs] = useState([]);
  const [totalRegistered, setTotalRegistered] = useState(0);
  const [sortedBy, setSortedBy] = useState("recent");
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hasCoords =
    patientLocation?.latitude !== null &&
    patientLocation?.latitude !== undefined &&
    patientLocation?.longitude !== null &&
    patientLocation?.longitude !== undefined;

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      setLoading(true);
      setError("");
      try {
        const data = await api.getDoctors({
          city,
          lat: hasCoords ? patientLocation.latitude : null,
          lon: hasCoords ? patientLocation.longitude : null,
          maxDistanceKm: hasCoords ? maxDistanceKm : "",
          specialization,
          maxFee,
          availableDay,
        });
        if (!active) return;
        setDoctors(data.doctors || []);
        setServerSpecs(data.specializations || []);
        setTotalRegistered(data.total_registered ?? (data.doctors || []).length);
        setSortedBy(data.sorted_by || (hasCoords ? "distance" : "recent"));
      } catch (err) {
        if (active) {
          setError("Could not load doctors: " + err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, [
    city,
    hasCoords,
    patientLocation?.latitude,
    patientLocation?.longitude,
    maxDistanceKm,
    specialization,
    maxFee,
    availableDay,
  ]);

  function handleLocationChange(loc) {
    setPatientLocation(loc);
    if (loc?.source === "manual" && loc.city && loc.city !== "Coordinates detected") {
      setCity(loc.city);
      setMaxDistanceKm("");
    } else if (loc?.source === "gps") {
      // Clear city restriction so nearest doctors across nearby areas show up by GPS distance
      setCity("");
    }
  }

  function clearAllFilters() {
    setCity("");
    setMaxDistanceKm("");
    setSpecialization("");
    setMaxFee("");
    setAvailableDay("");
  }

  const hasActiveFilters = Boolean(
    city.trim() || maxDistanceKm || specialization || maxFee || availableDay
  );

  const specializationOptions = Array.from(
    new Set([...serverSpecs, ...DEFAULT_SPECIALIZATIONS])
  ).sort();

  return (
    <div className="doctors-page">
      <div className="doctors-header">
        <div className="doctors-header-top">
          <Link to="/dashboard" className="back-link">
            ← Back to Dashboard
          </Link>

          <Link to="/doctor-register" className="location-btn-primary">
            <Stethoscope size={16} />
            Register as a Doctor
          </Link>
        </div>

        <h1>Find Nearby Dermatologists</h1>
        <p>
          Search real registered dermatologists sorted by distance from your GPS
          location.
        </p>
      </div>

      <LocationDetector onLocationChange={handleLocationChange} />

      <div className="doctor-search">
        <Search size={20} />

        <input
          type="text"
          placeholder="Search by city, district, area, or hospital..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </div>

      {/* FILTERS */}
      <section className="doctor-filters-card">
        <div className="doctor-filters-header">
          <div className="doctor-filters-title">
            <SlidersHorizontal size={17} />
            <span>Filter Doctors</span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="location-clear-filter"
              onClick={clearAllFilters}
            >
              <X size={13} /> Clear Filters
            </button>
          )}
        </div>

        <div className="doctor-filters-grid">
          <label>
            Distance
            <select
              value={maxDistanceKm}
              onChange={(e) => setMaxDistanceKm(e.target.value)}
              disabled={!hasCoords}
              title={
                hasCoords
                  ? "Filter by distance from your GPS location"
                  : "Enable GPS location above to filter by distance"
              }
            >
              {DISTANCE_OPTIONS.map((option) => (
                <option key={option.value || "any"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {!hasCoords && (
              <small className="doctor-filter-hint">Enable GPS to filter by km</small>
            )}
          </label>

          <label>
            Specialization
            <select
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
            >
              <option value="">All specializations</option>
              {specializationOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Consultation Fee
            <select
              value={maxFee}
              onChange={(e) => setMaxFee(e.target.value)}
            >
              {FEE_OPTIONS.map((option) => (
                <option key={option.value || "any"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Availability
            <select
              value={availableDay}
              onChange={(e) => setAvailableDay(e.target.value)}
            >
              {DAY_OPTIONS.map((option) => (
                <option key={option.value || "any"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <div className="location-filter-row">
        <div>
          <h2>
            {sortedBy === "distance"
              ? "Nearby Dermatologists"
              : "Registered Dermatologists"}
          </h2>
          {sortedBy === "distance" && (
            <p className="doctor-sort-note">
              <Navigation size={13} />
              Sorted by nearest distance from your GPS coordinates (
              {patientLocation.latitude.toFixed(4)},{" "}
              {patientLocation.longitude.toFixed(4)})
            </p>
          )}
        </div>

        <span className="doctor-count-badge">
          {loading
            ? "Searching..."
            : `${doctors.length} found${totalRegistered > 0 ? ` · ${totalRegistered} registered` : ""}`}
        </span>
      </div>

      {error && <p className="no-doctors">{error}</p>}

      <NearbyDoctorsMap
        doctors={doctors}
        patientLocation={hasCoords ? patientLocation : null}
        selectedDoctorId={selectedDoctorId}
        onSelectDoctor={setSelectedDoctorId}
      />

      <div className="doctor-list">
        {loading ? (
          <p className="no-doctors">Searching registered dermatologists...</p>
        ) : doctors.length > 0 ? (
          doctors.map((doctor) => {
            const fullLocation = [
              doctor.area,
              doctor.district,
              doctor.city || doctor.location,
            ]
              .filter(Boolean)
              .filter((value, idx, arr) => arr.indexOf(value) === idx)
              .join(", ");

            const distanceLabel = formatDistance(doctor.distance_km);
            const hasRating =
              typeof doctor.rating === "number" && doctor.rating > 0;

            const canShowMapFocus =
              typeof doctor.latitude === "number" &&
              typeof doctor.longitude === "number";

            return (
              <div
                className={`doctor-card ${selectedDoctorId === doctor.id ? "doctor-card-selected" : ""}`}
                key={doctor.id}
              >
                {doctor.image ? (
                  <img
                    src={resolveMediaUrl(doctor.image)}
                    alt={doctor.name}
                  />
                ) : (
                  <div className="doctor-photo-placeholder" aria-label={doctor.name}>
                    <Stethoscope size={36} />
                  </div>
                )}

                <div className="doctor-details">
                  <div className="doctor-name-row">
                    <h3>{doctor.name}</h3>
                    <span className="doctor-verified-badge">Registered</span>
                    {distanceLabel && (
                      <span className="doctor-distance-badge">
                        <Navigation size={12} />
                        {distanceLabel}
                      </span>
                    )}
                  </div>

                  <p className="doctor-specialization">
                    {doctor.specialization}
                  </p>

                  {doctor.hospital_name && (
                    <p>
                      <Building2 size={16} />
                      {doctor.hospital_name}
                    </p>
                  )}

                  <p>
                    <MapPin size={16} />
                    {fullLocation || doctor.location || "Location not specified"}
                  </p>

                  {hasCoords && doctor.distance_km === null && (
                    <p className="doctor-no-gps-note">
                      Distance unavailable (doctor did not provide GPS coordinates)
                    </p>
                  )}

                  {(doctor.available_days?.length > 0 || doctor.available_timings) && (
                    <p>
                      <Clock size={16} />
                      {(doctor.available_days || []).join(", ")}
                      {doctor.available_days?.length && doctor.available_timings
                        ? " · "
                        : ""}
                      {doctor.available_timings}
                    </p>
                  )}

                  {doctor.phone && (
                    <p>
                      <Phone size={16} />
                      {doctor.phone}
                    </p>
                  )}

                  {doctor.experience && (
                    <p>Experience: {doctor.experience}</p>
                  )}

                  {hasRating && (
                    <p>
                      <Star size={16} className="star-icon" />
                      {doctor.rating.toFixed(1)}
                      {doctor.review_count
                        ? ` (${doctor.review_count} reviews)`
                        : ""}
                    </p>
                  )}

                  <div className="doctor-bottom">
                    <strong>{doctor.fee}</strong>
                    <div className="doctor-card-actions">
                      {canShowMapFocus && (
                        <button
                          type="button"
                          className="doctor-map-btn"
                          onClick={() => {
                            setSelectedDoctorId(doctor.id);
                            document
                              .querySelector(".nearby-map-card")
                              ?.scrollIntoView({ behavior: "smooth", block: "center" });
                          }}
                        >
                          <MapIcon size={15} />
                          Map
                        </button>
                      )}
                      <a
                        href={buildDirectionsUrl(
                          doctor,
                          hasCoords ? patientLocation : null,
                          "osm"
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="doctor-directions-btn"
                      >
                        <ExternalLink size={14} />
                        Directions
                      </a>
                      <Link
                        to="/appointment"
                        state={{ doctor }}
                        className="book-appointment-btn"
                      >
                        <CalendarDays size={16} />
                        Book Appointment
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          !error && (
            <div className="doctor-empty-state">
              <Stethoscope size={42} />
              <h3>
                {totalRegistered === 0
                  ? "No Registered Dermatologists Yet"
                  : "No Matching Doctors Found"}
              </h3>
              <p>
                {totalRegistered === 0
                  ? "Only real registered doctors appear here — no fake profiles or fake ratings are displayed."
                  : "Try expanding the distance range, clearing filters, or searching another city."}
              </p>
              <div className="doctor-empty-actions">
                {totalRegistered === 0 ? (
                  <Link to="/doctor-register" className="location-btn-primary">
                    <Stethoscope size={16} />
                    Register as a Doctor
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="location-btn-primary"
                    onClick={clearAllFilters}
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>
          )
        )}
      </div>

      <p className="doctor-disclaimer">
        Only registered doctor profiles stored in the database are displayed.
        Ratings appear only when verified ratings exist — no sample doctors or
        fake ratings are shown.
      </p>
    </div>
  );
}

export default Doctors;
