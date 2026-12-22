
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Save, ArrowLeft } from "lucide-react";
import api from "../services/api";

function NewBooking() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    clientRequired: "YES",
    printType: "FLEX",
    bookingDate: new Date().toLocaleDateString("en-CA"),
    deliveryDate: "",
    mediaItems: [{ mediaType: "GENERAL", size: "", quantity: "" }],
    digitalSize: "",
    gsm: "",
    quantity: "",
    stickerGummingQty: "0",
    pvcGummingQty: "0",
    totalAmount: "",
    advanceAmount: "0",
    paymentDate: new Date().toLocaleDateString("en-CA"),
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateMedia = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      mediaItems: prev.mediaItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addMedia = () => {
    setForm((prev) => ({
      ...prev,
      mediaItems: [
        ...prev.mediaItems,
        { mediaType: "GENERAL", size: "", quantity: "" },
      ],
    }));
  };

  const removeMedia = (index) => {
    setForm((prev) => ({
      ...prev,
      mediaItems: prev.mediaItems.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.customerName.trim()) {
      setError("Please enter customer name.");
      return;
    }

    if (!form.mobile.trim()) {
      setError("Please enter mobile number.");
      return;
    }

    const total = Number(form.totalAmount);
    const advance = Number(form.advanceAmount);

    if (
      !Number.isFinite(total) ||
      !Number.isFinite(advance) ||
      total < 0 ||
      advance < 0 ||
      advance > total
    ) {
      setError("Please enter valid payment amounts.");
      return;
    }

    if (
      form.printType === "FLEX" &&
      form.mediaItems.some(
        (item) => !item.size.trim() || Number(item.quantity) <= 0
      )
    ) {
      setError("Please enter size and quantity for every flex item.");
      return;
    }

    if (form.printType === "DIGITAL") {
      if (!form.digitalSize.trim()) {
        setError("Please enter digital printing size.");
        return;
      }

      if (!form.gsm.trim()) {
        setError("Please enter GSM.");
        return;
      }

      if (Number(form.quantity) <= 0) {
        setError("Please enter digital printing quantity.");
        return;
      }
    }

    try {
      setLoading(true);

      const items =
        form.printType === "FLEX"
          ? form.mediaItems.map((item) => ({
              name: item.mediaType,
              type: "FLEX",
              size: item.size.trim(),
              quantity: Number(item.quantity),
              url: "",
              description: "",
            }))
          : [];

      const description = [
        `Client Required: ${form.clientRequired}`,
        `Payment Date: ${form.paymentDate}`,
        `Sticker Gumming: ${Number(form.stickerGummingQty || 0)}`,
        `PVC Gumming: ${Number(form.pvcGummingQty || 0)}`,
      ].join(" | ");

      const payload = {
        customerName: form.customerName.trim(),
        mobile: form.mobile.trim(),
        service: form.printType,
        description,
        totalAmount: total,
        advanceAmount: advance,
        bookingDate: `${form.bookingDate}T00:00:00`,
        deliveryDate: form.deliveryDate
          ? `${form.deliveryDate}T00:00:00`
          : null,
        items,

        digitalSize:
          form.printType === "DIGITAL"
            ? form.digitalSize.trim()
            : null,

        gsm: form.printType === "DIGITAL" ? form.gsm.trim() : null,

        digitalQuantity:
          form.printType === "DIGITAL"
            ? Number(form.quantity)
            : null,

        stickerGummingQty: Number(form.stickerGummingQty || 0),
        pvcGummingQty: Number(form.pvcGummingQty || 0),
        status: advance >= total ? "COMPLETE" : "PENDING",
      };

      await api.post("/api/bookings", payload);

      alert("Booking saved successfully!");
      navigate("/bookings");
    } catch (err) {
      console.error("BOOKING SAVE ERROR:", err);

      setError(
        err.response?.data?.message ||
          (typeof err.response?.data === "string"
            ? err.response.data
            : err.message) ||
          "Booking save nahi hui. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>New Booking</h1>
          <p style={styles.subtitle}>Add a new printing order</p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/bookings")}
          style={styles.backButton}
        >
          <ArrowLeft size={17} /> Back
        </button>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <h3 style={styles.sectionTitle}>Customer Details</h3>

        <div style={styles.grid}>
          <Field label="Customer Name">
            <input
              value={form.customerName}
              onChange={(e) => updateField("customerName", e.target.value)}
              placeholder="Enter customer name"
              style={styles.input}
              required
            />
          </Field>

          <Field label="Mobile Number">
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => updateField("mobile", e.target.value)}
              placeholder="Enter mobile number"
              style={styles.input}
              required
            />
          </Field>

          <Field label="Client Required">
            <select
              value={form.clientRequired}
              onChange={(e) => updateField("clientRequired", e.target.value)}
              style={styles.input}
            >
              <option value="YES">Yes</option>
              <option value="NO">No</option>
            </select>
          </Field>

          <Field label="Printing Type">
            <select
              value={form.printType}
              onChange={(e) => updateField("printType", e.target.value)}
              style={styles.input}
            >
              <option value="FLEX">Flex Printing</option>
              <option value="DIGITAL">Digital Printing</option>
            </select>
          </Field>

          <Field label="Booking Date">
            <input
              type="date"
              value={form.bookingDate}
              onChange={(e) => updateField("bookingDate", e.target.value)}
              style={styles.input}
              required
            />
          </Field>

          <Field label="Delivery Date">
            <input
              type="date"
              value={form.deliveryDate}
              onChange={(e) => updateField("deliveryDate", e.target.value)}
              style={styles.input}
            />
          </Field>
        </div>

        {form.printType === "FLEX" && (
          <>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>Flex Media Details</h3>
              <button type="button" onClick={addMedia} style={styles.addButton}>
                <Plus size={16} /> Add Media
              </button>
            </div>

            {form.mediaItems.map((item, index) => (
              <div key={index} style={styles.mediaRow}>
                <Field label="Media Name">
                  <select
                    value={item.mediaType}
                    onChange={(e) =>
                      updateMedia(index, "mediaType", e.target.value)
                    }
                    style={styles.input}
                  >
                    <option value="GENERAL">General</option>
                    <option value="BLACKOUT">Blackout</option>
                    <option value="SEMI_STAR">Semi Star</option>
                    <option value="STAR">Star</option>
                    <option value="BACKLIT">Backlit</option>
                    <option value="VINYL">Vinyl</option>
                    <option value="ONE_WAY_VISION">One Way Vision</option>
                  </select>
                </Field>

                <Field label="Size">
                  <input
                    value={item.size}
                    onChange={(e) =>
                      updateMedia(index, "size", e.target.value)
                    }
                    placeholder="e.g. 10 x 5"
                    style={styles.input}
                    required
                  />
                </Field>

                <Field label="Quantity">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateMedia(index, "quantity", e.target.value)
                    }
                    placeholder="Quantity"
                    style={styles.input}
                    required
                  />
                </Field>

                {form.mediaItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMedia(index)}
                    style={styles.deleteButton}
                    title="Remove media"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </>
        )}

        {form.printType === "DIGITAL" && (
          <>
            <h3 style={styles.sectionTitle}>Digital Printing Details</h3>

            <div style={styles.grid}>
              <Field label="Size">
                <input
                  value={form.digitalSize}
                  onChange={(e) => updateField("digitalSize", e.target.value)}
                  placeholder="e.g. 12*18"
                  style={styles.input}
                  required
                />
              </Field>

              <Field label="GSM">
                <input
                  value={form.gsm}
                  onChange={(e) => updateField("gsm", e.target.value)}
                  placeholder="e.g. 100 GSM Sheet"
                  style={styles.input}
                  required
                />
              </Field>

              <Field label="Quantity">
                <input
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) => updateField("quantity", e.target.value)}
                  placeholder="Enter quantity"
                  style={styles.input}
                  required
                />
              </Field>
            </div>
          </>
        )}

        <h3 style={styles.sectionTitle}>Gumming Details</h3>

        <div style={styles.grid}>
          <Field label="Sticker Gumming Quantity">
            <input
              type="number"
              min="0"
              value={form.stickerGummingQty}
              onChange={(e) =>
                updateField("stickerGummingQty", e.target.value)
              }
              style={styles.input}
            />
          </Field>

          <Field label="PVC Gumming Quantity">
            <input
              type="number"
              min="0"
              value={form.pvcGummingQty}
              onChange={(e) => updateField("pvcGummingQty", e.target.value)}
              style={styles.input}
            />
          </Field>
        </div>

        <h3 style={styles.sectionTitle}>Payment Details</h3>

        <div style={styles.grid}>
          <Field label="Total Payment (₹)">
            <input
              type="number"
              min="0"
              value={form.totalAmount}
              onChange={(e) => updateField("totalAmount", e.target.value)}
              placeholder="Enter total amount"
              style={styles.input}
              required
            />
          </Field>

          <Field label="Paid Amount (₹)">
            <input
              type="number"
              min="0"
              value={form.advanceAmount}
              onChange={(e) => updateField("advanceAmount", e.target.value)}
              placeholder="Enter paid amount"
              style={styles.input}
              required
            />
          </Field>

          <Field label="Payment Date">
            <input
              type="date"
              value={form.paymentDate}
              onChange={(e) => updateField("paymentDate", e.target.value)}
              style={styles.input}
            />
          </Field>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.submitButton,
            opacity: loading ? 0.7 : 1,
          }}
        >
          <Save size={18} />
          {loading ? "Saving..." : "Save Booking"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      {children}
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
    marginBottom: "25px",
    gap: "15px",
  },
  heading: { color: "#173f8a", fontSize: "28px", margin: 0 },
  subtitle: { color: "#777" },
  backButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "11px 16px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    background: "#fff",
    cursor: "pointer",
  },
  form: {
    background: "#fff",
    padding: "28px",
    borderRadius: "13px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.04)",
  },
  sectionTitle: {
    color: "#1746a2",
    fontSize: "17px",
    marginTop: "20px",
    marginBottom: "18px",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginBottom: "20px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    flex: 1,
    minWidth: 0,
  },
  label: { color: "#444", fontSize: "13px", fontWeight: "bold" },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #d5dbea",
    borderRadius: "7px",
    outlineColor: "#1746a2",
    background: "#fff",
  },
  mediaRow: {
    display: "flex",
    alignItems: "end",
    gap: "12px",
    flexWrap: "wrap",
    padding: "15px",
    marginBottom: "12px",
    background: "#f7f9ff",
    borderRadius: "9px",
  },
  addButton: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "9px 13px",
    background: "#eaf0ff",
    color: "#1746a2",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
  deleteButton: {
    padding: "11px",
    color: "#dc2626",
    background: "#fff0f0",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
  error: {
    color: "#dc2626",
    background: "#fff0f0",
    padding: "12px",
    borderRadius: "7px",
  },
  submitButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    width: "100%",
    padding: "15px",
    marginTop: "25px",
    background: "#1746a2",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};

export default NewBooking;
