import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  User,
  ArrowLeft,
  CheckCircle,
  Phone
} from "lucide-react";
import { api, getStoredUser } from "../services/api";

function Appointment() {
  const location = useLocation();
  const storedUser = getStoredUser();

  const doctor = location.state?.doctor || null;

  const [patientName, setPatientName] = useState(storedUser?.name || "");
  const [email, setEmail] = useState(storedUser?.email || "");
  const [phone, setPhone] = useState(storedUser?.phone || "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);

  if (!doctor) {
    return (
      <div className="appointment-page">
        <div className="appointment-success">
          <h1>Select a Dermatologist First</h1>
          <p>Choose a registered doctor from the directory to book an appointment.</p>
          <Link to="/doctors" className="appointment-button">
            Find Nearby Dermatologists
          </Link>
        </div>
      </div>
    );
  }

  async function handleBooking(e) {
    e.preventDefault();

    if (!patientName || !email || !phone || !date || !time) {
      setMessage("Please fill all the fields.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const data = await api.createAppointment({
        patient: patientName,
        email,
        phone,
        doctor: doctor.name,
        doctor_id: doctor.id,
        specialization: doctor.specialization,
        date,
        time,
        location: doctor.city || doctor.location,
        fee: doctor.fee,
        user_id: storedUser?.id || null
      });

      setBookingDetails(data.appointment);
      setBooked(true);
    } catch (error) {
      setMessage("Booking failed: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  if (booked && bookingDetails) {
    return (
      <div className="appointment-page">
        <div className="appointment-success">
          <CheckCircle size={65} color="green" />

          <h1>Appointment Booked Successfully!</h1>

          <p>Your appointment details are saved in the backend.</p>

          <div className="booking-summary">
            <h2>Booking Details</h2>

            <p><strong>Patient:</strong> {bookingDetails.patient}</p>
            <p><strong>Doctor:</strong> {bookingDetails.doctor}</p>
            <p><strong>Email:</strong> {bookingDetails.email}</p>
            <p><strong>Phone:</strong> {bookingDetails.phone}</p>
            <p><strong>Date:</strong> {bookingDetails.date}</p>
            <p><strong>Time:</strong> {bookingDetails.time}</p>
            <p><strong>Location:</strong> {bookingDetails.location}</p>
            <p><strong>Consultation Fee:</strong> {bookingDetails.fee}</p>
            <p><strong>Status:</strong> <span style={{ color: bookingDetails.status === 'pending' ? '#d97706' : '#079e98' }}>{bookingDetails.status}</span></p>
          </div>

          <Link to="/my-appointments" className="appointment-button">
            View My Appointments
          </Link>

          <br />

          <Link to="/dashboard">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="appointment-page">
      <Link to="/doctors" className="back-link">
        <ArrowLeft size={18} />
        Back to Doctors
      </Link>

      <div className="appointment-container">
        <div className="appointment-doctor-info">
          <h1>Book Your Appointment</h1>

          <h2>{doctor.name}</h2>

          <p>{doctor.specialization}</p>

          {doctor.hospital_name && (
            <p><strong>{doctor.hospital_name}</strong></p>
          )}

          <p>
            <MapPin size={17} />
            {[doctor.area, doctor.district, doctor.city || doctor.location]
              .filter(Boolean)
              .filter((value, idx, arr) => arr.indexOf(value) === idx)
              .join(", ")}
          </p>

          {doctor.available_timings && (
            <p>
              <Clock size={17} />
              {(doctor.available_days || []).join(", ")}
              {doctor.available_days?.length ? " · " : ""}
              {doctor.available_timings}
            </p>
          )}

          {doctor.experience && (
            <p>
              <User size={17} />
              Experience: {doctor.experience}
            </p>
          )}

          <h3>Consultation Fee: {doctor.fee}</h3>
        </div>

        <form className="appointment-form" onSubmit={handleBooking}>
          <h2>Patient Details</h2>

          <label>Patient Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>
            <Phone size={17} />
            Phone Number
          </label>
          <input
            type="tel"
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <label>
            <CalendarDays size={17} />
            Appointment Date
          </label>
          <input
            type="date"
            min={new Date().toISOString().split("T")[0]}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <label>
            <Clock size={17} />
            Appointment Time
          </label>
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          >
            <option value="">Select a time</option>
            <option value="10:00 AM">10:00 AM</option>
            <option value="11:00 AM">11:00 AM</option>
            <option value="12:00 PM">12:00 PM</option>
            <option value="02:00 PM">02:00 PM</option>
            <option value="03:00 PM">03:00 PM</option>
            <option value="04:00 PM">04:00 PM</option>
          </select>

          {message && (
            <p className="appointment-error">{message}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Booking..." : "Confirm Appointment"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Appointment;
