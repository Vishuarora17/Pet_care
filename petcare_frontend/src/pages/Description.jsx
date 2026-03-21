import { Link } from "react-router-dom";

const Description = () => {
  const featureCards = [
    {
      title: "Appointments that stay organized",
      description: "Book visits, avoid double-booked slots, and keep online and offline appointments easy to follow.",
    },
    {
      title: "Records in one place",
      description: "Prescriptions, reports, and medical history stay attached to each pet instead of getting lost in chat or paper files.",
    },
    {
      title: "Marketplace with real delivery flow",
      description: "Browse products, pay securely, and keep saved delivery details ready for future orders.",
    },
  ];

  const steps = [
    "Create an account as a pet owner, doctor, or admin.",
    "Add pets, clinic details, or delivery information once and reuse them later.",
    "Manage appointments, orders, and care updates from one cleaner dashboard.",
  ];

  return (
    <main className="page-container" style={{ display: "grid", gap: "1.5rem" }}>
      <section className="marketing-hero">
        <div>
          <span className="marketing-badge">Modern pet care workflow</span>
          <h1>One calm, connected place for appointments, records, and orders.</h1>
          <p className="marketing-subtitle">
            PetCare brings owners, doctors, and admins into a single system that feels faster to use, easier to trust, and clearer on mobile or desktop.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Create Account
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign In
            </Link>
          </div>
        </div>

        <div className="marketing-visual"></div>
      </section>

      <section className="marketing-section">
        <p className="feature-kicker">Why it feels better now</p>
        <div className="feature-grid">
          {featureCards.map((feature) => (
            <article key={feature.title} className="feature-card">
              <strong>{feature.title}</strong>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-section">
        <p className="feature-kicker">How it works</p>
        <div className="feature-grid">
          {steps.map((step, index) => (
            <article key={step} className="feature-card">
              <strong>Step {index + 1}</strong>
              <p>{step}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-cta">
        <h3>Made to reduce chaos, not add more screens.</h3>
        <p>
          Use light or dark mode, move quickly through the main tasks, and keep the details that matter visible when you need them.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-secondary">
            Start Free
          </Link>
          <Link to="/login" className="btn btn-secondary">
            Continue to Login
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Description;
