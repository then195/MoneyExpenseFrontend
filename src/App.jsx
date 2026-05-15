// src/App.jsx
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Categories from "./pages/Categories";

function App() {
  const [authPage, setAuthPage] = useState("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [user, setUser] = useState(null);

  // ── Persist login on page refresh ──────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const name = localStorage.getItem("userName");

    if (token && userId) {
      setIsLoggedIn(true);
      setUser({ token, userId, name });
    }
  }, []);

  const handleLogin = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
    localStorage.setItem("token", userData.token);
    localStorage.setItem("userId", String(userData.userId));
    localStorage.setItem("userName", userData.name || "");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setPage("dashboard");
    setAuthPage("login");
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
  };

  // ── Auth Pages ─────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <div>
        {authPage === "login" && (
          <Login
            onLogin={handleLogin}
            onSwitch={() => setAuthPage("register")}
          />
        )}
        {authPage === "register" && (
          <Register onSwitch={() => setAuthPage("login")} />
        )}
      </div>
    );
  }

  // ── App Pages ──────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#f5f7fa" }}>
      <Navbar
        page={page}
        setPage={setPage}
        user={user}
        onLogout={handleLogout}
      />
      <main>
        {page === "dashboard" && <Dashboard user={user} />}
        {page === "expenses" && <Expenses />}
        {page === "categories" && <Categories />}
      </main>
    </div>
  );
}

export default App;
