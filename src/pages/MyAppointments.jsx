import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  User,
  Phone,
  XCircle,
  MessageSquare,
} from "lucide-react";
import { api } from "../services/api";

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadAppointments() {
      setLoading(true);
      setError("");
      try {
        const data = await api.getAppointments();
        if (active) {
          setAppointments(data.appointments || []);
        }
      } catch (err) {
        if (active) {
          setError("Could not load appointments: " + err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadAppointments();
    return () => {
      active = false;
    };
  }, []);

  async function cancelAppointment(id) {
    try {
      const data = await api.cancelAppointment(id);
      setAppointments((prev) =>
        prev.map((item) => (item.id === id ? data.appointment : item))
      );
    } catch (err) {
      setError("Could not cancel appointment: " + err.message);
    }
  }

  function getStatusClass(rawStatus) {
    const status = (rawStatus || "pending").toLowerCase();
    if (status === "accepted" || status === "confirmed") return "status-confirmed";
    if (status === "rejected" || status === "cancelled") return "status-cancelled";
    return "status-pending";
  }

  function getStatusLabel(rawStatus) {
    const status = (rawStatus || "pending").toLowerCase();
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  return (
    <div className="my-appointments-page">
      <Link to="/dashboard" className="appointment-back">
        ← Back to Dashboard
      </Link>

      <h1>My Appointments</h1>

      <p className="my-appointments-subtitle">
        View and manage your dermatologist appointments.
      </p>

      {error && <p className="appointment-error">{error}</p>}

      {loading ? (
        <div className="no-appointments">
          <CalendarDays size={50} />
          <h2>Loading Appointments...</h2>
        </div>
      ) : appointments.length === 0 ? (
        <div className="no-appointments">
          <CalendarDays size={50} />

          <h2>No Appointments Yet</h2>

          <p>Your booked appointments will appear here.</p>

          <Link to="/doctors">
            Find a Dermatologist
          </Link>
        </div>
      ) : (
        <div className="my-appointment-list">
          {appointments.map((appointment) => {
            const statusLower = (appointment.status || "pending").toLowerCase();
            const canCancel = statusLower === "pending" || statusLower === "accepted" || statusLower === "confirmed";

            return (
              <div className="my-appointment-card" key={appointment.id}>
                <h2>{appointment.doctor}</h2>

                <p>
                  <User size={17} />
                  {appointment.patient}
                </p>

                {appointment.phone && (
                  <p>
                    <Phone size={17} />
                    {appointment.phone}
                  </p>
                )}

                <p>
                  <CalendarDays size={17} />
                  {appointment.date}
                </p>

                <p>
                  <Clock size={17} />
                  {appointment.time}
                </p>

                <p>
                  <MapPin size={17} />
                  {appointment.location}
                </p>

                {appointment.doctor_notes && (
                  <p>
                    <MessageSquare size={17} />
                    Doctor note: {appointment.doctor_notes}
                  </p>
                )}

                <h3>{appointment.fee}</h3>

                <span className={getStatusClass(appointment.status)}>
                  {getStatusLabel(appointment.status)}
                </span>

                {canCancel && (
                  <button
                    onClick={() => cancelAppointment(appointment.id)}
                  >
                    <XCircle size={17} />
                    Cancel Appointment
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyAppointments;
