import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

const getApiErrorMessage = (err, fallback) => {
  const data = err.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data?.detail) {
    return data.detail;
  }

  if (data?.message) {
    return data.message;
  }

  if (data?.error) {
    return data.error;
  }

  return fallback;
};

const AdminDashboard = () => {
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [allDoctors, setAllDoctors] = useState([]);
  const [onlineAppointments, setOnlineAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const navigate = useNavigate();

  useEffect(() => {
    loadPendingDoctors();
    loadAllDoctors();
    loadOnlineAppointments();
  }, []);

  const loadPendingDoctors = async () => {
    try {
      const res = await api.get("/admin/pending-doctors");
      setPendingDoctors(res.data);
    } catch (err) {
      console.error("Error loading pending doctors", err);
    }
  };

  const loadAllDoctors = async () => {
    try {
      const res = await api.get("/admin/all-doctors");
      setAllDoctors(res.data);
    } catch (err) {
      console.error("Error loading all doctors", err);
    }
  };

  const loadOnlineAppointments = async () => {
    try {
      const res = await api.get("/admin/appointments/online");
      setOnlineAppointments(res.data);
    } catch (err) {
      console.error("Error loading online appointments", err);
    }
  };

  const approveDoctor = async (id) => {
    await api.put(`/admin/approve-doctor/${id}`);
    loadPendingDoctors();
    loadAllDoctors();
  };

  const rejectDoctor = async (id) => {
    await api.put(`/admin/reject-doctor/${id}`);
    loadPendingDoctors();
    loadAllDoctors();
  };

  const createMeeting = async (appointmentId) => {
    try {
      await api.post(`/admin/appointments/${appointmentId}/meeting`);
      loadOnlineAppointments();
    } catch (err) {
      console.error("Error creating meeting", err);
      alert(getApiErrorMessage(err, "Failed to create meeting"));
    }
  };

  const viewCertificate = async (doctorId) => {
    try {
      const response = await api.get(`/admin/doctor/${doctorId}/certificate`, {
        responseType: "blob"
      });

      const fileUrl = URL.createObjectURL(response.data);
      window.open(fileUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("Error loading certificate", err);
      alert("Failed to open certificate");
    }
  };

  return (
    <main className="page-container">
      <div
        className="page-header"
        style={{ flexDirection: "column", alignItems: "flex-start", borderBottom: "none" }}
      >
        <h1 className="page-title">Admin Dashboard</h1>
      </div>

      <div style={{ marginBottom: "2rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <button
          className={activeTab === "pending" ? "btn btn-primary" : "btn btn-secondary"}
          onClick={() => setActiveTab("pending")}
        >
          Pending Doctors
        </button>
        <button
          className={activeTab === "all" ? "btn btn-primary" : "btn btn-secondary"}
          onClick={() => setActiveTab("all")}
        >
          All Doctors
        </button>
        <button
          className={activeTab === "meetings" ? "btn btn-primary" : "btn btn-secondary"}
          onClick={() => setActiveTab("meetings")}
        >
          Online Meetings
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => navigate("/admin/marketplace")}
          style={{ marginLeft: "auto", background: "var(--primary-color)", color: "white", border: "none" }}
        >
          Manage Marketplace & Orders
        </button>
      </div>

      {activeTab === "pending" && (
        <div>
          <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem" }}>Pending Doctor Approvals</h2>

          {pendingDoctors.length === 0 && (
            <p style={{ color: "var(--text-muted)" }}>No pending doctors</p>
          )}

          <div className="grid-cards">
            {pendingDoctors.map((doc) => (
              <div key={doc.id} className="card">
                <h3 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>{doc.name}</h3>
                <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>{doc.email}</p>

                {doc.certificatePath && (
                  <div style={{ marginBottom: "1rem" }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => viewCertificate(doc.id)}
                    >
                      View Certificate
                    </button>
                  </div>
                )}

                <div style={{ display: "flex", gap: "0.75rem", marginTop: "auto" }}>
                  <button
                    className="btn"
                    style={{ background: "var(--success)", color: "white", flex: 1 }}
                    onClick={() => approveDoctor(doc.id)}
                  >
                    Approve
                  </button>

                  <button
                    className="btn btn-danger"
                    style={{ flex: 1 }}
                    onClick={() => rejectDoctor(doc.id)}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "all" && (
        <div>
          <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem" }}>All Registered Doctors</h2>

          <div className="grid-cards">
            {allDoctors.map((doc) => (
              <div key={doc.id} className="card">
                <div style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "0.5rem" }}>
                  {doc.name}
                </div>
                <div style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>{doc.email}</div>
                <div>
                  <span className={doc.approved ? "badge badge-success" : "badge badge-warning"}>
                    {doc.approved ? "Approved" : "Pending"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "meetings" && (
        <div>
          <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem" }}>Online Appointment Meetings</h2>

          {onlineAppointments.length === 0 && (
            <p style={{ color: "var(--text-muted)" }}>No online appointments found</p>
          )}

          <div className="grid-cards">
            {onlineAppointments.map((appointment) => (
              <div key={appointment.id} className="card">
                <h3 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>
                  {appointment.pet?.name}
                </h3>
                <div style={{ display: "grid", gap: "0.4rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                  <p><strong>Owner:</strong> {appointment.pet?.owner?.name}</p>
                  <p><strong>Doctor:</strong> {appointment.doctor?.name}</p>
                  <p><strong>Date:</strong> {formatDateWithDay(appointment.appointmentDate)}</p>
                  <p><strong>Time:</strong> {appointment.appointmentTime}</p>
                  <p><strong>Status:</strong> {appointment.status}</p>
                  <p>
                    <strong>Meeting:</strong>{" "}
                    {appointment.dailyRoomUrl ? "Created" : "Not created"}
                  </p>
                </div>

                <button
                  className={appointment.dailyRoomUrl ? "btn btn-secondary" : "btn btn-primary"}
                  onClick={() => createMeeting(appointment.id)}
                >
                  {appointment.dailyRoomUrl ? "Recheck Meeting" : "Create Jitsi Meeting"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
};

export default AdminDashboard;
