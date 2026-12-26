import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Navigation, Crosshair } from "lucide-react";
import { buildDirectionsUrl } from "../services/location";

const DEFAULT_CENTER = [13.0827, 80.2707];
const DEFAULT_ZOOM = 10;

function formatDistanceLabel(distanceKm) {
  if (distanceKm === null || distanceKm === undefined) return null;
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m away`;
  return `${Number(distanceKm).toFixed(1)} km away`;
}

function createPatientIcon() {
  return L.divIcon({
    className: "skinova-map-icon-wrapper",
    html: `<div class="map-marker-patient"><span class="map-marker-pulse"></span><span class="map-marker-core"></span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function createHospitalIcon(isSelected = false) {
  return L.divIcon({
    className: "skinova-map-icon-wrapper",
    html: `<div class="map-marker-hospital ${isSelected ? "selected" : ""}"><span>+</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32],
  });
}

function createPopupElement(doctor, patientLocation) {
  const container = document.createElement("div");
  container.className = "map-popup";

  const title = document.createElement("h4");
  title.textContent = doctor.name || "Registered Doctor";
  container.appendChild(title);

  if (doctor.specialization) {
    const spec = document.createElement("p");
    spec.className = "map-popup-spec";
    spec.textContent = doctor.specialization;
    container.appendChild(spec);
  }

  if (doctor.hospital_name) {
    const hosp = document.createElement("p");
    hosp.className = "map-popup-row";
    const strong = document.createElement("strong");
    strong.textContent = doctor.hospital_name;
    hosp.appendChild(strong);
    container.appendChild(hosp);
  }

  const addressParts = [
    doctor.hospital_address,
    doctor.area,
    doctor.district,
    doctor.city || doctor.location,
  ]
    .filter(Boolean)
    .filter((value, idx, arr) => arr.indexOf(value) === idx);
  if (addressParts.length > 0) {
    const addr = document.createElement("p");
    addr.className = "map-popup-row map-popup-muted";
    addr.textContent = addressParts.join(", ");
    container.appendChild(addr);
  }

  const metaLine = document.createElement("p");
  metaLine.className = "map-popup-meta";
  const parts = [];
  if (doctor.fee) parts.push(doctor.fee);
  const dist = formatDistanceLabel(doctor.distance_km);
  if (dist) parts.push(dist);
  if (typeof doctor.rating === "number" && doctor.rating > 0) {
    parts.push(`★ ${doctor.rating.toFixed(1)}`);
  }
  metaLine.textContent = parts.join(" · ");
  if (parts.length > 0) {
    container.appendChild(metaLine);
  }

  if (doctor.available_days?.length > 0 || doctor.available_timings) {
    const avail = document.createElement("p");
    avail.className = "map-popup-row map-popup-muted";
    const daysText = (doctor.available_days || []).join(", ");
    avail.textContent = [daysText, doctor.available_timings].filter(Boolean).join(" · ");
    container.appendChild(avail);
  }

  const links = document.createElement("div");
  links.className = "map-popup-actions";

  const osmLink = document.createElement("a");
  osmLink.href = buildDirectionsUrl(doctor, patientLocation, "osm");
  osmLink.target = "_blank";
  osmLink.rel = "noopener noreferrer";
  osmLink.className = "map-popup-btn-primary";
  osmLink.textContent = "OSM Directions";
  links.appendChild(osmLink);

  const gmapsLink = document.createElement("a");
  gmapsLink.href = buildDirectionsUrl(doctor, patientLocation, "google");
  gmapsLink.target = "_blank";
  gmapsLink.rel = "noopener noreferrer";
  gmapsLink.className = "map-popup-btn-secondary";
  gmapsLink.textContent = "Google Maps";
  links.appendChild(gmapsLink);

  container.appendChild(links);
  return container;
}

function NearbyDoctorsMap({
  doctors = [],
  patientLocation = null,
  selectedDoctorId = null,
  onSelectDoctor = null,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const markersByIdRef = useRef(new Map());

  const hasPatientCoords =
    typeof patientLocation?.latitude === "number" &&
    typeof patientLocation?.longitude === "number";

  const mappableCount = doctors.filter(
    (doc) => typeof doc.latitude === "number" && typeof doc.longitude === "number"
  ).length;
  const missingCoordsCount = doctors.length - mappableCount;

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const markersMap = markersByIdRef.current;
    const map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
      markersMap.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    markersByIdRef.current.clear();

    const boundsPoints = [];
    const coordsAvailable =
      typeof patientLocation?.latitude === "number" &&
      typeof patientLocation?.longitude === "number";

    if (coordsAvailable) {
      const patientLatLng = [patientLocation.latitude, patientLocation.longitude];
      boundsPoints.push(patientLatLng);

      if (typeof patientLocation.accuracy === "number" && patientLocation.accuracy > 0) {
        L.circle(patientLatLng, {
          radius: Math.min(patientLocation.accuracy, 2000),
          color: "#2563eb",
          fillColor: "#3b82f6",
          fillOpacity: 0.12,
          weight: 1,
        }).addTo(layerGroup);
      }

      const patientPopup = document.createElement("div");
      patientPopup.className = "map-popup";
      const heading = document.createElement("h4");
      heading.textContent = "Your Current Location";
      patientPopup.appendChild(heading);
      const areaLine = document.createElement("p");
      areaLine.className = "map-popup-row map-popup-muted";
      areaLine.textContent =
        [patientLocation.area, patientLocation.district, patientLocation.city]
          .filter(Boolean)
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .join(", ") ||
        `${patientLocation.latitude.toFixed(5)}, ${patientLocation.longitude.toFixed(5)}`;
      patientPopup.appendChild(areaLine);

      L.marker(patientLatLng, { icon: createPatientIcon(), zIndexOffset: 1000 })
        .bindPopup(patientPopup)
        .addTo(layerGroup);
    }

    const mappedDoctors = doctors.filter(
      (doc) => typeof doc.latitude === "number" && typeof doc.longitude === "number"
    );

    mappedDoctors.forEach((doc) => {
      const latLng = [doc.latitude, doc.longitude];
      boundsPoints.push(latLng);
      const isSelected = doc.id === selectedDoctorId;

      const marker = L.marker(latLng, {
        icon: createHospitalIcon(isSelected),
        zIndexOffset: isSelected ? 900 : 100,
      }).bindPopup(createPopupElement(doc, patientLocation));

      marker.on("click", () => {
        if (onSelectDoctor) {
          onSelectDoctor(doc.id);
        }
      });

      marker.addTo(layerGroup);
      markersByIdRef.current.set(doc.id, marker);
    });

    if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 13, { animate: true });
    } else if (boundsPoints.length > 1) {
      const bounds = L.latLngBounds(boundsPoints);
      map.fitBounds(bounds, { padding: [46, 46], maxZoom: 14 });
    } else {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
    }
  }, [patientLocation, doctors, selectedDoctorId, onSelectDoctor]);

  useEffect(() => {
    if (!selectedDoctorId) return;
    const map = mapInstanceRef.current;
    const marker = markersByIdRef.current.get(selectedDoctorId);
    if (map && marker) {
      const pos = marker.getLatLng();
      map.setView(pos, Math.max(map.getZoom(), 14), { animate: true });
      marker.openPopup();
    }
  }, [selectedDoctorId]);

  function handleCenterOnPatient() {
    const map = mapInstanceRef.current;
    if (!map || !hasPatientCoords) return;
    map.setView([patientLocation.latitude, patientLocation.longitude], 14, {
      animate: true,
    });
  }

  return (
    <section className="nearby-map-card" aria-label="Interactive nearby hospitals map">
      <div className="nearby-map-header">
        <div className="nearby-map-title">
          <MapPin size={19} />
          <div>
            <h3>Interactive Clinic &amp; Hospital Map</h3>
            <p>
              {mappableCount > 0
                ? `Showing ${mappableCount} registered hospital${mappableCount === 1 ? "" : "s"} on OpenStreetMap.`
                : "No registered hospitals with GPS coordinates match right now."}
              {missingCoordsCount > 0
                ? ` (${missingCoordsCount} listed without GPS coordinates.)`
                : ""}
            </p>
          </div>
        </div>

        <div className="nearby-map-controls">
          <div className="nearby-map-legend">
            <span className="legend-item">
              <span className="legend-dot legend-dot-patient" /> You
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot-hospital" /> Registered Hospital
            </span>
          </div>

          {hasPatientCoords && (
            <button
              type="button"
              className="location-btn-secondary"
              onClick={handleCenterOnPatient}
            >
              <Crosshair size={15} /> Center on Me
            </button>
          )}
        </div>
      </div>

      <div ref={mapContainerRef} className="nearby-map-canvas" />

      {!hasPatientCoords && (
        <div className="nearby-map-hint">
          <Navigation size={14} />
          <span>
            Enable GPS location above to display your blue location pin and
            turn-by-turn directions from your current position.
          </span>
        </div>
      )}
    </section>
  );
}

export default NearbyDoctorsMap;
