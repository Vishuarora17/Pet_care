import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosConfig";

const formatDateWithDay = (value) => {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const getStatusColor = (status) => {
  switch (status) {
    case "COMPLETED":
      return "var(--success)";
    case "CANCELLED":
      return "var(--danger)";
    default:
      return "var(--text-muted)";
  }
};

const getDisplayStatus = (status) => {
  switch (status) {
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
};

const formatClinicAddress = (doctor) => {
  if (!doctor) return "";

  return [
    doctor.clinicAddressLine1,
    doctor.clinicAddressLine2,
    [doctor.clinicCity, doctor.clinicState, doctor.clinicPostalCode].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join(", ");
};

const AppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/appointments");
      const historicalAppointments = (response.data || []).filter(
        (appointment) =>
          appointment.status === "COMPLETED" || appointment.status === "CANCELLED"
      );
      setAppointments(historicalAppointments);
    } catch (err) {
      console.error(err);
      setError("Failed to load appointment history");
    } finally {
      setLoading(false);
    }
  };

  const filteredAppointments = useMemo(() => {
    if (filter === "All") {
      return appointments;
    }

    return appointments.filter((appointment) => appointment.status === filter);
  }, [appointments, filter]);

  return (
    <main className="page-container">
      <div className="page-header">
        <h2 className="page-title">Appointment History</h2>

        <Link
          to="/my-appointments"
          className="btn btn-secondary"
          style={{ textDecoration: "none" }}
        >
          Back to Active
        </Link>
      </div>

      <div style={{ marginBottom: "2rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        {[
          { label: "All", value: "All" },
          { label: "Completed", value: "COMPLETED" },
          { label: "Cancelled", value: "CANCELLED" },
        ].map((option) => (
          <button
            key={option.value}
            onClick={() => setFilter(option.value)}
            className={`btn ${filter === option.value ? "btn-primary" : "btn-secondary"}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {loading && <div className="loading"></div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card text-center" style={{ padding: "3rem" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
            No historical appointments found
          </p>
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="grid-cards" style={{ gridTemplateColumns: "1fr" }}>
          {filteredAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="card"
              style={{
                borderLeft: `5px solid ${getStatusColor(appointment.status)}`,
                display: "grid",
                gridTemplateColumns: "1fr auto",
                alignItems: "center"
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.25rem", marginBottom: "0.75rem", color: "var(--text-primary)" }}>
                  {appointment.pet?.name}
                </h3>

                <div style={{ display: "grid", gap: "0.4rem", color: "var(--text-secondary)" }}>
                  <p><strong>Doctor:</strong> {appointment.doctor?.name}</p>
                  <p><strong>Date:</strong> {formatDateWithDay(appointment.appointmentDate)}</p>
                  {appointment.appointmentTime && (
                    <p><strong>Time:</strong> {appointment.appointmentTime}</p>
                  )}
                  <p><strong>Mode:</strong> {appointment.mode === "ONLINE" ? "Online" : "In-Person"}</p>
                  {appointment.mode === "OFFLINE" && formatClinicAddress(appointment.doctor) && (
                    <p><strong>Clinic:</strong> {formatClinicAddress(appointment.doctor)}</p>
                  )}
                  {appointment.reason && (
                    <p><strong>Reason:</strong> {appointment.reason}</p>
                  )}
                </div>
              </div>

              <span
                style={{
                  backgroundColor: getStatusColor(appointment.status),
                  color: "white",
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  fontWeight: "600",
                  fontSize: "0.9rem"
                }}
              >
                {getDisplayStatus(appointment.status)}
              </span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default AppointmentHistory;
