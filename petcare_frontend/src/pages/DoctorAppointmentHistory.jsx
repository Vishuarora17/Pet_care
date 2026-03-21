import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

const DoctorAppointmentHistory = () => {
  const navigate = useNavigate();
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
      const response = await api.get("/appointments/doctor");
      const history = (response.data || []).filter(
        (appointment) =>
          appointment.status === "COMPLETED" || appointment.status === "CANCELLED"
      );
      setAppointments(history);
    } catch (err) {
      console.error(err);
      setError("Failed to load doctor appointment history");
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
        <h2 className="page-title">Doctor Appointment History</h2>

        <Link
          to="/doctor-dashboard"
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
            No completed or cancelled appointments yet
          </p>
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="grid-cards">
          {filteredAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="card"
              style={{ borderTop: `4px solid ${getStatusColor(appointment.status)}` }}
            >
              <h4 style={{ fontSize: "1.25rem", marginBottom: "1rem", color: "var(--text-primary)" }}>
                {appointment.pet?.name}
              </h4>

              <div style={{ display: "grid", gap: "0.5rem", color: "var(--text-secondary)", fontSize: "0.95rem" }}>
                <p><strong>Owner:</strong> {appointment.pet?.owner?.name}</p>
                <p><strong>Date:</strong> {formatDateWithDay(appointment.appointmentDate)}</p>
                {appointment.appointmentTime && (
                  <p><strong>Time:</strong> {appointment.appointmentTime}</p>
                )}
                <p><strong>Mode:</strong> {appointment.mode === "ONLINE" ? "Online" : "In-Person"}</p>
                {appointment.reason && (
                  <p><strong>Reason:</strong> {appointment.reason}</p>
                )}
                <p>
                  <strong>Status:</strong>{" "}
                  <span style={{ color: getStatusColor(appointment.status), fontWeight: 600 }}>
                    {appointment.status}
                  </span>
                </p>
              </div>

              {appointment.status === "COMPLETED" && (
                <div
                  style={{
                    marginTop: "1rem",
                    display: "flex",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    onClick={() => navigate(`/doctor/prescription/${appointment.pet?.id}`)}
                    className="btn"
                    style={{ background: "var(--success)", color: "white", flex: 1, fontSize: "0.85rem" }}
                  >
                    Prescription
                  </button>

                  <button
                    onClick={() => navigate(`/doctor/add-report/${appointment.pet?.id}/${appointment.id}`)}
                    className="btn btn-primary"
                    style={{ flex: 1, fontSize: "0.85rem" }}
                  >
                    Report
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default DoctorAppointmentHistory;
