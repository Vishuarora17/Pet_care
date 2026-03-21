import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosConfig";

const Pets = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/pets");
      setPets(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Please log in to view your pets.");
      } else if (err.response?.status === 403) {
        setError("Only pet owners can view pets.");
      } else {
        setError("Failed to load pets.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">
            My Pets
          </h1>

          <Link to="/add-pet" className="btn btn-success" style={{ textDecoration: 'none' }}>
            ➕ Add Pet
          </Link>
        </div>

        {loading && <div className="loading"></div>}
        {error && <div className="error">{error}</div>}

        {!loading && !error && pets.length === 0 && (
          <div className="card text-center" style={{ padding: "3rem" }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>No pets yet.</p>
            <Link to="/add-pet" className="btn btn-primary">
              Add your first pet
            </Link>
          </div>
        )}

        {!loading && !error && pets.length > 0 && (
          <div className="grid-cards">
            {pets.map((p) => (
              <div key={p.id} className="card">
                <div>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>{p.name}</h3>

                  <div style={{ display: 'grid', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                    <p>
                      <strong>Type:</strong> {p.type}
                    </p>
                    <p>
                      <strong>Breed:</strong> {p.breed}
                    </p>
                    {p.age && (
                      <p>
                        <strong>Age:</strong> {p.age}
                      </p>
                    )}
                    {p.gender && (
                      <p>
                        <strong>Gender:</strong> {p.gender}
                      </p>
                    )}
                  </div>

                  {/* ✅ View Prescriptions Button */}
                  <div style={{ marginTop: "1.5rem", paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
                    <Link
                      to={`/prescriptions/${p.id}`}
                      className="btn btn-primary"
                      style={{ width: '100%', textDecoration: 'none', justifyContent: 'center' }}
                    >
                      📜 View Prescriptions
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Pets;