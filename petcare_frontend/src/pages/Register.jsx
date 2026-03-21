import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("owner");
  const [certificate, setCertificate] = useState(null);
  const [clinicAddress, setClinicAddress] = useState({
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (role === "doctor" && !certificate) {
      setError("Doctor must upload certificate");
      return;
    }

    if (
      role === "doctor" &&
      (
        !clinicAddress.addressLine1.trim() ||
        !clinicAddress.city.trim() ||
        !clinicAddress.state.trim() ||
        !clinicAddress.postalCode.trim()
      )
    ) {
      setError("Doctor clinic address is required");
      return;
    }

    try {
      setLoading(true);

      const data = await register(name, email, password, role, certificate, clinicAddress);

      // 👨‍⚕️ Doctor must wait for admin approval
      if (data.role === "DOCTOR") {
        alert("Doctor registered successfully. Wait for admin approval.");
        navigate("/login");
      } 
      // 🐾 Owner goes to dashboard
      else {
        navigate("/dashboard");
      }

    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="form-section">
        <h2>Create Account</h2>

        {error && <div className="error">❌ {error}</div>}

        <form onSubmit={submit}>

          {/* ROLE */}
          <div className="form-group">
            <label>Register As</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="owner">🐾 Pet Owner</option>
              <option value="doctor">👨‍⚕️ Veterinary Doctor</option>
            </select>
          </div>

          {/* NAME */}
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* EMAIL */}
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* CERTIFICATE */}
          {role === "doctor" && (
            <>
              <div className="form-group">
                <label>Clinic Address</label>
                <input
                  type="text"
                  placeholder="Clinic address line 1"
                  value={clinicAddress.addressLine1}
                  onChange={(e) =>
                    setClinicAddress({
                      ...clinicAddress,
                      addressLine1: e.target.value,
                    })
                  }
                  required
                />
                <input
                  type="text"
                  placeholder="Clinic address line 2 (optional)"
                  value={clinicAddress.addressLine2}
                  onChange={(e) =>
                    setClinicAddress({
                      ...clinicAddress,
                      addressLine2: e.target.value,
                    })
                  }
                  style={{ marginTop: "0.75rem" }}
                />
                <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", marginTop: "0.75rem" }}>
                  <input
                    type="text"
                    placeholder="City"
                    value={clinicAddress.city}
                    onChange={(e) =>
                      setClinicAddress({
                        ...clinicAddress,
                        city: e.target.value,
                      })
                    }
                    required
                  />
                  <input
                    type="text"
                    placeholder="State"
                    value={clinicAddress.state}
                    onChange={(e) =>
                      setClinicAddress({
                        ...clinicAddress,
                        state: e.target.value,
                      })
                    }
                    required
                  />
                  <input
                    type="text"
                    placeholder="Postal code"
                    value={clinicAddress.postalCode}
                    onChange={(e) =>
                      setClinicAddress({
                        ...clinicAddress,
                        postalCode: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Upload Medical Certificate</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.png"
                  onChange={(e) => setCertificate(e.target.files[0])}
                  style={{ padding: '0.5rem' }}
                />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p style={{ marginTop: "1.5rem" }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
};

export default Register;
