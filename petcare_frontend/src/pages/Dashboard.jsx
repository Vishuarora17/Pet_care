import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  const actions = [
    { to: "/pets", label: "My Pets", desc: "Review profiles, prescriptions, and care history." },
    { to: "/book-appointment", label: "Book Visit", desc: "Schedule a new online or in-person appointment." },
    { to: "/my-appointments", label: "Upcoming", desc: "Keep track of active appointments and clinic details." },
    { to: "/marketplace", label: "Marketplace", desc: "Shop supplies with saved delivery details." },
  ];

  return (
    <main className="page-container">
      <section className="dashboard-hero">
        <div className="hero-panel">
          <p className="feature-kicker">Owner workspace</p>
          <h1>Welcome back, {user?.name || "Pet Parent"}.</h1>
          <p>
            Everything important is within quick reach now, from new bookings to marketplace orders and medical records.
          </p>

          <div className="hero-actions">
            <Link to="/book-appointment" className="btn btn-primary">
              Book Appointment
            </Link>
            <Link to="/orders" className="btn btn-secondary">
              Track Orders
            </Link>
          </div>
        </div>

        <div className="stat-grid">
          <div className="stat-tile">
            <span>Care hub</span>
            <strong>Appointments</strong>
            <p style={{ color: "var(--text-secondary)", marginTop: "0.4rem" }}>
              Online meetings, clinic addresses, and history are all easier to revisit.
            </p>
          </div>
          <div className="stat-tile">
            <span>Shopping</span>
            <strong>Orders</strong>
            <p style={{ color: "var(--text-secondary)", marginTop: "0.4rem" }}>
              Delivery address and order status stay visible in one flow.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="page-header">
          <h2 className="page-title">Quick Access</h2>
        </div>

        <div className="grid-cards">
          {actions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="card"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <h3 style={{ marginBottom: "0.55rem", fontSize: "1.2rem" }}>{action.label}</h3>
              <p style={{ color: "var(--text-secondary)" }}>{action.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
};

export default Dashboard;
