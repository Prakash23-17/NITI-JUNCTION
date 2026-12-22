
import { useEffect, useState } from "react";
import { Users, Search, RefreshCw } from "lucide-react";
import api from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/bookings");
      const bookings = Array.isArray(response.data)
        ? response.data
        : [];

      const customerMap = new Map();

      bookings.forEach((booking) => {
        const name = String(
          booking.customerName ||
          booking.customer_name ||
          ""
        ).trim();

        const mobile = String(booking.mobile || "").trim();

        if (!name) return;

        // Name aur mobile dono se unique customer identify hoga
        const normalizedName = name.toLowerCase();
        const normalizedMobile = mobile.replace(/\D/g, "");

        const key = `${normalizedName}_${normalizedMobile}`;

        if (!customerMap.has(key)) {
          customerMap.set(key, {
            name,
            mobile: mobile || "-",
            totalBookings: 0,
            totalAmount: 0,
            paidAmount: 0,
            pendingAmount: 0,
          });
        }

        const customer = customerMap.get(key);

        customer.totalBookings += 1;

        customer.totalAmount += Number(
          booking.totalAmount ??
          booking.total_payment ??
          0
        );

        customer.paidAmount += Number(
          booking.advanceAmount ??
          booking.paid_amount ??
          booking.paidAmount ??
          0
        );

        customer.pendingAmount += Number(
          booking.dueAmount ??
          booking.due_amount ??
          Math.max(
            0,
            Number(booking.totalAmount ?? booking.total_payment ?? 0) -
            Number(booking.advanceAmount ?? booking.paid_amount ?? 0)
          )
        );
      });

      setCustomers(Array.from(customerMap.values()));
    } catch (err) {
      console.error("CUSTOMER LOAD ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Customers load nahi ho paye. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    customer.mobile.includes(search)
  );

  const money = (amount) =>
    "₹" + Number(amount || 0).toLocaleString("en-IN");

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Customers</h1>
          <p style={styles.subtitle}>
            Your printing business customer register
          </p>
        </div>

        <div style={styles.totalBox}>
          <Users size={22} />
          <span>{customers.length} Customers</span>
        </div>
      </div>

      <div style={styles.toolbar}>
        <div style={styles.searchBox}>
          <Search size={19} color="#777" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name or mobile..."
            style={styles.searchInput}
          />
        </div>

        <button
          onClick={fetchCustomers}
          style={styles.refreshButton}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {loading ? (
        <p style={styles.message}>Loading customers...</p>
      ) : error ? (
        <p style={styles.error}>{error}</p>
      ) : (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Customer Name</th>
                <th style={styles.th}>Mobile</th>
                <th style={styles.th}>Total Bookings</th>
                <th style={styles.th}>Total Amount</th>
                <th style={styles.th}>Paid Amount</th>
                <th style={styles.th}>Pending Amount</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={styles.empty}>
                    No customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={`${customer.name.toLowerCase()}_${customer.mobile}`}
                  >
                    <td style={styles.td}>
                      <strong>{customer.name}</strong>
                    </td>

                    <td style={styles.td}>{customer.mobile}</td>

                    <td style={styles.td}>
                      {customer.totalBookings}
                    </td>

                    <td style={styles.td}>
                      {money(customer.totalAmount)}
                    </td>

                    <td style={styles.td}>
                      {money(customer.paidAmount)}
                    </td>

                    <td style={styles.td}>
                      <strong
                        style={{
                          color:
                            customer.pendingAmount > 0
                              ? "#dc2626"
                              : "#15803d",
                        }}
                      >
                        {money(customer.pendingAmount)}
                      </strong>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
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
    marginBottom: "25px",
  },
  heading: {
    color: "#173f8a",
    fontSize: "28px",
    margin: 0,
  },
  subtitle: {
    color: "#777",
  },
  totalBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#1746a2",
    background: "#fff",
    padding: "14px 18px",
    borderRadius: "9px",
  },
  toolbar: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "#fff",
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "0 12px",
    flex: 1,
    minWidth: "220px",
  },
  searchInput: {
    border: "none",
    outline: "none",
    padding: "13px 0",
    width: "100%",
  },
  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#fff",
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "12px 16px",
    cursor: "pointer",
  },
  tableContainer: {
    overflowX: "auto",
    background: "#fff",
    borderRadius: "12px",
  },
  table: {
    width: "100%",
    minWidth: "850px",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  th: {
    background: "#eaf0ff",
    color: "#1746a2",
    padding: "16px",
    fontSize: "13px",
  },
  td: {
    padding: "16px",
    borderBottom: "1px solid #eee",
    color: "#444",
    fontSize: "13px",
  },
  empty: {
    textAlign: "center",
    padding: "30px",
    color: "#777",
  },
  message: {
    textAlign: "center",
    padding: "30px",
  },
  error: {
    color: "#dc2626",
  },
};

export default Customers;
