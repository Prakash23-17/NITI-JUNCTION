
import { useEffect, useState } from "react";
import {
  RefreshCw,
  IndianRupee,
  ClipboardList,
  Wallet,
  TrendingUp,
  FileDown,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import api from "../services/api";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Reports() {
  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getLocalDate());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/bookings");

      setBookings(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("REPORT ERROR:", err);
      setError("Reports load nahi ho paayi. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Amount fields
  const getTotal = (booking) =>
    Number(booking.totalAmount ?? booking.total_payment ?? 0);

  const getPaid = (booking) =>
    Number(
      booking.advanceAmount ??
      booking.paid_amount ??
      booking.paidAmount ??
      0
    );

  const getDue = (booking) => {
    if (booking.dueAmount != null) {
      return Number(booking.dueAmount);
    }

    if (booking.due_amount != null) {
      return Number(booking.due_amount);
    }

    return Math.max(0, getTotal(booking) - getPaid(booking));
  };

  // Booking date
  const getBookingDate = (booking) => {
    const rawDate =
      booking.bookingDate ||
      booking.date ||
      booking.createdAt ||
      "";

    if (!rawDate) return "";

    return String(rawDate).substring(0, 10);
  };

  // Only selected date bookings
  const selectedDateBookings = bookings.filter(
    (booking) => getBookingDate(booking) === selectedDate
  );

  // Selected date calculations
  const totalAmount = selectedDateBookings.reduce(
    (sum, booking) => sum + getTotal(booking),
    0
  );

  const paidAmount = selectedDateBookings.reduce(
    (sum, booking) => sum + getPaid(booking),
    0
  );

  const pendingAmount = selectedDateBookings.reduce(
    (sum, booking) => sum + getDue(booking),
    0
  );

  // Overall chart data
  const chartData = Object.values(
    bookings.reduce((acc, booking) => {
      const date = getBookingDate(booking) || "Unknown";

      if (!acc[date]) {
        acc[date] = {
          date,
          bookings: 0,
          amount: 0,
          received: 0,
        };
      }

      acc[date].bookings += 1;
      acc[date].amount += getTotal(booking);
      acc[date].received += getPaid(booking);

      return acc;
    }, {})
  ).sort((a, b) => a.date.localeCompare(b.date));

  const money = (amount) =>
    "Rs. " + Number(amount || 0).toLocaleString("en-IN");

  // Generate selected date PDF
  const downloadPDF = () => {
    if (selectedDateBookings.length === 0) {
      alert("Is date ke liye koi booking available nahi hai.");
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setTextColor(23, 63, 138);
    doc.text("NITI JUNCTION", 105, 18, { align: "center" });

    doc.setFontSize(14);
    doc.setTextColor(50, 50, 50);
    doc.text("Daily Business Report", 105, 27, {
      align: "center",
    });

    doc.setFontSize(11);
    doc.text(`Report Date: ${selectedDate}`, 14, 40);

    doc.text(
      `Total Bookings: ${selectedDateBookings.length}`,
      14,
      50
    );

    doc.text(`Total Business: ${money(totalAmount)}`, 14, 58);
    doc.text(`Payment Received: ${money(paidAmount)}`, 14, 66);
    doc.text(`Remaining Due: ${money(pendingAmount)}`, 14, 74);

    const rows = selectedDateBookings.map((booking, index) => {
      const items = Array.isArray(booking.items)
        ? booking.items
        : Array.isArray(booking.mediaItems)
        ? booking.mediaItems
        : Array.isArray(booking.media_items)
        ? booking.media_items
        : [];

      const printType =
        booking.service ||
        booking.printType ||
        booking.print_type ||
        "PRINT";

      const details = items.length
        ? items.map((item) => {
            const name =
              item.name ||
              item.mediaType ||
              item.media_type ||
              item.type ||
              "Media";

            const size = item.size || "";
            const quantity = item.quantity ?? "";

            return `${name} ${size} Qty:${quantity}`;
          }).join("\n")
        : `${printType} ${booking.gsm ? "GSM: " + booking.gsm : ""} ${
            booking.digitalQuantity
              ? "Qty: " + booking.digitalQuantity
              : ""
          }`;

      const customerName =
        booking.customerName ||
        booking.customer_name ||
        "-";

      return [
        index + 1,
        customerName,
        booking.mobile || "-",
        printType,
        details || "-",
        money(getTotal(booking)),
        money(getPaid(booking)),
        money(getDue(booking)),
        booking.status || "PENDING",
      ];
    });

    autoTable(doc, {
      startY: 84,
      head: [[
        "S.No",
        "Customer",
        "Mobile",
        "Type",
        "Details",
        "Total",
        "Paid",
        "Due",
        "Status",
      ]],
      body: rows,
      theme: "grid",
      styles: {
        fontSize: 7,
        cellPadding: 2,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [23, 63, 138],
      },
      columnStyles: {
        0: { cellWidth: 9 },
        1: { cellWidth: 22 },
        2: { cellWidth: 20 },
        3: { cellWidth: 17 },
        4: { cellWidth: 38 },
      },
      margin: { left: 10, right: 10 },
    });

    const filename = `NITI-JUNCTION-Report-${selectedDate}.pdf`;
    doc.save(filename);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Business Reports</h1>
          <p style={styles.subtitle}>
            Date-wise printing business report
          </p>
        </div>

        <button
          onClick={fetchReports}
          style={styles.refreshButton}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div style={styles.dateCard}>
        <div>
          <label style={styles.dateLabel}>
            Select Report Date
          </label>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={styles.dateInput}
          />
        </div>

        <button
          onClick={downloadPDF}
          style={styles.pdfButton}
          disabled={loading || selectedDateBookings.length === 0}
        >
          <FileDown size={18} />
          Download PDF
        </button>
      </div>

      {loading ? (
        <p>Loading reports...</p>
      ) : error ? (
        <p style={styles.error}>{error}</p>
      ) : (
        <>
          <p style={styles.selectedInfo}>
            Report for: {selectedDate}
            {" | "}
            {selectedDateBookings.length} bookings found
          </p>

          <div style={styles.grid}>
            <div style={styles.card}>
              <ClipboardList color="#1746a2" size={25} />
              <p>Total Bookings</p>
              <h2>{selectedDateBookings.length}</h2>
            </div>

            <div style={styles.card}>
              <TrendingUp color="#1746a2" size={25} />
              <p>Total Revenue / Business</p>
              <h2>{money(totalAmount)}</h2>
            </div>

            <div style={styles.card}>
              <IndianRupee color="#16834a" size={25} />
              <p>Payment Received</p>
              <h2>{money(paidAmount)}</h2>
            </div>

            <div style={styles.card}>
              <Wallet color="#d97706" size={25} />
              <p>Remaining Due</p>
              <h2>{money(pendingAmount)}</h2>
            </div>
          </div>

          <div style={styles.chartCard}>
            <h2 style={styles.chartTitle}>
              Daily Business Report
            </h2>

            {chartData.length === 0 ? (
              <p style={styles.empty}>
                No booking data available yet.
              </p>
            ) : (
              <div style={{ width: "100%", height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => money(value)}
                    />
                    <Bar
                      dataKey="amount"
                      fill="#1746a2"
                      name="Total Business"
                    />
                    <Bar
                      dataKey="received"
                      fill="#16834a"
                      name="Payment Received"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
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
  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 16px",
    background: "#fff",
    border: "1px solid #ddd",
    borderRadius: "8px",
    cursor: "pointer",
  },
  dateCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "end",
    flexWrap: "wrap",
    gap: "15px",
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "20px",
  },
  dateLabel: {
    display: "block",
    marginBottom: "8px",
    color: "#173f8a",
    fontWeight: "bold",
  },
  dateInput: {
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "15px",
  },
  pdfButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "13px 20px",
    background: "#1746a2",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  selectedInfo: {
    color: "#555",
    marginBottom: "18px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },
  card: {
    background: "#fff",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.04)",
  },
  chartCard: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
  },
  chartTitle: {
    color: "#173f8a",
    marginBottom: "25px",
  },
  empty: {
    color: "#777",
    textAlign: "center",
    padding: "40px",
  },
  error: {
    color: "#dc2626",
  },
};

export default Reports;
