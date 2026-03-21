import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const ownerLinks = [
    { to: "/dashboard", label: "Home" },
    { to: "/pets", label: "Pets" },
    { to: "/book-appointment", label: "Appointments" },
    { to: "/medical-records", label: "Records" },
    { to: "/marketplace", label: "Shop" },
    { to: "/cart", label: "Cart" },
    { to: "/orders", label: "Orders" },
  ];

  const doctorLinks = [
    { to: "/doctor-dashboard", label: "Dashboard" },
    { to: "/doctor/appointments/history", label: "History" },
  ];

  const adminLinks = [
    { to: "/admin", label: "Admin" },
    { to: "/admin/marketplace", label: "Marketplace" },
  ];

  const roleLabel =
    user?.role === "OWNER" || user?.role === "owner"
      ? "Owner"
      : user?.role === "DOCTOR" || user?.role === "doctor"
        ? "Doctor"
        : user?.role === "ADMIN" || user?.role === "admin"
          ? "Admin"
          : "";

  const activeLinks =
    user?.role === "OWNER" || user?.role === "owner"
      ? ownerLinks
      : user?.role === "DOCTOR" || user?.role === "doctor"
        ? doctorLinks
        : user?.role === "ADMIN" || user?.role === "admin"
          ? adminLinks
          : [];

  return (
    <nav className="app-navbar">
      <div className="nav-shell">
        <Link to={user ? activeLinks[0]?.to || "/description" : "/description"} className="nav-brand">
          <span className="nav-brand-mark">PC</span>
          <span>
            <strong>PetCare</strong>
            <small>Smarter pet health</small>
          </span>
        </Link>

        <div className="nav-main">
          {!user && (
            <div className="nav-links-group">
              <NavLink to="/description" className={({ isActive }) => `nav-link${isActive ? " nav-link--active" : ""}`}>
                About
              </NavLink>
              <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? " nav-link--active" : ""}`}>
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary" style={{ textDecoration: "none" }}>
                Create Account
              </NavLink>
            </div>
          )}

          {user && (
            <>
              <div className="nav-links-group nav-links-scroll">
                {activeLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) => `nav-link${isActive ? " nav-link--active" : ""}`}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>

              <div className="nav-actions">
                <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Toggle color theme">
                  <span>{isDark ? "Light" : "Dark"}</span>
                  <strong>{theme === "dark" ? "Sun" : "Moon"}</strong>
                </button>

                <div className="nav-user-chip">
                  <span>{user.name || "User"}</span>
                  <small>{roleLabel}</small>
                </div>

                <button onClick={handleLogout} className="btn btn-secondary">
                  Logout
                </button>
              </div>
            </>
          )}

          {!user && (
            <div className="nav-actions">
              <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Toggle color theme">
                <span>{isDark ? "Light" : "Dark"}</span>
                <strong>{theme === "dark" ? "Sun" : "Moon"}</strong>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
