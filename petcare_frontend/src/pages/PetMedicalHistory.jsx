import { useState, useEffect } from "react";
import api from "../api/axiosConfig";
import { useAuth } from "../context/AuthContext";

const PetMedicalHistory = () => {
  const { user } = useAuth();

  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);

  const [vaccinations, setVaccinations] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [reports, setReports] = useState([]);

  const [activeTab, setActiveTab] = useState("vaccinations");

  // Vaccination Form
  const [vaccineName, setVaccineName] = useState("");
  const [givenDate, setGivenDate] = useState("");

  // Document Form
  const [docDescription, setDocDescription] = useState("");
  const [docFile, setDocFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Report Form
  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [visitDate, setVisitDate] = useState("");

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    try {
      const res = await api.get("/pets");
      setPets(res.data);

      if (res.data.length > 0) {
        setSelectedPet(res.data[0].id);
        loadAllData(res.data[0].id);
      }
    } catch (error) {
      console.error("Failed to load pets", error);
    }
  };

  const loadAllData = async (petId) => {
    try {
      const [vRes, dRes, rRes] = await Promise.all([
        api.get(`/vaccinations/pet/${petId}`),
        api.get(`/medical-documents/pet/${petId}`),
        api.get(`/medical-reports/pet/${petId}`)
      ]);

      setVaccinations(vRes.data);
      setDocuments(dRes.data);
      setReports(rRes.data);
    } catch (error) {
      console.error("Error loading data", error);
    }
  };

  const handlePetChange = (petId) => {
    setSelectedPet(petId);
    loadAllData(petId);
  };

  // =============================
  // ADD VACCINATION
  // =============================
  const handleAddVaccination = async (e) => {
    e.preventDefault();

    if (!vaccineName || !givenDate) {
      alert("Fill all fields");
      return;
    }

    try {
      await api.post(`/vaccinations/${selectedPet}`, {
        vaccineName,
        givenDate
      });

      setVaccineName("");
      setGivenDate("");
      loadAllData(selectedPet);
    } catch (error) {
      alert("Failed to add vaccination");
    }
  };

  // =============================
  // UPLOAD DOCUMENT
  // =============================
  const handleUploadDocument = async (e) => {
    e.preventDefault();

    if (!docDescription || !docFile) {
      alert("Provide description and file");
      return;
    }

    const formData = new FormData();
    formData.append("description", docDescription);
    formData.append("file", docFile);

    try {
      setUploading(true);

      await api.post(`/medical-documents/${selectedPet}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setDocDescription("");
      setDocFile(null);
      loadAllData(selectedPet);
    } catch (error) {
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!window.confirm("Delete this document?")) return;

    try {
      await api.delete(`/medical-documents/${docId}`);
      loadAllData(selectedPet);
    } catch (error) {
      alert("Delete failed");
    }
  };

  const handleDownloadDocument = async (doc) => {
    try {
      const response = await api.get(`/medical-documents/download/${doc.id}`, {
        responseType: "blob"
      });

      const fileUrl = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = doc.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error("Download failed", error);
      alert("Download failed");
    }
  };

  // =============================
  // ADD REPORT (Doctor Only)
  // =============================
  const handleAddReport = async (e) => {
    e.preventDefault();

    if (!diagnosis || !treatment || !visitDate) {
      alert("Fill all fields");
      return;
    }

    try {
      await api.post(`/medical-reports/${selectedPet}`, {
        diagnosis,
        treatment,
        visitDate
      });

      setDiagnosis("");
      setTreatment("");
      setVisitDate("");
      loadAllData(selectedPet);
    } catch (error) {
      alert("Failed to add report");
    }
  };

  return (
    <main className="page-container">
      <div className="page-header" style={{ borderBottom: 'none' }}>
        <h2 className="page-title">🐾 Pet Medical History</h2>
      </div>

      {/* Pet Selector */}
      <div style={{ marginBottom: "2rem" }}>
        <select
          value={selectedPet || ""}
          onChange={(e) => handlePetChange(parseInt(e.target.value))}
          style={{ 
            padding: "0.75rem 1rem", 
            borderRadius: "8px", 
            border: "1px solid var(--border-subtle)", 
            background: "var(--bg-app)",
            fontSize: "1rem",
            width: "100%",
            maxWidth: "300px"
          }}
        >
          {pets.map((pet) => (
            <option key={pet.id} value={pet.id}>
              {pet.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
        <button 
          className={`btn ${activeTab === "vaccinations" ? "btn-primary" : "btn-secondary"}`} 
          onClick={() => setActiveTab("vaccinations")}
        >
          💉 Vaccinations
        </button>
        <button 
          className={`btn ${activeTab === "documents" ? "btn-primary" : "btn-secondary"}`} 
          onClick={() => setActiveTab("documents")}
        >
          📁 Documents
        </button>
        <button 
          className={`btn ${activeTab === "reports" ? "btn-primary" : "btn-secondary"}`} 
          onClick={() => setActiveTab("reports")}
        >
          🩺 Reports
        </button>
      </div>

      {/* ================= VACCINATIONS ================= */}
      {activeTab === "vaccinations" && (
        <div>
          <form onSubmit={handleAddVaccination} className="form-section">
            <h4 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', color: 'var(--text-primary)' }}>Add Vaccination</h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Vaccine Name</label>
                <input
                  type="text"
                  placeholder="Vaccine Name"
                  value={vaccineName}
                  onChange={(e) => setVaccineName(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Date Given</label>
                <input
                  type="date"
                  value={givenDate}
                  onChange={(e) => setGivenDate(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ height: '42px' }}>Add Vaccination</button>
            </div>
          </form>

          <div className="grid-cards">
            {vaccinations.map((v) => (
              <div key={v.id} className="card">
                <strong style={{ fontSize: '1.2rem', display: 'block', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>{v.vaccineName}</strong>
                <div style={{ color: 'var(--text-secondary)', display: 'grid', gap: '0.25rem' }}>
                  <p><strong>Given:</strong> {v.givenDate}</p>
                  <p><strong>Next Due:</strong> <span style={{ color: 'var(--warning)', fontWeight: '600' }}>{v.nextDueDate}</span></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= DOCUMENTS ================= */}
      {activeTab === "documents" && (
        <div>
          <form onSubmit={handleUploadDocument} className="form-section">
            <h4 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', color: 'var(--text-primary)' }}>Upload Document</h4>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Description</label>
                <input
                  type="text"
                  placeholder="Document Description"
                  value={docDescription}
                  onChange={(e) => setDocDescription(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>File</label>
                <input
                  type="file"
                  onChange={(e) => setDocFile(e.target.files[0])}
                  style={{ padding: '0.5rem 0' }}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={uploading} style={{ height: '42px' }}>
                {uploading ? "Uploading..." : "Upload Document"}
              </button>
            </div>
          </form>

          <div className="grid-cards">
            {documents.map((doc) => (
              <div key={doc.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <strong style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{doc.description}</strong>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', wordBreak: 'break-all' }}>{doc.fileName}</p>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                  <button
                    className="btn"
                    style={{ background: 'var(--info)', color: 'white', flex: 1 }}
                    onClick={() => handleDownloadDocument(doc)}
                  >
                    Download
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => handleDeleteDocument(doc.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= REPORTS ================= */}
      {activeTab === "reports" && (
        <div>
          {user?.role === "DOCTOR" && (
            <form onSubmit={handleAddReport} className="form-section">
              <h4 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', color: 'var(--text-primary)' }}>Add Medical Report</h4>

              <div style={{ display: 'grid', gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Visit Date</label>
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Diagnosis</label>
                  <input
                    type="text"
                    placeholder="Diagnosis"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Treatment</label>
                  <input
                    type="text"
                    placeholder="Treatment"
                    value={treatment}
                    onChange={(e) => setTreatment(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary">Add Report</button>
              </div>
            </form>
          )}

          <div className="grid-cards">
            {reports.map((r) => (
              <div key={r.id} className="card">
                <div style={{ paddingBottom: '0.75rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)' }}>
                  <strong>Date:</strong> {r.visitDate}
                </div>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <p><strong>Diagnosis:</strong> {r.diagnosis}</p>
                  <p><strong>Treatment:</strong> {r.treatment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
};

export default PetMedicalHistory;
