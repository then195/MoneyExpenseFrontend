import { useEffect, useState } from "react";
import { expenseAPI } from "../services/api";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ComposedChart,
  Bar,
  Legend,
} from "recharts";

const COLORS = [
  "#4f46e5",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

const today = () => new Date().toISOString().slice(0, 10);
const monthStart = () =>
  new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .slice(0, 10);

function Dashboard() {
  const [allExpenses, setAllExpenses] = useState([]);
  const [rangeExpenses, setRangeExpenses] = useState([]);
  const [todayExpenses, setTodayExpenses] = useState([]);
  const [thisMonthExpenses, setThisMonthExpenses] = useState([]);

  const [startDate, setStartDate] = useState(monthStart());
  const [endDate, setEndDate] = useState(today());
  const [chartCurrency, setChartCurrency] = useState("USD"); // USD | KHR
  const [loading, setLoading] = useState(true);
  const [rangeLoading, setRangeLoading] = useState(false);

  useEffect(() => {
    Promise.all([fetchAll(), fetchToday(), fetchThisMonth()]).finally(() =>
      setLoading(false),
    );
  }, []);

  // fetch range on mount with defaults
  useEffect(() => {
    fetchByRange();
  }, []);

  const fetchAll = async () => {
    try {
      const data = await expenseAPI.getByUser();
      setAllExpenses(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchToday = async () => {
    try {
      const data = await expenseAPI.getToday();
      setTodayExpenses(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchThisMonth = async () => {
    try {
      const data = await expenseAPI.getThisMonth();
      setThisMonthExpenses(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchByRange = async () => {
    if (!startDate || !endDate) return;
    setRangeLoading(true);
    try {
      const data = await expenseAPI.getByDateRange(startDate, endDate);
      setRangeExpenses(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setRangeLoading(false);
    }
  };

  // ── Filter rangeExpenses by selected currency ──────────────
  const filtered = rangeExpenses.filter((e) =>
    chartCurrency === "USD"
      ? e.currency === "USD" || !e.currency
      : e.currency === "KHR",
  );

  // ── Pie: by category ──────────────────────────────────────
  const pieData = Object.values(
    filtered.reduce((acc, e) => {
      const key = e.categoryName || "Uncategorized";
      acc[key] = acc[key] || { name: key, value: 0 };
      acc[key].value += e.amount || 0;
      return acc;
    }, {}),
  );

  // ── Line + Combo: daily ───────────────────────────────────
  const dailyMap = filtered.reduce((acc, e) => {
    const day = (e.expenseDate || "").slice(0, 10);
    if (!day) return acc;
    acc[day] = (acc[day] || 0) + (e.amount || 0);
    return acc;
  }, {});

  const lineData = Object.entries(dailyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({
      date: date.slice(5),
      amount: +amount.toFixed(2),
    }));

  let cum = 0;
  const comboData = lineData.map((d) => {
    cum += d.amount;
    return { ...d, cumulative: +cum.toFixed(2) };
  });

  // ── Metric totals ─────────────────────────────────────────
  const sum = (arr, cur) =>
    arr
      .filter((e) =>
        cur === "USD"
          ? e.currency === "USD" || !e.currency
          : e.currency === cur,
      )
      .reduce((s, e) => s + (e.amount || 0), 0);

  const fmt = (n, cur) =>
    cur === "USD" ? `$${n.toFixed(2)}` : `${n.toLocaleString()} ៛`;

  const todayVal = sum(todayExpenses, chartCurrency);
  const monthVal = sum(thisMonthExpenses, chartCurrency);
  const rangeVal = sum(rangeExpenses, chartCurrency);
  const rangeCount = filtered.length;

  if (loading) return <p style={{ padding: 32, color: "#aaa" }}>Loading…</p>;

  return (
    <div style={s.page}>
      <h1 style={s.pageTitle}>📊 Dashboard</h1>

      {/* ── Metric cards ─────────────────────────────────────── */}
      <div style={{ ...s.grid4, gridTemplateColumns: "repeat(6,1fr)" }}>
        {[
          {
            label: "Today USD",
            value: `$${sum(todayExpenses, "USD").toFixed(2)}`,
            color: "#4f46e5",
          },
          {
            label: "Today KHR",
            value: `${sum(todayExpenses, "KHR").toLocaleString()} ៛`,
            color: "#4f46e5",
          },
          {
            label: "This month USD",
            value: `$${sum(thisMonthExpenses, "USD").toFixed(2)}`,
            color: "#10b981",
          },
          {
            label: "This month KHR",
            value: `${sum(thisMonthExpenses, "KHR").toLocaleString()} ៛`,
            color: "#10b981",
          },
          {
            label: "Range USD",
            value: `$${sum(rangeExpenses, "USD").toFixed(2)}`,
            color: "#f59e0b",
          },
          {
            label: "Range KHR",
            value: `${sum(rangeExpenses, "KHR").toLocaleString()} ៛`,
            color: "#f59e0b",
          },
        ].map((c) => (
          <div key={c.label} style={s.card}>
            <p style={s.cardLabel}>{c.label}</p>
            <p style={{ ...s.cardValue, color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* ── Controls ─────────────────────────────────────────── */}
      <div style={s.controlBar}>
        {/* Date range */}
        <div style={s.controlGroup}>
          <label style={s.lbl}>From</label>
          <input
            type="date"
            style={s.inp}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div style={s.controlGroup}>
          <label style={s.lbl}>To</label>
          <input
            type="date"
            style={s.inp}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <button
          style={s.applyBtn}
          onClick={fetchByRange}
          disabled={rangeLoading}
        >
          {rangeLoading ? "Loading…" : "🔍 Apply"}
        </button>

        {/* Divider */}
        <div
          style={{
            width: 1,
            background: "#e0e0e0",
            alignSelf: "stretch",
            margin: "0 8px",
          }}
        />

        {/* Currency toggle */}
        <div style={s.controlGroup}>
          <label style={s.lbl}>Chart currency</label>
          <div style={s.tabs}>
            {["USD", "KHR"].map((c) => (
              <button
                key={c}
                style={{
                  ...s.tab,
                  ...(chartCurrency === c ? s.tabActive : {}),
                }}
                onClick={() => setChartCurrency(c)}
              >
                {c === "USD" ? "🇺🇸 USD" : "🇰🇭 KHR"}
              </button>
            ))}
          </div>
        </div>

        {/* Range label */}
        {startDate && endDate && (
          <p
            style={{
              margin: 0,
              fontSize: 12,
              color: "#888",
              marginLeft: "auto",
            }}
          >
            {startDate} → {endDate} ·{" "}
            {rangeLoading ? "…" : `${filtered.length} records`}
          </p>
        )}
      </div>

      {rangeLoading ? (
        <p style={{ color: "#aaa", textAlign: "center", padding: 40 }}>
          Loading chart data…
        </p>
      ) : (
        <>
          {/* ── Row 1: Pie + Line ──────────────────────────────── */}
          <div style={s.grid2}>
            <div style={s.chartCard}>
              <h3 style={s.chartTitle}>🥧 By Category ({chartCurrency})</h3>
              {pieData.length === 0 ? (
                <Empty />
              ) : (
                <>
                  {/* custom legend */}
                  <div style={s.legend}>
                    {pieData.map((d, i) => (
                      <span key={d.name} style={s.legendItem}>
                        <span
                          style={{
                            ...s.legendDot,
                            background: COLORS[i % COLORS.length],
                          }}
                        />
                        {d.name} —{" "}
                        {chartCurrency === "USD"
                          ? `$${d.value.toFixed(2)}`
                          : d.value.toLocaleString() + " ៛"}
                      </span>
                    ))}
                  </div>
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        dataKey="value"
                        label={({ percent }) =>
                          `${(percent * 100).toFixed(0)}%`
                        }
                        labelLine={false}
                      >
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v) =>
                          chartCurrency === "USD"
                            ? `$${v.toFixed(2)}`
                            : `${v.toLocaleString()} ៛`
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </>
              )}
            </div>

            <div style={s.chartCard}>
              <h3 style={s.chartTitle}>📈 Daily Spending ({chartCurrency})</h3>
              {lineData.length === 0 ? (
                <Empty />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickFormatter={(v) =>
                        chartCurrency === "USD"
                          ? `$${v}`
                          : `${v.toLocaleString()}`
                      }
                    />
                    <Tooltip
                      formatter={(v) =>
                        chartCurrency === "USD"
                          ? `$${v}`
                          : `${v.toLocaleString()} ៛`
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      name={chartCurrency}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* ── Row 2: Combo chart ─────────────────────────────── */}
          <div style={{ ...s.chartCard, marginTop: 20 }}>
            <h3 style={s.chartTitle}>
              📊 Daily (bars) + Cumulative (line) — {chartCurrency}
            </h3>
            {comboData.length === 0 ? (
              <Empty />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={comboData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) =>
                      chartCurrency === "USD"
                        ? `$${v}`
                        : `${v.toLocaleString()}`
                    }
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) =>
                      chartCurrency === "USD"
                        ? `$${v}`
                        : `${v.toLocaleString()}`
                    }
                  />
                  <Tooltip
                    formatter={(v, name) =>
                      chartCurrency === "USD"
                        ? `$${v}`
                        : `${Number(v).toLocaleString()} ៛`
                    }
                  />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="amount"
                    name="Daily"
                    fill="#a5b4fc"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="cumulative"
                    name="Cumulative"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}

      {/* ── All expenses table ────────────────────────────────── */}
      <div style={{ ...s.chartCard, marginTop: 20 }}>
        <h3 style={s.chartTitle}>🗒️ All Expenses</h3>
        <table style={s.table}>
          <thead>
            <tr style={{ background: "#f8f9fb" }}>
              {[
                "#",
                "Description",
                "Category",
                "Amount",
                "Currency",
                "Date",
              ].map((h) => (
                <th key={h} style={s.th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allExpenses.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ padding: 24, textAlign: "center", color: "#aaa" }}
                >
                  No expenses.
                </td>
              </tr>
            ) : (
              allExpenses.map((e, i) => (
                <tr key={e.id} style={{ borderTop: "1px solid #f0f0f0" }}>
                  <td style={s.td}>{i + 1}</td>
                  <td style={s.td}>{e.description || "—"}</td>
                  <td style={s.td}>{e.categoryName || "—"}</td>
                  <td style={{ ...s.td, fontWeight: 700, color: "#dc2626" }}>
                    {(e.amount || 0).toLocaleString()}
                  </td>
                  <td style={s.td}>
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
                  <td style={{ ...s.td, color: "#888" }}>{e.expenseDate}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Empty = () => (
  <p style={{ color: "#bbb", textAlign: "center", padding: "40px 0" }}>
    No data for selected range / currency
  </p>
);

const s = {
  page: {
    padding: 24,
    maxWidth: 1000,
    margin: "0 auto",
    fontFamily: "sans-serif",
  },
  pageTitle: { marginBottom: 24, fontSize: 26, fontWeight: 700 },

  grid4: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 12,
    marginBottom: 20,
  },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },

  card: {
    background: "#fff",
    border: "1px solid #e8ecf0",
    borderRadius: 12,
    padding: "14px 18px",
  },
  cardLabel: {
    margin: "0 0 4px",
    fontSize: 12,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardValue: { margin: 0, fontSize: 20, fontWeight: 700 },

  controlBar: {
    display: "flex",
    alignItems: "flex-end",
    gap: 12,
    flexWrap: "wrap",
    background: "#fff",
    border: "1px solid #e8ecf0",
    borderRadius: 12,
    padding: "16px 20px",
    marginBottom: 20,
  },
  controlGroup: { display: "flex", flexDirection: "column", gap: 4 },
  lbl: {
    fontSize: 12,
    fontWeight: 600,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  inp: {
    padding: "8px 12px",
    border: "1px solid #ddd",
    borderRadius: 8,
    fontSize: 13,
    background: "#fafafa",
  },
  applyBtn: {
    padding: "8px 18px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13,
    height: 36,
    alignSelf: "flex-end",
  },

  tabs: {
    display: "flex",
    border: "1px solid #ddd",
    borderRadius: 8,
    overflow: "hidden",
  },
  tab: {
    padding: "7px 14px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
    color: "#555",
  },
  tabActive: { background: "#4f46e5", color: "#fff" },

  chartCard: {
    background: "#fff",
    border: "1px solid #e8ecf0",
    borderRadius: 12,
    padding: "18px 20px",
  },
  chartTitle: {
    margin: "0 0 14px",
    fontSize: 15,
    fontWeight: 600,
    color: "#333",
  },

  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px 16px",
    marginBottom: 10,
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 12,
    color: "#555",
  },
  legendDot: { width: 10, height: 10, borderRadius: 2, flexShrink: 0 },

  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "10px 12px",
    textAlign: "left",
    fontSize: 13,
    color: "#555",
    fontWeight: 600,
  },
  td: { padding: "10px 12px", fontSize: 13 },
};

export default Dashboard;
