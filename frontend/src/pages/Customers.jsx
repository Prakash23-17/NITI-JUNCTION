
import { useEffect, useMemo, useState } from "react";
import { Users, Search, RefreshCw } from "lucide-react";
import api from "../services/api";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getBookingDate(booking) {
  const date =
    booking.bookingDate ||
    booking.booking_date ||
    booking.date;

  if (!date) return "";

  if (typeof date === "string") {
    const match = date.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(getTodayDate());

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/bookings");

      const bookingData = Array.isArray(response.data)
        ? response.data
        : [];

      setBookings(bookingData);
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

  // Selected date ke bookings filter karna
  const filteredBookings = useMemo(() => {
    return selectedDate === "ALL"
      ? bookings
      : bookings.filter(
          (booking) => getBookingDate(booking) === selectedDate
        );
  }, [bookings, selectedDate]);

  // Customer calculation - memoized data par hi chalega
  useEffect(() => {
    const customerMap = new Map();

    filteredBookings.forEach((booking) => {
      const name = String(
        booking.customerName ||
          booking.customer_name ||
          ""
      ).trim();

      const mobile = String(booking.mobile || "").trim();

      if (!name) return;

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

      const total = Number(
        booking.totalAmount ??
          booking.total_payment ??
          0
      );

      const paid = Number(
        booking.advanceAmount ??
          booking.paid_amount ??
          booking.paidAmount ??
          0
      );

      const pending = Number(
        booking.dueAmount ??
          booking.due_amount ??
          Math.max(0, total - paid)
      );

      customer.totalAmount += total;
      customer.paidAmount += paid;
      customer.pendingAmount += pending;
    });

    setCustomers(Array.from(customerMap.values()));
  }, [filteredBookings]);

  // Search filter
  const filteredCustomers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(searchText) ||
        customer.mobile.includes(searchText)
    );
  }, [customers, search]);

  const money = (amount) =>
    "₹" + Number(amount || 0).toLocaleString("en-IN");

  const formatSelectedDate = () => {
    if (selectedDate === "ALL") {
      return "All Dates";
    }

    const date = new Date(`${selectedDate}T00:00:00`);

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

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
          <span>{filteredCustomers.length} Customers</span>
        </div>
      </div>

      {/* DATE FILTER */}
      <div style={styles.dateSection}>
        <div style={styles.dateInfo}>
          <strong>Customer Date:</strong>
          <span>{formatSelectedDate()}</span>
        </div>

        <div style={styles.dateControls}>
          <input
            type="date"
            value={selectedDate === "ALL" ? "" : selectedDate}
            onChange={(e) => {
              if (e.target.value) {
                setSelectedDate(e.target.value);
              }
            }}
            style={styles.dateInput}
          />

          <button
            type="button"
            onClick={() => setSelectedDate("ALL")}
            style={{
              ...styles.allButton,
              background:
                selectedDate === "ALL" ? "#173f8a" : "#fff",
              color:
                selectedDate === "ALL" ? "#fff" : "#1746a2",
            }}
          >
            All Customers
          </button>

          <button
            type="button"
            onClick={() => setSelectedDate(getTodayDate())}
            style={styles.todayButton}
          >
            Today
          </button>
        </div>
      </div>

      {/* SEARCH AND REFRESH */}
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
          type="button"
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
                    No customers found for this date.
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

                    <td style={styles.td}>
                      {customer.mobile}
                    </td>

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

      <p style={styles.count}>
        Showing {filteredCustomers.length} customers
        {" | "}
        {formatSelectedDate()}
      </p>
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
  dateSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    background: "#fff",
    padding: "16px",
    borderRadius: "10px",
    marginBottom: "20px",
  },
  dateInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    color: "#1746a2",
  },
  dateControls: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
  },
  dateInput: {
    padding: "11px",
    border: "1px solid #ddd",
    borderRadius: "7px",
    fontSize: "13px",
  },
  allButton: {
    border: "1px solid #1746a2",
    borderRadius: "7px",
    padding: "11px 15px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  todayButton: {
    background: "#eaf0ff",
    color: "#1746a2",
    border: "none",
    borderRadius: "7px",
    padding: "11px 15px",
    cursor: "pointer",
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
  count: {
    color: "#777",
    fontSize: "13px",
    marginTop: "15px",
  },
};

export default Customers;
