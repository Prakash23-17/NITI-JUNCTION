
import { useNavigate } from "react-router-dom";
import { LogOut, CalendarDays } from "lucide-react";
import api from "../services/api";

function Navbar() {
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      navigate("/");
    }
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.brand}>
        <h2>NITI JUNCTION</h2>
        <span>Digital & Flex Printing Register</span>
      </div>

      <div style={styles.right}>
        <div style={styles.date}>
          <CalendarDays size={17} />
          <span>{today}</span>
        </div>

        <button onClick={handleLogout} style={styles.logout}>
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </nav>
  );
}

const styles = {
  navbar: {
    minHeight: "72px",
    background: "#ffffff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 28px",
    gap: "15px",
    flexWrap: "wrap",
    borderBottom: "1px solid #e5eaf2",
    fontFamily: "Arial, sans-serif",
  },
  brand: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  brandName: {
    color: "#1746a2",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  date: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#555",
    fontSize: "13px",
  },
  logout: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#fff0f0",
    color: "#dc2626",
    border: "none",
    padding: "10px 15px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default Navbar;
