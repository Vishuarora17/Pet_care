import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axiosConfig";

const TIME_SLOTS = Array.from({ length: 8 }, (_, i) => {
  const hour = 9 + i;
  return `${hour.toString().padStart(2, "0")}:00`;
});

const normalizeTime = (value) => (value ? value.toString().slice(0, 5) : "");
const isWeekend = (value) => {
  if (!value) return false;
  const day = new Date(`${value}T00:00:00`).getDay();
  return day === 0 || day === 6;
};
const formatDateWithDay = (value) => {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatClinicAddress = (doctor) => {
  if (!doctor) return "";

  const lines = [
    doctor.clinicAddressLine1,
    doctor.clinicAddressLine2,
    [doctor.clinicCity, doctor.clinicState, doctor.clinicPostalCode].filter(Boolean).join(", "),
  ].filter(Boolean);

  return lines.join("\n");
};

const BookAppointment = () => {
  const [appointment, setAppointment] = useState({
    petId: "",
    petName: "",
    doctorId: "",
    doctorName: "",
    appointmentDate: "",
    appointmentTime: "",
    reason: "",
    mode: "OFFLINE",
  });
  const [pets, setPets] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [bookedTimes, setBookedTimes] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const selectedDoctor = doctors.find((doctor) => doctor.id.toString() === appointment.doctorId);

  useEffect(() => {
    loadPets();
    loadDoctors();
  }, []);

  const loadPets = async () => {
    try {
      const response = await api.get("/pets");
      setPets(response.data);
    } catch (err) {
      console.error("Failed to load pets:", err);
      setError("Failed to load pets");
    }
  };

  const loadDoctors = async () => {
    try {
      const response = await api.get("/doctor");
      setDoctors(response.data);
    } catch (err) {
      console.error("Failed to load doctors:", err);
      setError("Failed to load doctors");
    }
  };

  const loadBookedTimes = async (doctorId, date) => {
    if (!doctorId || !date) {
      setBookedTimes([]);
      return;
    }

    try {
      const response = await api.get(`/appointments/doctor/${doctorId}`);
      const booked = (response.data || [])
        .filter((apt) =>
          apt.appointmentDate === date &&
          apt.appointmentTime &&
          (apt.status === "BOOKED" || apt.status === "RESCHEDULED")
        )
        .map((apt) => normalizeTime(apt.appointmentTime));

      setBookedTimes(booked);
    } catch (err) {
      // If endpoint isn't available, don't block booking.
      console.warn("Unable to load booked times, falling back to full availability", err);
      setBookedTimes([]);
    }
  };

  useEffect(() => {
    if (appointment.doctorId && appointment.appointmentDate) {
      loadBookedTimes(appointment.doctorId, appointment.appointmentDate);
    } else {
      setBookedTimes([]);
    }
  }, [appointment.doctorId, appointment.appointmentDate]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isWeekend(appointment.appointmentDate)) {
        setError("Appointments are not available on Saturday or Sunday");
        setLoading(false);
        return;
      }

      if (
        !appointment.petId ||
        !appointment.doctorId ||
        !appointment.appointmentDate ||
        !appointment.appointmentTime
      ) {
        setError("Please fill in all required fields");
        setLoading(false);
        return;
      }

      const appointmentData = {
        appointmentDate: appointment.appointmentDate,
        appointmentTime: normalizeTime(appointment.appointmentTime),
        reason: appointment.reason,
        mode: appointment.mode,
      };

      await api.post(`/appointments/${appointment.petId}/${appointment.doctorId}`, appointmentData);

      setSuccess("Appointment booked successfully!");
      setTimeout(() => {
        navigate("/my-appointments");
      }, 2000);
    } catch (err) {
      console.error("Failed to book appointment:", err);
      setError(err.response?.data || err.response?.data?.message || "Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="form-section" style={{ maxWidth: '500px' }}>
        <h2>📅 Book an Appointment</h2>
        {error && <div className="error">{error}</div>}
        {success && <div className="success" style={{ background: '#d1fae5', color: '#047857', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', textAlign: 'center', fontWeight: '500' }}>✅ {success}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Select Pet *</label>
            <select
              value={appointment.petId}
              onChange={(e) => {
                const selectedPet = pets.find(p => p.id.toString() === e.target.value);
                setAppointment({
                  ...appointment,
                  petId: e.target.value,
                  petName: selectedPet?.name || "",
                });
              }}
              required
            >
              <option value="">Choose a pet...</option>
              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.name} ({pet.type})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Select Doctor *</label>
            <select
              value={appointment.doctorId}
              onChange={(e) => {
                const selectedDoctor = doctors.find(d => d.id.toString() === e.target.value);
                setAppointment({
                  ...appointment,
                  doctorId: e.target.value,
                  doctorName: selectedDoctor?.name || "",
                  appointmentTime: "",
                });
              }}
              required
            >
              <option value="">Choose a doctor...</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} ({doctor.email})
                </option>
              ))}
            </select>
          </div>

          {appointment.mode === "OFFLINE" && formatClinicAddress(selectedDoctor) && (
            <div
              className="card"
              style={{
                marginBottom: "1rem",
                background: "rgba(15, 23, 42, 0.03)",
                border: "1px solid var(--border-subtle)",
                boxShadow: "none",
              }}
            >
              <p style={{ marginBottom: "0.5rem", fontWeight: 600 }}>Clinic Address</p>
              <p style={{ color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>
                {formatClinicAddress(selectedDoctor)}
              </p>
            </div>
          )}

          <div className="form-group">
            <label>Appointment Date *</label>
            <input
              type="date"
              value={appointment.appointmentDate}
              onChange={(e) =>
                setAppointment({
                  ...appointment,
                  appointmentDate: e.target.value,
                  appointmentTime: "",
                })
              }
              required
            />
            {appointment.appointmentDate && (
              <p className="hint" style={{ marginTop: "0.5rem", color: isWeekend(appointment.appointmentDate) ? "var(--danger)" : "var(--text-secondary)" }}>
                {formatDateWithDay(appointment.appointmentDate)}
                {isWeekend(appointment.appointmentDate) ? " - Weekend bookings are not available" : ""}
              </p>
            )}
          </div>

          <div className="form-group">
            <label>Appointment Time *</label>
            <select
              value={appointment.appointmentTime}
              onChange={(e) =>
                setAppointment({
                  ...appointment,
                  appointmentTime: e.target.value,
                })
              }
              required
              disabled={!appointment.doctorId || !appointment.appointmentDate || isWeekend(appointment.appointmentDate)}
            >
              <option value="">Choose a time slot...</option>
              {TIME_SLOTS.map((slot) => {
                const normalized = normalizeTime(slot);
                const isBooked = bookedTimes.includes(normalized);
                return (
                  <option key={slot} value={slot} disabled={isBooked}>
                    {slot} {isBooked ? "(Booked)" : ""}
                  </option>
                );
              })}
            </select>
            {appointment.doctorId && appointment.appointmentDate && bookedTimes.length >= TIME_SLOTS.length && (
              <p className="hint" style={{ color: "var(--danger)", marginTop: "0.5rem" }}>
                All slots booked for this date. Please choose another day or doctor.
              </p>
            )}
          </div>

          <div className="form-group">
            <label>Appointment Mode *</label>
            <select
              value={appointment.mode}
              onChange={(e) =>
                setAppointment({
                  ...appointment,
                  mode: e.target.value,
                })
              }
              required
            >
              <option value="OFFLINE">In-Person</option>
              <option value="ONLINE">Online</option>
            </select>
          </div>

          {appointment.mode === "OFFLINE" && formatClinicAddress(selectedDoctor) && (
            <p className="hint" style={{ marginBottom: "1rem", color: "var(--text-secondary)" }}>
              This in-person appointment will take place at: {formatClinicAddress(selectedDoctor)}
            </p>
          )}

          <div className="form-group">
            <label>Reason for Visit</label>
            <textarea
              placeholder="Describe the reason for the appointment..."
              value={appointment.reason}
              onChange={(e) =>
                setAppointment({
                  ...appointment,
                  reason: e.target.value,
                })
              }
              rows={4}
            />
          </div>

          <button disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            {loading ? "🔄 Booking..." : "✅ Book Appointment"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "1.5rem" }}>
          <Link to="/my-appointments" style={{ color: "var(--primary)", fontWeight: "500", textDecoration: "none" }}>
            ← View My Appointments
          </Link>
        </p>
      </div>
    </main>
  );
};

export default BookAppointment;
