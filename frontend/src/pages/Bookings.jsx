
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
} from "lucide-react";
import api from "../services/api";

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/bookings");
      console.log("BOOKINGS API DATA:", response.data);

      setBookings(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("BOOKINGS LOAD ERROR:", err);
      setError(
        err.response?.data?.message ||
        "Bookings load nahi ho payi. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const getId = (booking) => booking.id || booking._id;

  const getName = (booking) =>
    booking.customerName || booking.customer_name || "";

  const getItems = (booking) =>
    booking.items || booking.mediaItems || booking.media_items || [];

  const getTotal = (booking) =>
    Number(booking.totalAmount ?? booking.total_payment ?? 0);

  const getPaid = (booking) =>
    Number(booking.advanceAmount ?? booking.paid_amount ?? 0);

  const getDue = (booking) =>
    Number(
      booking.dueAmount ??
      booking.due_amount ??
      getTotal(booking) - getPaid(booking)
    );

  const getPrintType = (booking) =>
    booking.service || booking.printType || booking.print_type || "-";

  const filteredBookings = bookings.filter((booking) => {
    const name = getName(booking).toLowerCase();
    const mobile = String(booking.mobile || "");
    const query = search.toLowerCase();

    return name.includes(query) || mobile.includes(query);
  });

  const formatAmount = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("en-IN");
  };

  // FLEX AND DIGITAL PRINT DETAILS
  const getItemDetails = (booking) => {
    const items = getItems(booking);
    const printType = String(getPrintType(booking)).toUpperCase();

    // DIGITAL PRINT DETAILS
    if (printType.includes("DIGITAL")) {
      const size =
        booking.digitalSize ||
        booking.digital_size ||
        booking.digitalPrintSize ||
        booking.size ||
        "-";

      const gsm = booking.gsm || "-";

      const quantity =
        booking.digitalQuantity ??
        booking.digital_quantity ??
        booking.quantity ??
        "-";

      return `DIGITAL PRINT
Size: ${size}
GSM: ${gsm}
Quantity: ${quantity} Sheets`;
    }

    // FLEX PRINT DETAILS
    if (!items.length) {
      return booking.description || "-";
    }

    return items.map((item, index) => {
      const mediaName =
        item.mediaType ||
        item.media_type ||
        item.type ||
        item.name ||
        "Media";

      const size = item.size || "-";

      let quantity = item.quantity;

      if (quantity == null && item.description) {
        const match = item.description.match(/Quantity:\s*(\d+)/i);
        quantity = match ? match[1] : "-";
      }

      return `${index + 1}. ${String(mediaName).toUpperCase()} MEDIA | Size: ${size} | Qty: ${quantity ?? "-"}`;
    }).join("\n");
  };

  const handleDelete = async (booking) => {
    const id = getId(booking);

    if (!id) {
      alert("Booking ID nahi mila.");
      return;
    }

    if (!window.confirm("Kya aap ye booking delete karna chahte hain?")) {
      return;
    }

    try {
      await api.delete(`/api/bookings/${id}`);
      alert("Booking delete ho gayi.");
      fetchBookings();
    } catch (err) {
      console.error("DELETE ERROR:", err);
      alert("Booking delete nahi hui.");
    }
  };

  const handleStatusChange = async (booking, newStatus) => {
    const id = getId(booking);

    if (!id) {
      alert("Booking ID nahi mila.");
      return;
    }

    try {
      setUpdatingId(id);

      const response = await api.put(
        `/api/bookings/${id}/status`,
        null,
        {
          params: {
            status: newStatus,
          },
        }
      );

      console.log("Updated booking:", response.data);

      setBookings((previous) =>
        previous.map((item) =>
          getId(item) === id
            ? { ...item, status: response.data.status || newStatus }
            : item
        )
      );
    } catch (err) {
      console.error("STATUS UPDATE ERROR:", err);
      alert(
        err.response?.data?.message ||
        "Status update nahi hua."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const handleEdit = (booking) => {
    const id = getId(booking);

    if (!id) {
      alert("Booking ID nahi mila.");
      return;
    }

    navigate(`/new-booking?edit=${id}`);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>All Bookings</h1>
          <p style={styles.subtitle}>
            Manage your daily printing register
          </p>
        </div>

        <Link to="/new-booking" style={styles.addButton}>
          <Plus size={18} /> New Booking
        </Link>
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

        <button onClick={fetchBookings} style={styles.refreshButton}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {loading ? (
        <p style={styles.message}>Loading bookings...</p>
      ) : error ? (
        <div style={styles.error}>
          {error}
          <button onClick={fetchBookings} style={styles.retryButton}>
            Try Again
          </button>
        </div>
      ) : (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Mobile</th>
                <th style={styles.th}>Print Type</th>
                <th style={styles.th}>Media / Details</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Paid</th>
                <th style={styles.th}>Pending</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="10" style={styles.empty}>
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const id = getId(booking);

                  return (
                    <tr key={id || booking.bookingId}>
                      <td style={styles.td}>
                        {formatDate(
                          booking.bookingDate ||
                          booking.booking_date ||
                          booking.date
                        )}
                      </td>

                      <td style={styles.td}>
                        <strong>{getName(booking) || "-"}</strong>
                      </td>

                      <td style={styles.td}>
                        {booking.mobile || "-"}
                      </td>

                      <td style={styles.td}>
                        {getPrintType(booking)}
                      </td>

                      <td style={{ ...styles.td, ...styles.itemDetails }}>
                        {getItemDetails(booking)}
                      </td>

                      <td style={styles.td}>
                        {formatAmount(getTotal(booking))}
                      </td>

                      <td style={styles.td}>
                        {formatAmount(getPaid(booking))}
                      </td>

                      <td style={styles.td}>
                        {formatAmount(getDue(booking))}
                      </td>

                      <td style={styles.td}>
                        <select
                          value={booking.status || "PENDING"}
                          disabled={updatingId === id}
                          onChange={(e) =>
                            handleStatusChange(booking, e.target.value)
                          }
                          style={styles.statusSelect}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="COMPLETE">COMPLETE</option>
                        </select>
                      </td>

                      <td style={styles.td}>
                        <div style={styles.actions}>
                          <button
                            onClick={() => handleEdit(booking)}
                            style={styles.editButton}
                            title="Edit Booking"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(booking)}
                            style={styles.deleteButton}
                            title="Delete Booking"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <p style={styles.count}>
        Total bookings: {filteredBookings.length}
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
    margin: 0,
    fontSize: "28px",
  },
  subtitle: {
    color: "#777",
  },
  addButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#1746a2",
    color: "white",
    padding: "12px 18px",
    borderRadius: "8px",
    textDecoration: "none",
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
    background: "white",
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
    background: "white",
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "12px 16px",
    cursor: "pointer",
  },
  tableContainer: {
    overflowX: "auto",
    background: "white",
    borderRadius: "12px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.04)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "1250px",
    textAlign: "left",
  },
  th: {
    background: "#eaf0ff",
    color: "#1746a2",
    padding: "16px 12px",
    fontSize: "13px",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "15px 12px",
    borderBottom: "1px solid #eee",
    fontSize: "13px",
    color: "#444",
    verticalAlign: "top",
  },
  itemDetails: {
    whiteSpace: "pre-line",
    minWidth: "260px",
    lineHeight: 1.8,
  },
  statusSelect: {
    padding: "7px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "11px",
  },
  actions: {
    display: "flex",
    gap: "8px",
  },
  editButton: {
    background: "#eaf0ff",
    color: "#1746a2",
    border: "none",
    borderRadius: "6px",
    padding: "8px",
    cursor: "pointer",
  },
  deleteButton: {
    background: "#fee2e2",
    color: "#dc2626",
    border: "none",
    borderRadius: "6px",
    padding: "8px",
    cursor: "pointer",
  },
  empty: {
    textAlign: "center",
    padding: "35px",
    color: "#777",
  },
  message: {
    textAlign: "center",
    padding: "30px",
  },
  error: {
    color: "#dc2626",
    background: "white",
    padding: "20px",
    borderRadius: "10px",
  },
  retryButton: {
    marginLeft: "15px",
    padding: "8px 12px",
    cursor: "pointer",
  },
  count: {
    color: "#777",
    fontSize: "13px",
    marginTop: "15px",
  },
};

export default Bookings;
