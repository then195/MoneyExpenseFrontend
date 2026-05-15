// src/components/Navbar.jsx
function Navbar({ page, setPage, user, onLogout }) {
  const tabs = [
    { id: "dashboard",  label: "🏠 Dashboard"  },
    { id: "expenses",   label: "💸 Expenses"   },
    { id: "categories", label: "🗂️ Categories" },
  ];

  return (
    <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", height: 60, background: "#fff", borderBottom: "1px solid #e8ecf0", position: "sticky", top: 0, zIndex: 100 }}>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 22 }}>💰</span>
        <span style={{ fontWeight: 700, fontSize: 16 }}>MoneyExpense</span>
      </div>

      <div style={{ display: "flex", gap: 4 }}>
        {tabs.map(t => (
          <button key={t.id}
            onClick={() => setPage(t.id)}
            style={{
              padding: "7px 16px", border: "none", borderRadius: 8,
              background: page === t.id ? "#4f46e5" : "transparent",
              color:      page === t.id ? "#fff"    : "#555",
              fontWeight: page === t.id ? 600       : 400,
              cursor: "pointer", fontSize: 14,
            }}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#4f46e5", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>
        <span style={{ fontSize: 14, fontWeight: 500 }}>{user?.name || "User"}</span>
        <button onClick={onLogout}
          style={{ padding: "6px 14px", background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
          Logout
        </button>
      </div>

    </nav>
  );
}

export default Navbar;
