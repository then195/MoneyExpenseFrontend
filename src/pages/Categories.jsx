// src/pages/Categories.jsx
import { useState, useEffect } from "react";
import { categoryAPI } from "../services/api";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", color: "#4f46e5" });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await categoryAPI.getByUser();
      setCategories(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setMsg("❌ Failed to load!");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!form.name) {
      setMsg("❌ Name is required!");
      return;
    }
    try {
      const res = await categoryAPI.create(form);
      if (res.id) {
        setMsg("✅ Category created!");
        setShowForm(false);
        setForm({ name: "", color: "#4f46e5" });
        fetchCategories();
      } else {
        setMsg("❌ " + (res.message || res.error || "Failed!"));
      }
    } catch (e) {
      setMsg("❌ " + e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete this category?")) return;
    try {
      await categoryAPI.delete(id);
      setMsg("✅ Category deleted!");
      fetchCategories();
    } catch (e) {
      setMsg("❌ " + e.message);
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 700, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1 style={{ margin: 0 }}>🗂️ Categories</h1>
        <button style={primaryBtn} onClick={() => setShowForm(!showForm)}>
          + Add Category
        </button>
      </div>

      {msg && (
        <p
          style={{
            padding: "10px 14px",
            background: msg.startsWith("✅") ? "#d1fae5" : "#fee2e2",
            borderRadius: 8,
            marginBottom: 16,
          }}
        >
          {msg}
        </p>
      )}

      {/* Form */}
      {showForm && (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e8ecf0",
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <h3 style={{ margin: "0 0 16px" }}>New Category</h3>

          <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
            <div style={{ flex: 1 }}>
              <label style={lbl}>Name *</label>
              <input
                style={inp}
                placeholder="e.g. Food, Transport..."
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label style={lbl}>Color</label>
              <input
                type="color"
                style={{
                  height: 40,
                  width: 60,
                  border: "1px solid #ddd",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <button style={primaryBtn} onClick={handleCreate}>
              💾 Save
            </button>
            <button style={ghostBtn} onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2,1fr)",
            gap: 12,
          }}
        >
          {categories.length === 0 ? (
            <p style={{ color: "#aaa", gridColumn: "span 2" }}>
              No categories yet.
            </p>
          ) : (
            categories.map((c) => (
              <div
                key={c.id}
                style={{
                  background: "#fff",
                  border: "1px solid #e8ecf0",
                  borderRadius: 12,
                  padding: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: c.color || "#ccc",
                    flexShrink: 0,
                  }}
                />

                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600 }}>{c.name}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "#888" }}>
                    {c.isDefault ? "Default" : "Custom"}
                  </p>
                </div>

                {/* ✅ Delete button */}
                {!c.isDefault && (
                  <button
                    onClick={() => handleDelete(c.id)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#ef4444",
                      fontSize: 18,
                      padding: "4px 8px",
                      borderRadius: 6,
                      lineHeight: 1,
                    }}
                    title="Delete"
                  >
                    🗑️
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const primaryBtn = {
  padding: "9px 18px",
  background: "#4f46e5",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  cursor: "pointer",
  fontWeight: 600,
};
const ghostBtn = {
  padding: "9px 18px",
  background: "#f5f7fa",
  color: "#555",
  border: "1px solid #ddd",
  borderRadius: 8,
  cursor: "pointer",
};
const lbl = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "#555",
  marginBottom: 6,
};
const inp = {
  width: "100%",
  padding: "9px 12px",
  border: "1px solid #ddd",
  borderRadius: 8,
  fontSize: 14,
  boxSizing: "border-box",
};

export default Categories;
