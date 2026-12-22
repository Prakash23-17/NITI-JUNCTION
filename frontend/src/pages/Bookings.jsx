
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  IndianRupee,
  History,
  X,
} from "lucide-react";
import api from "../services/api";

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("CASH");
  const [utrNumber, setUtrNumber] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [savingPayment, setSavingPayment] = useState(false);
  const [historyId, setHistoryId] = useState("");

  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/bookings");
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

  const getPayments = (booking) =>
    booking.payments || [];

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

  const getItemDetails = (booking) => {
    const items = getItems(booking);
    const printType = String(getPrintType(booking)).toUpperCase();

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
          params: { status: newStatus },
        }
      );

      setBookings((previous) =>
        previous.map((item) =>
          getId(item) === id ? response.data : item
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

  const openPaymentModal = (booking) => {
    setSelectedBooking(booking);
    setPaymentAmount("");
    setPaymentMode("CASH");
    setUtrNumber("");
    setPaymentDate(new Date().toISOString().slice(0, 10));
  };

  const closePaymentModal = () => {
    if (savingPayment) return;

    setSelectedBooking(null);
    setPaymentAmount("");
    setPaymentMode("CASH");
    setUtrNumber("");
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();

    if (!selectedBooking) return;

    const id = getId(selectedBooking);
    const amount = Number(paymentAmount);

    if (!amount || amount <= 0) {
      alert("Valid payment amount enter karein.");
      return;
    }

    if (amount > getDue(selectedBooking)) {
      alert("Payment pending amount se zyada nahi ho sakti.");
      return;
    }

    if (paymentMode === "ONLINE" && !utrNumber.trim()) {
      alert("Online payment ke liye UTR number zaroori hai.");
      return;
    }

    try {
      setSavingPayment(true);

      const currentTime = new Date().toTimeString().slice(0, 8);

      const payload = {
        amount: amount,
        paymentMode: paymentMode,
        utrNumber: paymentMode === "ONLINE" ? utrNumber.trim() : null,
        paymentDate: `${paymentDate}T${currentTime}`,
      };

      await api.post(`/api/bookings/${id}/payments`, payload);

      alert("Payment successfully save ho gayi.");

      setSelectedBooking(null);
      setPaymentAmount("");
      setUtrNumber("");

      await fetchBookings();
    } catch (err) {
      console.error("PAYMENT ERROR:", err);

      alert(
        err.response?.data?.message ||
        err.response?.data ||
        "Payment save nahi hui. Please try again."
      );
    } finally {
      setSavingPayment(false);
    }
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
                  const payments = getPayments(booking);

                  return (
                    <>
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

                        <td style={styles.paidTd}>
                          {formatAmount(getPaid(booking))}
                        </td>

                        <td style={styles.dueTd}>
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
                            {getDue(booking) > 0 && (
                              <button
                                onClick={() => openPaymentModal(booking)}
                                style={styles.paymentButton}
                                title="Receive Payment"
                              >
                                <IndianRupee size={16} />
                              </button>
                            )}

                            <button
                              onClick={() =>
                                setHistoryId(historyId === id ? "" : id)
                              }
                              style={styles.historyButton}
                              title="Payment History"
                            >
                              <History size={16} />
                            </button>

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

                      {historyId === id && (
                        <tr key={`${id}-history`}>
                          <td colSpan="10" style={styles.historyCell}>
                            <h3 style={styles.historyHeading}>
                              Payment History - {getName(booking)}
                            </h3>

                            {payments.length === 0 ? (
                              <p style={styles.noHistory}>
                                Is booking ki payment history available nahi hai.
                                Purani payments ka record tabhi dikhega jab woh
                                history mein save hui hongi.
                              </p>
                            ) : (
                              <div style={styles.historyTableWrapper}>
                                <table style={styles.historyTable}>
                                  <thead>
                                    <tr>
                                      <th style={styles.historyTh}>Date</th>
                                      <th style={styles.historyTh}>Amount</th>
                                      <th style={styles.historyTh}>Mode</th>
                                      <th style={styles.historyTh}>UTR Number</th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {payments.map((payment, index) => (
                                      <tr key={index}>
                                        <td style={styles.historyTd}>
                                          {formatDate(payment.paymentDate)}
                                        </td>
                                        <td style={styles.historyTd}>
                                          {formatAmount(payment.amount)}
                                        </td>
                                        <td style={styles.historyTd}>
                                          {payment.paymentMode || "-"}
                                        </td>
                                        <td style={styles.historyTd}>
                                          {payment.utrNumber || "-"}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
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

      {selectedBooking && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Receive Payment</h2>
                <p style={styles.modalSubtitle}>
                  {getName(selectedBooking)}
                </p>
              </div>

              <button
                onClick={closePaymentModal}
                style={styles.closeButton}
                disabled={savingPayment}
              >
                <X size={21} />
              </button>
            </div>

            <div style={styles.paymentSummary}>
              <div>
                <span>Total Amount</span>
                <strong>{formatAmount(getTotal(selectedBooking))}</strong>
              </div>

              <div>
                <span>Already Paid</span>
                <strong>{formatAmount(getPaid(selectedBooking))}</strong>
              </div>

              <div>
                <span>Pending Amount</span>
                <strong style={{ color: "#dc2626" }}>
                  {formatAmount(getDue(selectedBooking))}
                </strong>
              </div>
            </div>

            <form onSubmit={handleAddPayment}>
              <label style={styles.label}>Payment Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                max={getDue(selectedBooking)}
                step="0.01"
                required
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Enter received amount"
                style={styles.modalInput}
              />

              <label style={styles.label}>Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => {
                  setPaymentMode(e.target.value);
                  setUtrNumber("");
                }}
                style={styles.modalInput}
              >
                <option value="CASH">CASH</option>
                <option value="ONLINE">ONLINE</option>
              </select>

              {paymentMode === "ONLINE" && (
                <>
                  <label style={styles.label}>UTR Number</label>
                  <input
                    type="text"
                    required
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="Enter UTR / Transaction ID"
                    style={styles.modalInput}
                  />
                </>
              )}

              <label style={styles.label}>Payment Date</label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                style={styles.modalInput}
              />

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={closePaymentModal}
                  style={styles.cancelButton}
                  disabled={savingPayment}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={styles.savePaymentButton}
                  disabled={savingPayment}
                >
                  {savingPayment ? "Saving..." : "Save Payment"}
                </button>
              </div>
            </form>
          </div>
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
    minWidth: "1350px",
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
  paidTd: {
    padding: "15px 12px",
    color: "#15803d",
    fontWeight: "bold",
    borderBottom: "1px solid #eee",
    fontSize: "13px",
  },
  dueTd: {
    padding: "15px 12px",
    color: "#dc2626",
    fontWeight: "bold",
    borderBottom: "1px solid #eee",
    fontSize: "13px",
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
    gap: "7px",
  },
  paymentButton: {
    background: "#dcfce7",
    color: "#15803d",
    border: "none",
    borderRadius: "6px",
    padding: "8px",
    cursor: "pointer",
  },
  historyButton: {
    background: "#f3e8ff",
    color: "#7e22ce",
    border: "none",
    borderRadius: "6px",
    padding: "8px",
    cursor: "pointer",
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
  historyCell: {
    padding: "20px",
    background: "#f8faff",
    borderBottom: "1px solid #ddd",
  },
  historyHeading: {
    color: "#1746a2",
    fontSize: "16px",
    marginTop: 0,
  },
  historyTableWrapper: {
    overflowX: "auto",
  },
  historyTable: {
    width: "100%",
    borderCollapse: "collapse",
    background: "white",
  },
  historyTh: {
    textAlign: "left",
    padding: "12px",
    background: "#eaf0ff",
    color: "#1746a2",
    fontSize: "13px",
  },
  historyTd: {
    padding: "12px",
    borderBottom: "1px solid #eee",
    fontSize: "13px",
  },
  noHistory: {
    color: "#777",
    fontSize: "13px",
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
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "15px",
    zIndex: 1000,
  },
  modal: {
    background: "white",
    width: "100%",
    maxWidth: "480px",
    maxHeight: "90vh",
    overflowY: "auto",
    borderRadius: "14px",
    padding: "25px",
    boxShadow: "0 10px 35px rgba(0,0,0,0.2)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },
  modalTitle: {
    margin: 0,
    color: "#173f8a",
    fontSize: "22px",
  },
  modalSubtitle: {
    color: "#777",
    marginBottom: 0,
  },
  closeButton: {
    border: "none",
    background: "#f1f5f9",
    borderRadius: "6px",
    padding: "7px",
    cursor: "pointer",
  },
  paymentSummary: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "8px",
    background: "#f4f7fc",
    padding: "13px",
    borderRadius: "9px",
    marginBottom: "20px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "bold",
    color: "#444",
    marginBottom: "7px",
    marginTop: "14px",
  },
  modalInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #ddd",
    borderRadius: "7px",
    outline: "none",
    fontSize: "14px",
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "25px",
  },
  cancelButton: {
    padding: "11px 17px",
    border: "1px solid #ddd",
    borderRadius: "7px",
    background: "white",
    cursor: "pointer",
  },
  savePaymentButton: {
    padding: "11px 17px",
    border: "none",
    borderRadius: "7px",
    background: "#1746a2",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default Bookings;
