// src/pages/Register.jsx
import { useState } from "react";
import { authAPI } from "../services/api";

function Register({ onSwitch }) {
  const [form,    setForm]    = useState({ name: "", email: "", password: "" });
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) { setError("Fill all fields!"); return; }
    if (form.password.length < 6) { setError("Password min 6 characters!"); return; }
    setLoading(true);
    setError("");
    try {
      const data = await authAPI.register(form.name, form.email, form.password);
      if (data.success) {
        setSuccess(true);
      } else {
        setError(data.message);
      }
    } catch {
      setError("Cannot connect to server!");
    }
    setLoading(false);
  };

  if (success) return (
    <div style={wrap}>
      <div style={card}>
        <h2 style={{ textAlign: "center" }}>🎉 Registered!</h2>
        <p style={{ textAlign: "center", color: "#555" }}>Account created for {form.name}</p>
        <button style={btn} onClick={onSwitch}>Go to Sign In</button>
      </div>
    </div>
  );

  return (
    <div style={wrap}>
      <div style={card}>
        <h2>💰 MoneyExpense</h2>
        <h3>Create Account</h3>

        {error && <p style={errStyle}>{error}</p>}

        <label>Full Name</label>
        <input style={input} placeholder="John Smith"
          value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />

        <label>Email</label>
        <input style={input} type="email" placeholder="john@gmail.com"
          value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />

        <label>Password</label>
        <input style={input} type="password" placeholder="Min 6 characters"
          value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />

        <button style={btn} onClick={handleSubmit} disabled={loading}>
          {loading ? "Creating..." : "Create Account"}
        </button>

        <p style={{ textAlign: "center", marginTop: 12 }}>
          Have account?{" "}
          <span style={{ color: "#4f46e5", cursor: "pointer" }} onClick={onSwitch}>Sign In</span>
        </p>
      </div>
    </div>
  );
}

const wrap  = { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f7fa" };
const card  = { background: "#fff", padding: 32, borderRadius: 12, width: 360, display: "flex", flexDirection: "column", gap: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" };
const input = { padding: "10px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 };
const btn   = { padding: "12px", background: "#4f46e5", color: "white", border: "none", borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: "pointer", marginTop: 8 };
const errStyle = { background: "#fee2e2", color: "#991b1b", padding: "8px 12px", borderRadius: 8, fontSize: 13 };

export default Register;
