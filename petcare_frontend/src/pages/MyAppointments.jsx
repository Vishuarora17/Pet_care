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
    case "BOOKED":
      return "var(--info)";
    case "RESCHEDULED":
      return "var(--warning)";
    default:
      return "var(--text-muted)";
  }
};

const getDisplayStatus = (status) => {
  switch (status) {
    case "BOOKED":
      return "Scheduled";
    case "RESCHEDULED":
      return "Rescheduled";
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

const MyAppointments = () => {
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
      const activeAppointments = (response.data || []).filter(
        (appointment) =>
          appointment.status === "BOOKED" || appointment.status === "RESCHEDULED"
      );
      setAppointments(activeAppointments);
    } catch (err) {
      console.error(err);
      setError("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (id) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmCancel) return;

    try {
      await api.patch(`/appointments/owner/${id}/cancel`);
      loadAppointments();
    } catch (err) {
      console.error(err);
      setError("Failed to cancel appointment");
    }
  };

  const joinMeeting = async (appointmentId) => {
    try {
      const response = await api.get(`/appointments/${appointmentId}/meeting/join`);
      window.open(response.data.joinUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error(err);
      setError(err.response?.data || "Unable to join meeting");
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
        <h2 className="page-title">My Appointments</h2>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link
            to="/appointment-history"
            className="btn btn-secondary"
            style={{ textDecoration: "none" }}
          >
            View History
          </Link>
          <Link
            to="/book-appointment"
            className="btn btn-primary"
            style={{ textDecoration: "none" }}
          >
            + Book New
          </Link>
        </div>
      </div>

      <div style={{ marginBottom: "2rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        {[
          { label: "All", value: "All" },
          { label: "Scheduled", value: "BOOKED" },
          { label: "Rescheduled", value: "RESCHEDULED" },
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

      {!loading && filteredAppointments.length === 0 && (
        <div className="card text-center" style={{ padding: "3rem" }}>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem", fontSize: "1.1rem" }}>
            No active appointments found
          </p>

          <Link
            to="/book-appointment"
            className="btn btn-primary"
            style={{ textDecoration: "none" }}
          >
            Book your next appointment
          </Link>
        </div>
      )}

      {!loading && filteredAppointments.length > 0 && (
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

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "1rem",
                }}
              >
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

                <button
                  onClick={() => cancelAppointment(appointment.id)}
                  className="btn btn-danger"
                  style={{ width: "100%" }}
                >
                  Cancel
                </button>

                {appointment.mode === "ONLINE" && appointment.dailyRoomUrl && (
                  <button
                    onClick={() => joinMeeting(appointment.id)}
                    className="btn btn-primary"
                    style={{ width: "100%" }}
                  >
                    Join Meeting
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyAppointments;
