import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axiosConfig";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔄 Restore login state on refresh
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const name = localStorage.getItem("userName");

    if (token && role) {
      setUser({ token, role, name });
    }

    setLoading(false);
  }, []);

  // 🔐 LOGIN
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("userName", data.name);

    setUser({
      token: data.token,
      role: data.role,
      name: data.name
    });

    return data;
  };

  // 📝 REGISTER (Owner + Doctor)
  const register = async (name, email, password, role, certificate, clinicAddress) => {

    // 👨‍⚕️ DOCTOR REGISTRATION
    if (role === "doctor") {

      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("clinicAddressLine1", clinicAddress?.addressLine1 || "");
      formData.append("clinicAddressLine2", clinicAddress?.addressLine2 || "");
      formData.append("clinicCity", clinicAddress?.city || "");
      formData.append("clinicState", clinicAddress?.state || "");
      formData.append("clinicPostalCode", clinicAddress?.postalCode || "");
      formData.append("certificate", certificate);

      await api.post("/auth/register/doctor", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      // Doctor must wait for admin approval
      return {
        role: "DOCTOR",
        message: "Doctor registered. Waiting for admin approval."
      };
    }

    // 🐾 OWNER REGISTRATION
    await api.post("/auth/register", {
      name,
      email,
      password
    });

    // Owners auto login
    return await login(email, password);
  };

  // 🚪 LOGOUT
  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => useContext(AuthContext);
