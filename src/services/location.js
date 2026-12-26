const LOCATION_STORAGE_KEY = "skinova_patient_location";

export const MANUAL_CITY_PRESETS = [
  { city: "Chennai", district: "Chennai", area: "T. Nagar" },
  { city: "Puducherry", district: "Puducherry", area: "White Town" },
  { city: "Bangalore", district: "Bengaluru Urban", area: "Indiranagar" },
  { city: "Coimbatore", district: "Coimbatore", area: "RS Puram" },
  { city: "Madurai", district: "Madurai", area: "KK Nagar" },
  { city: "Salem", district: "Salem", area: "Fairlands" },
  { city: "Trichy", district: "Tiruchirappalli", area: "Thillai Nagar" },
  { city: "Hyderabad", district: "Hyderabad", area: "Banjara Hills" },
  { city: "Mumbai", district: "Mumbai Suburban", area: "Bandra" },
  { city: "Delhi", district: "New Delhi", area: "Connaught Place" },
];

export function loadSavedLocation() {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocation(location) {
  try {
    if (location) {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
    } else {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function buildDirectionsUrl(doctor, patientLocation, provider = "osm") {
  const hasDocCoords =
    typeof doctor?.latitude === "number" &&
    typeof doctor?.longitude === "number";
  const hasPatientCoords =
    typeof patientLocation?.latitude === "number" &&
    typeof patientLocation?.longitude === "number";

  if (provider === "google") {
    const dest = hasDocCoords
      ? `${doctor.latitude},${doctor.longitude}`
      : [doctor?.hospital_name, doctor?.hospital_address, doctor?.area, doctor?.city]
          .filter(Boolean)
          .join(", ");
    const params = new URLSearchParams({
      api: "1",
      destination: dest,
    });
    if (hasPatientCoords) {
      params.set("origin", `${patientLocation.latitude},${patientLocation.longitude}`);
    }
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }

  if (hasDocCoords && hasPatientCoords) {
    const route = `${patientLocation.latitude},${patientLocation.longitude};${doctor.latitude},${doctor.longitude}`;
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(route)}`;
  }
  if (hasDocCoords) {
    return `https://www.openstreetmap.org/?mlat=${doctor.latitude}&mlon=${doctor.longitude}#map=16/${doctor.latitude}/${doctor.longitude}`;
  }
  const query = [doctor?.hospital_name, doctor?.hospital_address, doctor?.area, doctor?.city]
    .filter(Boolean)
    .join(", ");
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`;
}

export function getBrowserCoordinates(options = {}) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      reject({
        code: "UNSUPPORTED",
        message: "GPS location is not supported by this browser. Please select your location manually.",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject({
              code: "PERMISSION_DENIED",
              message: "Location permission was denied. Enable location access in your browser settings or choose your location manually below.",
            });
            break;
          case error.POSITION_UNAVAILABLE:
            reject({
              code: "POSITION_UNAVAILABLE",
              message: "Your GPS location is currently unavailable. Please try again or select your location manually.",
            });
            break;
          case error.TIMEOUT:
            reject({
              code: "TIMEOUT",
              message: "Location detection timed out. Please refresh to try again or select your location manually.",
            });
            break;
          default:
            reject({
              code: "UNKNOWN",
              message: "Could not detect your location. Please try again or select it manually.",
            });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
        ...options,
      }
    );
  });
}
