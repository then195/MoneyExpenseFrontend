// src/pages/Expenses.jsx
import { useState, useEffect, useRef } from "react";
import { expenseAPI, categoryAPI, imageAPI } from "../services/api";

const EMPTY_FORM = {
  categoryId: "",
  amount: "",
  description: "",
  expenseDate: new Date().toISOString().slice(0, 10), // default today
  location: "",
  currency: "KHR",
};

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);

  // filters & sort
  const [search, setSearch] = useState("");
  const [filterCurrency, setFilterCurrency] = useState("ALL");
  const [sortField, setSortField] = useState("expenseDate");
  const [sortDir, setSortDir] = useState("desc");

  // images
  const [showImages, setShowImages] = useState(null);
  const [images, setImages] = useState([]);
  const [imgLoading, setImgLoading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    fetchAll();
  }, []);

  // auto-dismiss message after 3s
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 3000);
    return () => clearTimeout(t);
  }, [msg]);

  // ── FETCH ──────────────────────────────────────────────────
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [expRes, catRes] = await Promise.all([
        expenseAPI.getByUser(),
        categoryAPI.getByUser(),
      ]);
      setExpenses(Array.isArray(expRes) ? expRes : []);
      setCategories(
        Array.isArray(catRes?.data)
          ? catRes.data.map((c) => ({ ...c, id: String(c.id) }))
          : [],
      );
    } catch (e) {
      setMsg("❌ Failed to load: " + (e?.message || ""));
    } finally {
      setLoading(false);
    }
  };

  // ── SAVE ───────────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.categoryId || !form.amount || !form.expenseDate) {
      setMsg("❌ Fill category, amount, and date!");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, amount: parseFloat(form.amount) };
      const res = editId
        ? await expenseAPI.update(editId, payload)
        : await expenseAPI.create(payload);

      if (res?.id) {
        setMsg(editId ? "✅ Updated!" : "✅ Expense created!");
        closeForm();
        fetchAll();
      } else {
        setMsg("❌ " + (res?.message || "Failed!"));
      }
    } catch (e) {
      setMsg("❌ " + (e?.message || "Server error!"));
    } finally {
      setSaving(false);
    }
  };

  // ── DELETE ─────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    try {
      await expenseAPI.delete(id);
      setMsg("✅ Deleted!");
      fetchAll();
    } catch (e) {
      setMsg("❌ " + (e?.message || "Error!"));
    }
  };

  // ── EDIT ───────────────────────────────────────────────────
  const handleEdit = (e) => {
    setForm({
      categoryId: e.categoryId ? String(e.categoryId) : "",
      amount: e.amount || "",
      description: e.description || "",
      expenseDate: e.expenseDate || "",
      location: e.location || "",
      currency: e.currency || "KHR",
    });
    setEditId(e.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  // ── IMAGES ─────────────────────────────────────────────────
  const openImages = async (expenseId) => {
    setShowImages(expenseId);
    setImgLoading(true);
    try {
      const res = await imageAPI.getByExpense(expenseId);
      setImages(Array.isArray(res) ? res : []);
    } catch {
      setImages([]);
    } finally {
      setImgLoading(false);
    }
  };

  const handleUpload = async (expenseId) => {
    const file = fileRef.current?.files[0];
    if (!file) {
      setMsg("❌ Choose a file!");
      return;
    }
    try {
      const res = await imageAPI.upload(expenseId, file);
      if (res?.id) {
        setMsg("✅ Uploaded!");
        fileRef.current.value = "";
        openImages(expenseId);
      } else {
        setMsg("❌ " + (res?.message || "Upload failed!"));
      }
    } catch (e) {
      setMsg("❌ " + (e?.message || "Upload error!"));
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      await imageAPI.delete(showImages, imageId);
      setMsg("✅ Image deleted!");
      openImages(showImages);
    } catch (e) {
      setMsg("❌ " + (e?.message || "Error!"));
    }
  };

  // ── FILTER + SORT ──────────────────────────────────────────
  const toggleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const filtered = expenses
    .filter((e) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        (e.description || "").toLowerCase().includes(q) ||
        (e.categoryName || "").toLowerCase().includes(q) ||
        (e.location || "").toLowerCase().includes(q);
      const matchCurrency =
        filterCurrency === "ALL" || e.currency === filterCurrency;
      return matchSearch && matchCurrency;
    })
    .sort((a, b) => {
      let va = a[sortField] ?? "";
      let vb = b[sortField] ?? "";
      if (sortField === "amount") {
        va = +va;
        vb = +vb;
      }
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });

  // ── SUMMARY TOTALS ─────────────────────────────────────────
  const totalUSD = expenses
    .filter((e) => e.currency === "USD" || !e.currency)
    .reduce((s, e) => s + (e.amount || 0), 0);
  const totalKHR = expenses
    .filter((e) => e.currency === "KHR")
    .reduce((s, e) => s + (e.amount || 0), 0);

  // ── SORT ARROW ─────────────────────────────────────────────
  const arrow = (field) =>
    sortField === field ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕";

  // ── CATEGORY COLOR ─────────────────────────────────────────
  const catColor = (name) => {
    const map = {
      Food: "#f59e0b",
      Transport: "#3b82f6",
      Shopping: "#8b5cf6",
      Health: "#10b981",
      Entertainment: "#ec4899",
    };
    return map[name] || "#6b7280";
  };

  return (
    <div style={styles.page}>
      {/* ── Header ─────────────────────────────────────────── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>💸 Expenses</h1>
          <p style={styles.subtitle}>{expenses.length} records total</p>
        </div>
        <button
          style={styles.primaryBtn}
          onClick={() => {
            setShowForm((v) => !v);
            setEditId(null);
            setForm(EMPTY_FORM);
          }}
        >
          {showForm ? "✕ Close" : "+ Add Expense"}
        </button>
      </div>

      {/* ── Toast message ──────────────────────────────────── */}
      {msg && (
        <div
          style={{
            ...styles.toast,
            background: msg.startsWith("✅") ? "#d1fae5" : "#fee2e2",
            color: msg.startsWith("✅") ? "#065f46" : "#991b1b",
          }}
        >
          {msg}
        </div>
      )}

      {/* ── Summary cards ──────────────────────────────────── */}
      <div style={styles.summaryRow}>
        {[
          {
            label: "Total USD",
            value: `$${totalUSD.toFixed(2)}`,
            color: "#4f46e5",
          },
          {
            label: "Total KHR",
            value: `${totalKHR.toLocaleString()} ៛`,
            color: "#10b981",
          },
          {
            label: "This month",
            value:
              expenses.filter(
                (e) =>
                  e.expenseDate?.slice(0, 7) ===
                  new Date().toISOString().slice(0, 7),
              ).length + " entries",
            color: "#f59e0b",
          },
          {
            label: "Categories",
            value: categories.length + " types",
            color: "#ef4444",
          },
        ].map((s) => (
          <div key={s.label} style={styles.summaryCard}>
            <p style={styles.summaryLabel}>{s.label}</p>
            <p style={{ ...styles.summaryValue, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Form ───────────────────────────────────────────── */}
      {showForm && (
        <div style={styles.formBox}>
          <h3 style={styles.formTitle}>
            {editId ? "✏️ Edit Expense" : "➕ New Expense"}
          </h3>
          <div style={styles.grid2}>
            <div>
              <label style={styles.lbl}>Category *</label>
              <select
                style={styles.inp}
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
              >
                <option value="">-- Select --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={styles.lbl}>Amount *</label>
              <input
                style={styles.inp}
                type="number"
                placeholder="0"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>

            <div>
              <label style={styles.lbl}>Date *</label>
              <input
                style={styles.inp}
                type="date"
                value={form.expenseDate}
                onChange={(e) =>
                  setForm({ ...form, expenseDate: e.target.value })
                }
              />
            </div>

            <div>
              <label style={styles.lbl}>Currency</label>
              <select
                style={styles.inp}
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
              >
                <option value="KHR">🇰🇭 KHR</option>
                <option value="USD">🇺🇸 USD</option>
              </select>
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <label style={styles.lbl}>Description</label>
              <input
                style={styles.inp}
                placeholder="e.g. Lunch at restaurant"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <label style={styles.lbl}>Location</label>
              <input
                style={styles.inp}
                placeholder="e.g. Phnom Penh"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button
              style={{ ...styles.primaryBtn, opacity: saving ? 0.7 : 1 }}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving…" : "💾 Save"}
            </button>
            <button style={styles.ghostBtn} onClick={closeForm}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Filters ────────────────────────────────────────── */}
      <div style={styles.filtersRow}>
        <input
          style={{ ...styles.inp, width: 260, margin: 0 }}
          placeholder="🔍 Search description, category, location…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div style={styles.currencyTabs}>
          {["ALL", "USD", "KHR"].map((c) => (
            <button
              key={c}
              style={{
                ...styles.tabBtn,
                background: filterCurrency === c ? "#4f46e5" : "transparent",
                color: filterCurrency === c ? "#fff" : "#555",
              }}
              onClick={() => setFilterCurrency(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "#888" }}>
          {filtered.length} of {expenses.length}
        </p>
      </div>

      {/* ── Table ──────────────────────────────────────────── */}
      {loading ? (
        <p style={{ color: "#aaa", padding: 32, textAlign: "center" }}>
          Loading…
        </p>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={{ background: "#f8f9fb" }}>
                {[
                  { label: "#", field: null },
                  { label: "Description", field: "description" },
                  { label: "Category", field: "categoryName" },
                  { label: "Amount", field: "amount" },
                  { label: "Currency", field: "currency" },
                  { label: "Date", field: "expenseDate" },
                  { label: "Location", field: "location" },
                  { label: "Actions", field: null },
                ].map(({ label, field }) => (
                  <th
                    key={label}
                    style={{
                      ...styles.th,
                      cursor: field ? "pointer" : "default",
                    }}
                    onClick={() => field && toggleSort(field)}
                  >
                    {label}
                    {field && arrow(field)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={styles.emptyCell}>
                    <div style={{ textAlign: "center", padding: "40px 0" }}>
                      <p style={{ fontSize: 32, margin: "0 0 8px" }}>🧾</p>
                      <p style={{ color: "#aaa", margin: 0 }}>
                        {search || filterCurrency !== "ALL"
                          ? "No results match your filter"
                          : "No expenses yet — add one!"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((e, i) => (
                  <tr key={e.id} style={styles.row}>
                    <td style={{ ...styles.td, color: "#aaa" }}>{i + 1}</td>
                    <td style={styles.td}>{e.description || "—"}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          background: catColor(e.categoryName) + "22",
                          color: catColor(e.categoryName),
                          padding: "3px 10px",
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {e.categoryName || "—"}
                      </span>
                    </td>
                    <td
                      style={{
                        ...styles.td,
                        fontWeight: 700,
                        color: "#dc2626",
                      }}
                    >
                      {(e.amount || 0).toLocaleString()}
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          background:
                            e.currency === "USD" ? "#ede9fe" : "#fef3c7",
                          color: e.currency === "USD" ? "#4338ca" : "#92400e",
                          padding: "2px 8px",
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {e.currency || "USD"}
                      </span>
                    </td>
                    <td style={{ ...styles.td, color: "#555" }}>
                      {e.expenseDate}
                    </td>
                    <td style={{ ...styles.td, color: "#888" }}>
                      {e.location || "—"}
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <ActionBtn
                          color="#3b82f6"
                          onClick={() => handleEdit(e)}
                          title="Edit"
                        >
                          ✏️
                        </ActionBtn>
                        <ActionBtn
                          color="#ef4444"
                          onClick={() => handleDelete(e.id)}
                          title="Delete"
                        >
                          🗑️
                        </ActionBtn>
                        <ActionBtn
                          color="#10b981"
                          onClick={() => openImages(e.id)}
                          title="Images"
                        >
                          📸
                        </ActionBtn>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Image Modal ─────────────────────────────────────── */}
      {showImages && (
        <div style={styles.overlay} onClick={() => setShowImages(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 16,
              }}
            >
              <h3 style={{ margin: 0 }}>📸 Expense Images</h3>
              <button
                onClick={() => setShowImages(null)}
                style={styles.closeBtn}
              >
                ✕
              </button>
            </div>

            <div style={styles.uploadRow}>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ flex: 1, fontSize: 13 }}
              />
              <button
                style={styles.primaryBtn}
                onClick={() => handleUpload(showImages)}
              >
                ⬆ Upload
              </button>
            </div>

            {imgLoading ? (
              <p style={{ textAlign: "center", color: "#aaa" }}>
                Loading images…
              </p>
            ) : images.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 0" }}>
                <p style={{ fontSize: 40, margin: "0 0 8px" }}>📷</p>
                <p style={{ color: "#aaa" }}>No images yet</p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,1fr)",
                  gap: 12,
                }}
              >
                {images.map((img) => (
                  <div key={img.id} style={styles.imgCard}>
                    <img
                      src={`http://localhost:8080${img.imageUrl}`}
                      alt="expense"
                      style={{ width: "100%", height: 150, objectFit: "cover" }}
                    />
                    <div
                      style={{
                        padding: "8px 12px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span style={{ fontSize: 12, color: "#888" }}>
                        {Math.round((img.fileSize || 0) / 1024)} KB
                      </span>
                      <button
                        style={styles.deleteTinyBtn}
                        onClick={() => handleDeleteImage(img.id)}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Small reusable action button
const ActionBtn = ({ color, onClick, title, children }) => (
  <button
    title={title}
    onClick={onClick}
    style={{
      padding: "5px 10px",
      background: color + "18",
      color,
      border: `1px solid ${color}33`,
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 13,
      transition: "all 0.15s",
    }}
  >
    {children}
  </button>
);

// ── Styles ──────────────────────────────────────────────────
const styles = {
  page: {
    padding: 24,
    maxWidth: 1000,
    margin: "0 auto",
    fontFamily: "sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  title: { margin: "0 0 4px", fontSize: 26, fontWeight: 700 },
  subtitle: { margin: 0, color: "#888", fontSize: 14 },

  toast: {
    padding: "12px 16px",
    borderRadius: 10,
    marginBottom: 16,
    fontWeight: 500,
    fontSize: 14,
    transition: "all 0.3s",
  },

  summaryRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    background: "#fff",
    border: "1px solid #e8ecf0",
    borderRadius: 12,
    padding: "14px 18px",
  },
  summaryLabel: {
    margin: "0 0 4px",
    fontSize: 12,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryValue: { margin: 0, fontSize: 20, fontWeight: 700 },

  formBox: {
    background: "#fff",
    border: "1px solid #e8ecf0",
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
  },
  formTitle: { margin: "0 0 18px", fontSize: 16 },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },
  lbl: {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    color: "#555",
    marginBottom: 6,
  },
  inp: {
    width: "100%",
    padding: "9px 12px",
    border: "1px solid #ddd",
    borderRadius: 8,
    fontSize: 14,
    boxSizing: "border-box",
    background: "#fafafa",
  },

  filtersRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  currencyTabs: {
    display: "flex",
    border: "1px solid #ddd",
    borderRadius: 8,
    overflow: "hidden",
  },
  tabBtn: {
    padding: "8px 14px",
    border: "none",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
    transition: "all 0.15s",
  },

  tableWrap: {
    background: "#fff",
    border: "1px solid #e8ecf0",
    borderRadius: 12,
    overflow: "hidden",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "12px 14px",
    textAlign: "left",
    fontSize: 13,
    color: "#555",
    fontWeight: 600,
    userSelect: "none",
  },
  td: { padding: "12px 14px", fontSize: 14 },
  row: { borderTop: "1px solid #f0f0f0", transition: "background 0.1s" },
  emptyCell: { padding: 0 },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  modal: {
    background: "#fff",
    borderRadius: 16,
    padding: 28,
    width: "90%",
    maxWidth: 560,
    maxHeight: "80vh",
    overflowY: "auto",
  },
  closeBtn: {
    background: "none",
    border: "none",
    fontSize: 20,
    cursor: "pointer",
    color: "#888",
    lineHeight: 1,
  },
  uploadRow: {
    display: "flex",
    gap: 8,
    marginBottom: 16,
    padding: 12,
    background: "#f8f9fb",
    borderRadius: 10,
    alignItems: "center",
  },
  imgCard: { border: "1px solid #eee", borderRadius: 10, overflow: "hidden" },
  deleteTinyBtn: {
    padding: "4px 10px",
    background: "#fee2e2",
    color: "#dc2626",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 600,
  },

  primaryBtn: {
    padding: "9px 18px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
  },
  ghostBtn: {
    padding: "9px 18px",
    background: "#f5f7fa",
    color: "#555",
    border: "1px solid #ddd",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 14,
  },
};

export default Expenses;
