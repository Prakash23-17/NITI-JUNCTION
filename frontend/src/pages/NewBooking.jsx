
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Plus, Trash2, Save, ArrowLeft, RefreshCw } from "lucide-react";
import api from "../services/api";

const today = new Date().toLocaleDateString("en-CA");

const initialForm = {
  customerName: "",
  mobile: "",
  clientRequired: "YES",
  printType: "FLEX",
  bookingDate: today,
  deliveryDate: "",
  mediaItems: [
    { mediaType: "Flex", size: "", quantity: "" },
  ],
  digitalSize: "",
  gsm: "",
  quantity: "",
  stickerGummingQty: "0",
  pvcGummingQty: "0",
  totalAmount: "",
  advanceAmount: "0",
  paymentDate: today,
  paymentMode: "CASH",
  utrNumber: "",
};

function getValue(obj, ...keys) {
  for (const key of keys) {
    if (obj?.[key] !== undefined && obj?.[key] !== null) {
      return obj[key];
    }
  }
  return "";
}

function dateOnly(value) {
  if (!value) return today;
  return String(value).slice(0, 10);
}

function descriptionValue(description, label, fallback) {
  const regex = new RegExp(label + ":\\s*([^|]+)", "i");
  const match = String(description || "").match(regex);
  return match ? match[1].trim() : fallback;
}

