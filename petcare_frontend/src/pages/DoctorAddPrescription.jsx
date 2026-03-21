import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { useAuth } from "../context/AuthContext";

const DoctorAddPrescription = () => {
  const { petId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [medicineName, setMedicineName] = useState("");
  const [morning, setMorning] = useState(false);
  const [afternoon, setAfternoon] = useState(false);
  const [night, setNight] = useState(false);
  const [durationDays, setDurationDays] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await api.post(
        `/prescriptions/add/${petId}`,
        {
          medicineName,
          morning,
          afternoon,
          night,
          durationDays: parseInt(durationDays),
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`, // 🔥 IMPORTANT
          },
        }
      );

      alert("Prescription added successfully ✅");
      navigate("/doctor-dashboard");

    } catch (err) {
      console.error(err);
      setError(
        err.response?.data ||
          "Failed to add prescription"
      );
    }
  };

  return (
    <main className="page-container glass-panel" style={{ maxWidth: '600px', margin: '3rem auto' }}>
      <div className="page-header" style={{ borderBottom: 'none', justifyContent: 'center' }}>
        <h2 className="page-title">💊 Add Prescription</h2>
      </div>

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-section" style={{ background: 'transparent', boxShadow: 'none', padding: 0 }}>
        <div className="form-group">
          <label>Medicine Name</label>
          <input
            type="text"
            required
            value={medicineName}
            onChange={(e) => setMedicineName(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ marginBottom: "1.5rem" }}>
          <label>Time</label>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem' }}>
            <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={morning}
                onChange={(e) => setMorning(e.target.checked)}
                style={{ width: 'auto', margin: 0 }}
              />
              Morning
            </label>

            <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={afternoon}
                onChange={(e) => setAfternoon(e.target.checked)}
                style={{ width: 'auto', margin: 0 }}
              />
              Afternoon
            </label>

            <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={night}
                onChange={(e) => setNight(e.target.checked)}
                style={{ width: 'auto', margin: 0 }}
              />
              Night
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Duration (Days)</label>
          <input
            type="number"
            required
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
        >
          Save Prescription
        </button>
      </form>
    </main>
  );
};

export default DoctorAddPrescription;