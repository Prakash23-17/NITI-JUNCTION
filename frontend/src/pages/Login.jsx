
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (pin.length !== 4) {
      setError("Please enter your 4-digit PIN.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/auth/login", {
        pin: pin.trim(),
      });

      console.log("LOGIN RESPONSE:", response.data);

      if (response.data?.authenticated === true) {
        navigate("/dashboard");
      } else {
        setError(
          response.data?.message || "Invalid PIN. Please try again."
        );
      }
    } catch (err) {
      console.error("LOGIN ERROR:", err);

      if (err.response) {
        setError(
          `Server Error ${err.response.status}: ${
            err.response.data?.message ||
            JSON.stringify(err.response.data)
          }`
        );
      } else {
        setError(
          `Connection Error: ${err.message}`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.logo}>NITI JUNCTION</h1>

        <p style={styles.subtitle}>
          Digital Printing & Flex Register
        </p>

        <h2 style={styles.heading}>Welcome Back</h2>

        <p style={styles.description}>
          Enter your Admin PIN to continue
        </p>

        <form onSubmit={handleLogin}>
          <input
            type="password"
            value={pin}
            onChange={(e) =>
              setPin(e.target.value.replace(/\D/g, "").slice(0, 4))
            }
            placeholder="Enter 4-digit PIN"
            maxLength={4}
            style={styles.input}
            autoFocus
            inputMode="numeric"
            required
          />

          {error && (
            <p style={styles.error}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "PLEASE WAIT..." : "LOGIN"}
          </button>
        </form>

        <p style={styles.footer}>
          Secure Owner Access
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#eef3ff",
    fontFamily: "Arial, sans-serif",
    padding: "20px",
  },

  card: {
    width: "100%",
    maxWidth: "400px",
    background: "#ffffff",
    padding: "40px 30px",
    borderRadius: "16px",
    boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
    textAlign: "center",
  },

  logo: {
    color: "#1746a2",
    fontSize: "27px",
    marginBottom: "8px",
  },

  subtitle: {
    color: "#777",
    fontSize: "13px",
    marginBottom: "35px",
  },

  heading: {
    color: "#222",
    fontSize: "24px",
  },

  description: {
    color: "#777",
    fontSize: "14px",
    marginBottom: "25px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "15px",
    border: "2px solid #ccd5e5",
    borderRadius: "8px",
    fontSize: "18px",
    textAlign: "center",
    letterSpacing: "8px",
    marginBottom: "18px",
    outline: "none",
  },

  button: {
    width: "100%",
    padding: "15px",
    background: "#1746a2",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  error: {
    color: "#dc2626",
    fontSize: "13px",
    marginBottom: "12px",
    overflowWrap: "anywhere",
  },

  footer: {
    color: "#888",
    fontSize: "12px",
    marginTop: "25px",
  },
};

export default Login;
