import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";

const AddReport = () => {
  const { petId, appointmentId } = useParams();
  const navigate = useNavigate();

  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [visitDate, setVisitDate] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!diagnosis || !treatment || !visitDate) {
      alert("Please fill all fields");
      return;
    }

    try {
      await api.post(`/medical-reports/${petId}`, {
        diagnosis,
        treatment,
        visitDate,
        appointmentId
      });

      alert("Report added successfully ✅");
      navigate("/doctor/dashboard");
    } catch (error) {
      console.error("Error adding report", error);
      alert("Failed to add report");
    }
  };

  return (
    <main className="page-container" style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="form-section">
        <h2>📝 Add Medical Report</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Visit Date</label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Diagnosis</label>
            <input
              type="text"
              placeholder="e.g. Mild infection"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Treatment</label>
            <input
              type="text"
              placeholder="e.g. Prescribed antibiotics"
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            Save Report
          </button>
        </form>
      </div>
    </main>
  );
};

export default AddReport;