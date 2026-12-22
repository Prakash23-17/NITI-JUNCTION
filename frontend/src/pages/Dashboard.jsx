
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ClipboardList,
  PlusCircle,
  Users,
  FileBarChart,
  Printer,
} from "lucide-react";

function Dashboard() {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const menuItems = [
    {
      title: "New Booking",
      description: "Create a new printing entry",
      icon: PlusCircle,
      path: "/new-booking",
    },
    {
      title: "All Bookings",
      description: "View daily booking register",
      icon: ClipboardList,
      path: "/bookings",
    },
    {
      title: "Customers",
      description: "Manage customer details",
      icon: Users,
      path: "/customers",
    },
    {
      title: "Reports",
      description: "View business reports",
      icon: FileBarChart,
      path: "/reports",
    },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Dashboard</h1>
          <p style={styles.subtitle}>
            Welcome to NITI JUNCTION
          </p>
        </div>

        <div style={styles.date}>
          <CalendarDays size={18} />
          <span>{today}</span>
        </div>
      </div>

      <div style={styles.welcomeCard}>
        <div>
          <h2>Printing Business Register</h2>
          <p>
            Manage your flex printing and digital printing
            bookings in one place.
          </p>
        </div>
        <Printer size={65} />
      </div>

      <h2 style={styles.sectionTitle}>Quick Access</h2>

      <div style={styles.grid}>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              to={item.path}
              key={item.title}
              style={styles.card}
            >
              <div style={styles.iconBox}>
                <Icon size={27} />
              </div>

              <h3 style={styles.cardTitle}>{item.title}</h3>

              <p style={styles.cardDescription}>
                {item.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "30px",
    background: "#f4f7fc",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "30px",
  },
  heading: {
    color: "#173f8a",
    fontSize: "30px",
    margin: 0,
  },
  subtitle: {
    color: "#777",
    marginTop: "8px",
  },
  date: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    background: "#fff",
    padding: "12px 16px",
    borderRadius: "9px",
    color: "#1746a2",
  },
  welcomeCard: {
    background: "#1746a2",
    color: "#fff",
    padding: "30px",
    borderRadius: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "35px",
  },
  sectionTitle: {
    color: "#222",
    marginBottom: "20px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    textDecoration: "none",
    color: "#222",
    boxShadow: "0 3px 15px rgba(0,0,0,0.05)",
  },
  iconBox: {
    width: "52px",
    height: "52px",
    borderRadius: "12px",
    background: "#eaf0ff",
    color: "#1746a2",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: "15px",
  },
  cardTitle: {
    fontSize: "18px",
    marginBottom: "8px",
  },
  cardDescription: {
    color: "#777",
    fontSize: "13px",
  },
};

export default Dashboard;