function NewBooking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editId = searchParams.get("edit");
  const isEditMode = Boolean(editId);

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [loadingBooking, setLoadingBooking] = useState(isEditMode);
  const [error, setError] = useState("");
  const [existingPayments, setExistingPayments] = useState([]);
  const [existingPaid, setExistingPaid] = useState(0);
  const [existingDue, setExistingDue] = useState(0);

  useEffect(() => {
    if (!editId) return;

    let active = true;

    const loadBooking = async () => {
      try {
        setLoadingBooking(true);
        setError("");

        const response = await api.get(`/api/bookings/${editId}`);
        const booking = response.data;

        const description = getValue(booking, "description");
        const rawItems = getValue(
          booking,
          "items",
          "mediaItems",
          "media_items"
        );

        const mediaItems =
          Array.isArray(rawItems) && rawItems.length > 0
            ? rawItems.map((item) => ({
                mediaType: getValue(
                  item,
                  "mediaType",
                  "media_type",
                  "type",
                  "name"
                ) || "Flex",
                size: getValue(item, "size"),
                quantity: String(getValue(item, "quantity") || ""),
              }))
            : [{ mediaType: "Flex", size: "", quantity: "" }];

        const payments = getValue(booking, "payments") || [];
        const paid = Number(
          getValue(booking, "advanceAmount", "advance_amount", "paid_amount") || 0
        );
        const due = Number(
          getValue(booking, "dueAmount", "due_amount") || 0
        );

        const firstPaymentDate =
          Array.isArray(payments) && payments.length > 0
            ? dateOnly(
                getValue(payments[0], "paymentDate", "payment_date")
              )
            : dateOnly(
                descriptionValue(description, "Payment Date", today)
              );

        if (!active) return;

        setExistingPayments(Array.isArray(payments) ? payments : []);
        setExistingPaid(paid);
        setExistingDue(due);

        setForm({
          customerName: getValue(
            booking,
            "customerName",
            "customer_name"
          ),
          mobile: getValue(booking, "mobile"),
          clientRequired: descriptionValue(
            description,
            "Client Required",
            "YES"
          ),
          printType: String(
            getValue(booking, "service", "printType", "print_type") || "FLEX"
          ).toUpperCase().includes("DIGITAL")
            ? "DIGITAL"
            : "FLEX",
          bookingDate: dateOnly(
            getValue(booking, "bookingDate", "booking_date", "date")
          ),
          deliveryDate: dateOnly(
            getValue(booking, "deliveryDate", "delivery_date")
          ),
          mediaItems,
          digitalSize: getValue(
            booking,
            "digitalSize",
            "digital_size"
          ),
          gsm: String(getValue(booking, "gsm") || ""),
          quantity: String(
            getValue(
              booking,
              "digitalQuantity",
              "digital_quantity",
              "quantity"
            ) || ""
          ),
          stickerGummingQty: String(
            getValue(booking, "stickerGummingQty", "sticker_gumming_qty") ||
              descriptionValue(description, "Sticker Gumming", "0")
          ),
          pvcGummingQty: String(
            getValue(booking, "pvcGummingQty", "pvc_gumming_qty") ||
              descriptionValue(description, "PVC Gumming", "0")
          ),
          totalAmount: String(
            getValue(booking, "totalAmount", "total_amount") || ""
          ),
          advanceAmount: String(paid),
          paymentDate: firstPaymentDate,
          paymentMode: "CASH",
          utrNumber: "",
        });
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Booking data load nahi hua. Please refresh karke try karein."
          );
        }
      } finally {
        if (active) setLoadingBooking(false);
      }
    };

    loadBooking();

    return () => {
      active = false;
    };
  }, [editId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleMediaChange = (index, field, value) => {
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
        { mediaType: "Flex", size: "", quantity: "" },
      ],
    }));
  };

  const removeMedia = (index) => {
    setForm((prev) => ({
      ...prev,
      mediaItems:
        prev.mediaItems.length > 1
          ? prev.mediaItems.filter((_, i) => i !== index)
          : prev.mediaItems,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (loadingBooking) {
      setError("Booking data load hone ka wait karein.");
      return;
    }

    if (!form.customerName.trim()) {
      setError("Customer name required hai.");
      return;
    }

    if (!form.mobile.trim()) {
      setError("Mobile number required hai.");
      return;
    }

    const total = Number(form.totalAmount);

    if (!Number.isFinite(total) || total <= 0) {
      setError("Valid total amount enter karein.");
      return;
    }

    const items =
      form.printType === "FLEX"
        ? form.mediaItems.map((item) => ({
            name: item.mediaType,
            type: item.mediaType,
            size: item.size.trim(),
            quantity: Number(item.quantity),
            url: "",
            description: "",
          }))
        : [];

    if (form.printType === "FLEX") {
      if (
        items.some(
          (item) =>
            !item.size ||
            !Number.isFinite(item.quantity) ||
            item.quantity <= 0
        )
      ) {
        setError("Flex ke sabhi size aur quantity sahi bharein.");
        return;
      }
    }

    if (form.printType === "DIGITAL") {
      if (!form.digitalSize.trim()) {
        setError("Digital print ka size enter karein.");
        return;
      }

      if (!form.gsm.trim()) {
        setError("Digital print ka GSM enter karein.");
        return;
      }

      if (!form.quantity || Number(form.quantity) <= 0) {
        setError("Digital print ki valid quantity enter karein.");
        return;
      }
    }

    const description =
      `Client Required: ${form.clientRequired} | ` +
      `Payment Date: ${form.paymentDate} | ` +
      `Sticker Gumming: ${form.stickerGummingQty || 0} | ` +
      `PVC Gumming: ${form.pvcGummingQty || 0}`;

    const commonPayload = {
      customerName: form.customerName.trim(),
      mobile: form.mobile.trim(),
      service: form.printType,
      description,
      totalAmount: total,
      bookingDate: form.bookingDate,
      deliveryDate: form.deliveryDate || null,
      items,
      digitalSize:
        form.printType === "DIGITAL" ? form.digitalSize.trim() : "",
      gsm: form.printType === "DIGITAL" ? form.gsm : "",
      digitalQuantity:
        form.printType === "DIGITAL" ? Number(form.quantity) : 0,
      stickerGummingQty: Number(form.stickerGummingQty || 0),
      pvcGummingQty: Number(form.pvcGummingQty || 0),
    };

    try {
      setLoading(true);

      if (isEditMode) {
        // Existing booking update: paid amount and payment history remain unchanged.
        if (total < existingPaid) {
          setError(
            "Total amount pehle se paid amount se kam nahi ho sakta."
          );
          setLoading(false);
          return;
        }

        await api.put(`/api/bookings/${editId}`, commonPayload);
        alert("Booking successfully update ho gayi!");
      } else {
        const advance = Number(form.advanceAmount || 0);

        if (
          !Number.isFinite(advance) ||
          advance < 0 ||
          advance > total
        ) {
          setError("Advance amount sahi enter karein.");
          setLoading(false);
          return;
        }

        if (!form.paymentDate) {
          setError("Payment date select karein.");
          setLoading(false);
          return;
        }

        if (advance > 0 && !form.paymentMode) {
          setError("Payment mode select karein.");
          setLoading(false);
          return;
        }

        if (
          advance > 0 &&
          form.paymentMode === "ONLINE" &&
          !form.utrNumber.trim()
        ) {
          setError("Online payment ke liye UTR number required hai.");
          setLoading(false);
          return;
        }

        const payments =
          advance > 0
            ? [
                {
                  amount: advance,
                  paymentMode: form.paymentMode,
                  utrNumber:
                    form.paymentMode === "ONLINE"
                      ? form.utrNumber.trim()
                      : null,
                  paymentDate: `${form.paymentDate}T00:00:00`,
                },
              ]
            : [];

        const payload = {
          ...commonPayload,
          advanceAmount: advance,
          payments,
        };

        await api.post("/api/bookings", payload);
        alert("Booking successfully save ho gayi!");
      }

      navigate("/bookings");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Booking save nahi hui. Backend response check karein."
      );
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, children }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={styles.label}>{label}</label>
      {children}
    </div>
  );

  if (loadingBooking) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <RefreshCw size={22} />
          <p>Booking details load ho rahi hain...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button
          type="button"
          style={styles.backButton}
          onClick={() => navigate("/bookings")}
        >
          <ArrowLeft size={18} /> Back
        </button>

        <h2 style={styles.heading}>
          {isEditMode ? "Edit Booking" : "New Booking"}
        </h2>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>Customer Details</h3>

          <div style={styles.grid}>
            <Field label="Customer Name *">
              <input
                style={styles.input}
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                placeholder="Customer name"
                required
              />
            </Field>

            <Field label="Mobile Number *">
              <input
                style={styles.input}
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                placeholder="Mobile number"
                required
              />
            </Field>

            <Field label="Client Required">
              <select
                style={styles.input}
                name="clientRequired"
                value={form.clientRequired}
                onChange={handleChange}
              >
                <option value="YES">YES</option>
                <option value="NO">NO</option>
              </select>
            </Field>

            <Field label="Print Type *">
              <select
                style={styles.input}
                name="printType"
                value={form.printType}
                onChange={handleChange}
              >
                <option value="FLEX">FLEX</option>
                <option value="DIGITAL">DIGITAL</option>
              </select>
            </Field>

            <Field label="Booking Date *">
              <input
                type="date"
                style={styles.input}
                name="bookingDate"
                value={form.bookingDate}
                onChange={handleChange}
                required
              />
            </Field>

            <Field label="Delivery Date">
              <input
                type="date"
                style={styles.input}
                name="deliveryDate"
                value={form.deliveryDate}
                onChange={handleChange}
              />
            </Field>
          </div>
        </div>

        {form.printType === "FLEX" && (
          <div style={styles.card}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>Flex Details</h3>
              <button
                type="button"
                style={styles.addButton}
                onClick={addMedia}
              >
                <Plus size={16} /> Add Size
              </button>
            </div>

            {form.mediaItems.map((item, index) => (
              <div style={styles.mediaRow} key={index}>
                <Field label="Media Type">
                  <input
                    style={styles.input}
                    value={item.mediaType}
                    onChange={(e) =>
                      handleMediaChange(
                        index,
                        "mediaType",
                        e.target.value
                      )
                    }
                    placeholder="Flex / Vinyl / Other"
                  />
                </Field>

                <Field label="Size">
                  <input
                    style={styles.input}
                    value={item.size}
                    onChange={(e) =>
                      handleMediaChange(index, "size", e.target.value)
                    }
                    placeholder="12x18"
                  />
                </Field>

                <Field label="Quantity">
                  <input
                    type="number"
                    min="1"
                    style={styles.input}
                    value={item.quantity}
                    onChange={(e) =>
                      handleMediaChange(
                        index,
                        "quantity",
                        e.target.value
                      )
                    }
                    placeholder="Quantity"
                  />
                </Field>

                <button
                  type="button"
                  style={styles.deleteButton}
                  onClick={() => removeMedia(index)}
                  title="Remove"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        {form.printType === "DIGITAL" && (
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>Digital Print Details</h3>

            <div style={styles.grid}>
              <Field label="Size *">
                <input
                  style={styles.input}
                  name="digitalSize"
                  value={form.digitalSize}
                  onChange={handleChange}
                  placeholder="12x18"
                  required
                />
              </Field>

              <Field label="GSM *">
                <input
                  style={styles.input}
                  name="gsm"
                  value={form.gsm}
                  onChange={handleChange}
                  placeholder="100 GSM"
                  required
                />
              </Field>

              <Field label="Quantity *">
                <input
                  type="number"
                  min="1"
                  style={styles.input}
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  placeholder="Quantity"
                  required
                />
              </Field>
            </div>
          </div>
        )}

        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>Additional Details</h3>

          <div style={styles.grid}>
            <Field label="Sticker Gumming Quantity">
              <input
                type="number"
                min="0"
                style={styles.input}
                name="stickerGummingQty"
                value={form.stickerGummingQty}
                onChange={handleChange}
              />
            </Field>

            <Field label="PVC Gumming Quantity">
              <input
                type="number"
                min="0"
                style={styles.input}
                name="pvcGummingQty"
                value={form.pvcGummingQty}
                onChange={handleChange}
              />
            </Field>
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>Payment Details</h3>

          <div style={styles.grid}>
            <Field label="Total Amount (₹) *">
              <input
                type="number"
                min="0"
                step="0.01"
                style={styles.input}
                name="totalAmount"
                value={form.totalAmount}
                onChange={handleChange}
                placeholder="Total amount"
                required
              />
            </Field>

            {isEditMode ? (
              <>
                <Field label="Already Paid (₹)">
                  <input
                    style={styles.input}
                    value={existingPaid}
                    readOnly
                  />
                </Field>

                <Field label="Pending Amount (₹)">
                  <input
                    style={styles.input}
                    value={Math.max(
                      0,
                      Number(form.totalAmount || 0) - existingPaid
                    )}
                    readOnly
                  />
                </Field>
              </>
            ) : (
              <>
                <Field label="Advance / Paid Amount (₹)">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    style={styles.input}
                    name="advanceAmount"
                    value={form.advanceAmount}
                    onChange={handleChange}
                    placeholder="0"
                  />
                </Field>

                <Field label="Payment Date">
                  <input
                    type="date"
                    style={styles.input}
                    name="paymentDate"
                    value={form.paymentDate}
                    onChange={handleChange}
                  />
                </Field>

                <Field label="Payment Mode">
                  <select
                    style={styles.input}
                    name="paymentMode"
                    value={form.paymentMode}
                    onChange={handleChange}
                  >
                    <option value="CASH">Cash</option>
                    <option value="ONLINE">Online</option>
                  </select>
                </Field>

                {form.paymentMode === "ONLINE" &&
                  Number(form.advanceAmount) > 0 && (
                    <Field label="UTR Number *">
                      <input
                        style={styles.input}
                        name="utrNumber"
                        value={form.utrNumber}
                        onChange={handleChange}
                        placeholder="Enter UTR number"
                      />
                    </Field>
                  )}
              </>
            )}
          </div>

          {isEditMode && existingPayments.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h4>Previous Payment History</h4>

              <div style={{ overflowX: "auto" }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Date</th>
                      <th style={styles.th}>Amount</th>
                      <th style={styles.th}>Mode</th>
                      <th style={styles.th}>UTR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {existingPayments.map((payment, index) => (
                      <tr key={index}>
                        <td style={styles.td}>
                          {dateOnly(
                            getValue(
                              payment,
                              "paymentDate",
                              "payment_date"
                            )
                          )}
                        </td>
                        <td style={styles.td}>
                          ₹{Number(payment.amount || 0).toFixed(2)}
                        </td>
                        <td style={styles.td}>
                          {getValue(payment, "paymentMode", "payment_mode")}
                        </td>
                        <td style={styles.td}>
                          {getValue(payment, "utrNumber", "utr_number") ||
                            "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div style={styles.card}>
          <h3 style={styles.sectionTitle}>Booking Summary</h3>

          <div style={styles.summary}>
            <div>
              <span>Total Amount</span>
              <strong>₹{Number(form.totalAmount || 0).toFixed(2)}</strong>
            </div>

            <div>
              <span>Paid Amount</span>
              <strong>
                ₹
                {(
                  isEditMode
                    ? existingPaid
                    : Number(form.advanceAmount || 0)
                ).toFixed(2)}
              </strong>
            </div>

            <div>
              <span>Pending Amount</span>
              <strong>
                ₹
                {Math.max(
                  0,
                  Number(form.totalAmount || 0) -
                    (isEditMode
                      ? existingPaid
                      : Number(form.advanceAmount || 0))
                ).toFixed(2)}
              </strong>
            </div>
          </div>
        </div>

        <button
          type="submit"
          style={styles.submitButton}
          disabled={loading || loadingBooking}
        >
          {loading ? (
            "Please Wait..."
          ) : (
            <>
              <Save size={18} />
              {isEditMode ? "Update Booking" : "Save Booking"}
            </>
          )}
        </button>
      </form>
    </div>
  );
}

const styles = {
  page: {
    padding: "24px",
    maxWidth: "1100px",
    margin: "0 auto",
    color: "#1e293b",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    marginBottom: "22px",
    flexWrap: "wrap",
  },
  heading: {
    fontSize: "26px",
    fontWeight: "700",
    margin: 0,
  },
  backButton: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "9px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#fff",
    cursor: "pointer",
  },
  card: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "22px",
    marginBottom: "20px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: "700",
    margin: "0 0 18px",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "18px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "7px",
    color: "#475569",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    background: "#fff",
  },
  mediaRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr 42px",
    gap: "10px",
    alignItems: "end",
    marginBottom: "10px",
  },
  addButton: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "9px 12px",
    border: "none",
    borderRadius: "8px",
    background: "#e0f2fe",
    color: "#0369a1",
    cursor: "pointer",
    fontWeight: "600",
  },
  deleteButton: {
    height: "40px",
    width: "40px",
    border: "none",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#dc2626",
    cursor: "pointer",
    marginBottom: "16px",
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "14px",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "18px",
  },
  submitButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: "9px",
    background: "#2563eb",
    color: "#fff",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    marginBottom: "30px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px",
  },
  th: {
    textAlign: "left",
    padding: "10px",
    background: "#f1f5f9",
    borderBottom: "1px solid #e2e8f0",
  },
  td: {
    padding: "10px",
    borderBottom: "1px solid #e2e8f0",
  },
};

export default NewBooking;
