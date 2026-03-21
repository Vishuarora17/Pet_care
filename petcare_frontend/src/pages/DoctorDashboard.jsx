import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { useAuth } from "../context/AuthContext";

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
const getUpcomingWorkingDays = (count = 7) => {
  const days = [];
  const cursor = new Date();
  while (days.length < count) {
    const isoDate = cursor.toISOString().slice(0, 10);
    if (!isWeekend(isoDate)) {
      days.push(isoDate);
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
};

const DoctorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [treatedCount, setTreatedCount] = useState(0);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [rescheduleData, setRescheduleData] = useState({
    appointmentDate: "",
    appointmentTime: "",
  });
  const [loading, setLoading] = useState(true);
  const scheduleDays = getUpcomingWorkingDays();
  const activeAppointments = appointments.filter(
    (appointment) =>
      appointment.status === "BOOKED" || appointment.status === "RESCHEDULED"
  );

  const getAvailableTimeSlots = (date, excludeAppointmentId) => {
    const booked = appointments
      .filter(
        (a) =>
          a.appointmentDate === date &&
          a.id !== excludeAppointmentId &&
          (a.status === "BOOKED" || a.status === "RESCHEDULED")
      )
      .map((a) => normalizeTime(a.appointmentTime))
      .filter(Boolean);

    return TIME_SLOTS.map((slot) => ({
      slot,
      available: !booked.includes(normalizeTime(slot)),
    }));
  };

  useEffect(() => {
    loadAppointments();
    loadTreatedCount();
  }, []);

  // ================= LOAD DATA =================

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get("/appointments/doctor");
      setAppointments(response.data);
    } catch (err) {
      console.error("Failed to load appointments", err);
    } finally {
      setLoading(false);
    }
  };

  const loadTreatedCount = async () => {
    try {
      const response = await api.get("/appointments/doctor/treated-count");
      setTreatedCount(response.data);
    } catch (err) {
      console.error("Failed to load treated count");
    }
  };

  // ================= ACTIONS =================

  const markCompleted = async (id) => {
    try {
      await api.patch(`/appointments/doctor/${id}/complete`);
      await loadAppointments();
      await loadTreatedCount();
    } catch (err) {
      console.error("Failed to mark completed", err);
    }
  };

  const doctorCancel = async (id) => {
    try {
      await api.patch(`/appointments/doctor/${id}/cancel`);
      loadAppointments();
    } catch (err) {
      console.error("Cancel failed", err);
    }
  };

  const doctorReschedule = async (id) => {
    try {
      if (isWeekend(rescheduleData.appointmentDate)) {
        alert("Appointments are not available on Saturday or Sunday");
        return;
      }

      await api.patch(`/appointments/doctor/${id}/reschedule`, rescheduleData);
      setRescheduleData({ appointmentDate: "", appointmentTime: "" });
      setSelectedAppointment(null);
      loadAppointments();
    } catch (err) {
      console.error("Reschedule failed", err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "BOOKED":
      case "RESCHEDULED":
        return "var(--info)";
      case "COMPLETED":
        return "var(--success)";
      case "CANCELLED":
        return "var(--danger)";
      default:
        return "var(--text-muted)";
    }
  };

  const joinMeeting = async (appointmentId) => {
    try {
      const response = await api.get(`/appointments/${appointmentId}/meeting/join`);
      window.open(response.data.joinUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("Join meeting failed", err);
      alert(err.response?.data || "Unable to join meeting");
    }
  };

  const getAppointmentForSlot = (date, slot) =>
    activeAppointments.find(
      (appointment) =>
        appointment.appointmentDate === date &&
        normalizeTime(appointment.appointmentTime) === normalizeTime(slot) &&
        (appointment.status === "BOOKED" || appointment.status === "RESCHEDULED")
    );

  return (
    <main>
      <div className="page-container">
        <div className="page-header" style={{ borderBottom: "none" }}>
          <div>
            <h2 className="page-title">👨‍⚕️ Doctor Dashboard</h2>
            <p style={{ fontSize: "1.125rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
              Welcome, Dr. {user?.name} | Treated count: <strong>{treatedCount}</strong>
            </p>
          </div>
          <Link
            to="/doctor/appointments/history"
            className="btn btn-secondary"
            style={{ textDecoration: "none" }}
          >
            View History
          </Link>
        </div>

        {loading ? (
          <div className="loading"></div>
        ) : activeAppointments.length === 0 ? (
          <div className="card text-center" style={{ padding: "3rem" }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>No active appointments available</p>
          </div>
        ) : (
          <>
            <div className="table-container" style={{ marginBottom: "2rem" }}>
              <table>
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Date</th>
                    {TIME_SLOTS.map((slot) => (
                      <th key={slot}>{slot}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {scheduleDays.map((date) => (
                    <tr key={date}>
                      <td style={{ fontWeight: 600 }}>
                        {new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: "long" })}
                      </td>
                      <td>{new Date(`${date}T00:00:00`).toLocaleDateString()}</td>
                      {TIME_SLOTS.map((slot) => {
                        const slotAppointment = getAppointmentForSlot(date, slot);
                        return (
                          <td key={`${date}-${slot}`} style={{ minWidth: "140px", verticalAlign: "top" }}>
                            {slotAppointment ? (
                              <div
                                style={{
                                  background: "var(--primary-light)",
                                  border: "1px solid var(--border-subtle)",
                                  borderRadius: "10px",
                                  padding: "0.5rem",
                                }}
                              >
                                <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                                  {slotAppointment.pet?.name}
                                </div>
                                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                                  {slotAppointment.pet?.owner?.name}
                                </div>
                                <div
                                  style={{
                                    fontSize: "0.75rem",
                                    color: getStatusColor(slotAppointment.status),
                                    fontWeight: 600,
                                    marginTop: "0.25rem",
                                  }}
                                >
                                  {slotAppointment.status}
                                </div>
                              </div>
                            ) : (
                              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Available</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid-cards">
              {activeAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="card"
                  style={{
                    borderTop: `4px solid ${getStatusColor(appointment.status)}`,
                  }}
                >
                  <h4 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>🐾 {appointment.pet?.name}</h4>
                  
                  <div style={{ display: 'grid', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                    <p><strong>Owner:</strong> {appointment.pet?.owner?.name}</p>
                    <p><strong>Date:</strong> {formatDateWithDay(appointment.appointmentDate)}</p>
                    <p><strong>Mode:</strong> {appointment.mode === "ONLINE" ? "Online" : "In-Person"}</p>
                    <p><strong>Time:</strong> {appointment.appointmentTime}</p>
                    <p><strong>Reason:</strong> {appointment.reason}</p>
                    <p>
                      <strong>Status:</strong>{" "}
                      <span style={{ color: getStatusColor(appointment.status), fontWeight: '600' }}>
                        {appointment.status}
                      </span>
                    </p>
                  </div>

                  <div style={{ marginTop: "1.5rem" }}>
                    <button
                      onClick={() =>
                        navigate(
                          `/medical-records?petId=${appointment.pet?.id}`
                        )
                      }
                      className="btn"
                      style={{ background: 'var(--secondary)', color: 'white', width: '100%' }}
                    >
                      📁 View Medical Records
                    </button>
                  </div>

                  {appointment.mode === "ONLINE" && appointment.dailyRoomUrl && (
                    <div style={{ marginTop: "0.75rem" }}>
                      <button
                        onClick={() => joinMeeting(appointment.id)}
                        className="btn btn-primary"
                        style={{ width: "100%" }}
                      >
                        Join Jitsi Meeting
                      </button>
                    </div>
                  )}

                  {(appointment.status === "BOOKED" ||
                    appointment.status === "RESCHEDULED") && (
                    <div
                      style={{
                        marginTop: "1rem",
                        display: "flex",
                        gap: "0.5rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        onClick={() =>
                          markCompleted(appointment.id)
                        }
                        className="btn"
                        style={{ background: 'var(--success)', color: 'white', flex: 1 }}
                      >
                        ✅ Complete
                      </button>

                      <button
                        onClick={() =>
                          doctorCancel(appointment.id)
                        }
                        className="btn btn-danger"
                        style={{ flex: 1 }}
                      >
                        ❌ Cancel
                      </button>

                      <button
                        onClick={() => {
                          setSelectedAppointment(appointment);
                          setRescheduleData({
                            appointmentDate:
                              appointment.appointmentDate || "",
                            appointmentTime:
                              appointment.appointmentTime || "",
                          });
                        }}
                        className="btn"
                        style={{ background: 'var(--warning)', color: 'white', width: '100%', marginTop: '0.5rem' }}
                      >
                        🔄 Reschedule
                      </button>
                    </div>
                  )}

                  {selectedAppointment?.id === appointment.id && (
                    <div
                      style={{
                        marginTop: "1rem",
                        background: "var(--bg-app)",
                        border: "1px solid var(--border-subtle)",
                        padding: "1rem",
                        borderRadius: "8px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.75rem",
                      }}
                    >
                      <input
                        type="date"
                        value={rescheduleData.appointmentDate}
                        onChange={(e) =>
                          setRescheduleData({
                            ...rescheduleData,
                            appointmentDate: e.target.value,
                            appointmentTime: "",
                          })
                        }
                        style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}
                      />
                      {rescheduleData.appointmentDate && (
                        <p style={{ color: isWeekend(rescheduleData.appointmentDate) ? "var(--danger)" : "var(--text-secondary)" }}>
                          {formatDateWithDay(rescheduleData.appointmentDate)}
                          {isWeekend(rescheduleData.appointmentDate) ? " - Weekend bookings are not available" : ""}
                        </p>
                      )}

                      <select
                        value={rescheduleData.appointmentTime}
                        onChange={(e) =>
                          setRescheduleData({
                            ...rescheduleData,
                            appointmentTime: e.target.value,
                          })
                        }
                        style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}
                        disabled={isWeekend(rescheduleData.appointmentDate)}
                      >
                        <option value="">Pick a time</option>
                        {getAvailableTimeSlots(
                          rescheduleData.appointmentDate,
                          selectedAppointment?.id
                        ).map(({ slot, available }) => (
                          <option key={slot} value={slot} disabled={!available}>
                            {slot} {available ? "" : "(Booked)"}
                          </option>
                        ))}
                      </select>
                      {rescheduleData.appointmentDate &&
                        getAvailableTimeSlots(
                          rescheduleData.appointmentDate,
                          selectedAppointment?.id
                        ).every((s) => !s.available) && (
                          <p style={{ color: "var(--danger)", marginTop: "0.5rem" }}>
                            No available slots for this date. Please choose another day.
                          </p>
                        )}

                      <button
                        onClick={() =>
                          doctorReschedule(appointment.id)
                        }
                        className="btn btn-primary"
                      >
                        Save Changes
                      </button>
                    </div>
                  )}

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
                        onClick={() =>
                          navigate(
                            `/doctor/prescription/${appointment.pet?.id}`
                          )
                        }
                        className="btn"
                        style={{ background: 'var(--success)', color: 'white', flex: 1, fontSize: '0.85rem' }}
                      >
                        💊 Prescription
                      </button>

                      <button
                        onClick={() =>
                          navigate(
                            `/doctor/add-report/${appointment.pet?.id}/${appointment.id}`
                          )
                        }
                        className="btn btn-primary"
                        style={{ flex: 1, fontSize: '0.85rem' }}
                      >
                        📝 Report
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default DoctorDashboard;
