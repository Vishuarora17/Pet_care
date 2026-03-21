import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axiosConfig";

const AddPet = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [pet, setPet] = useState({
    name: "",
    type: "",
    breed: "",
    age: "",
    gender: "",
  });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/pets", pet);
      navigate("/pets");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to add pet");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="page-container" style={{ maxWidth: "560px" }}>
        <div style={{ marginBottom: "1.5rem" }}>
          <Link to="/pets" className="btn btn-secondary">
            ← Back to Pets
          </Link>
        </div>
        <div className="glass-panel">
          <h2 style={{ fontSize: "1.75rem", fontWeight: 600, marginBottom: "1.5rem" }}>✨ Add a new pet</h2>
          {error && <div className="error">{error}</div>}

          <form onSubmit={submit}>
            <div className="form-group">
              <label>Name *</label>
              <input
                placeholder="e.g. Buddy"
                value={pet.name}
                onChange={(e) => setPet({ ...pet, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Type *</label>
              <input
                placeholder="e.g. Dog, Cat"
                value={pet.type}
                onChange={(e) => setPet({ ...pet, type: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Breed *</label>
              <input
                placeholder="e.g. Golden Retriever"
                value={pet.breed}
                onChange={(e) => setPet({ ...pet, breed: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Age (optional)</label>
              <input
                placeholder="e.g. 3 years"
                value={pet.age}
                onChange={(e) => setPet({ ...pet, age: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Gender (optional)</label>
              <input
                placeholder="e.g. Male, Female"
                value={pet.gender}
                onChange={(e) => setPet({ ...pet, gender: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? "Adding…" : "Add Pet"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default AddPet;
