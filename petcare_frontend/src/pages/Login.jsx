import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await login(email, password);

      console.log("Logged in user:", data);

      // 🔥 Role-based navigation
      if (data.role === "ADMIN") {
        navigate("/admin");
      } 
      else if (data.role === "DOCTOR") {
        navigate("/doctor-dashboard");
      } 
      else if (data.role === "OWNER") {
        navigate("/dashboard");
      } 
      else {
        navigate("/");
      }

    } catch (err) {
      console.error(err);

      if (err.response?.status === 403) {
        setError("Doctor account is pending admin approval.");
      } else {
        setError(err.response?.data || err.message || "Invalid credentials");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="form-section">
        <h2>Sign in to PetCare</h2>

        {error && <div className="error">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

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

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p>
          Don’t have an account?{" "}
          <Link to="/register">Register here</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
