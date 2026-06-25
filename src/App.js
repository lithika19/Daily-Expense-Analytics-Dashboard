import { useState, useMemo } from "react";
import "./App.css";

// ── constants ────────────────────────────────────────────────
const CATEGORIES = {
  income: ["Salary", "Freelance", "Investment", "Gift", "Other"],
  expense: ["Food", "Transport", "Shopping", "Utilities", "Health", "Entertainment", "Other"],
};

const CAT_COLORS = {
  Salary: "#00E676",
  Freelance: "#00D4FF",
  Investment: "#8B5CF6",
  Gift: "#EC4899",
  Food: "#FF4560",
  Transport: "#FFB300",
  Shopping: "#F97316",
  Utilities: "#6366F1",
  Health: "#00E676",
  Entertainment: "#EC4899",
  Other: "#4A6280",
};

// ── helpers ──────────────────────────────────────────────────
const fmt = (n) =>
  "₹" + Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const today = () => new Date().toISOString().slice(0, 10);

let nextId = 6;

// ── initial demo data ────────────────────────────────────────
const INITIAL_TXS = [
  { id: 1, type: "income",  description: "Monthly salary",   category: "Salary",    amount: 50000, date: "2026-06-01" },
  { id: 2, type: "expense", description: "Grocery shopping",  category: "Food",      amount: 2400,  date: "2026-06-10" },
  { id: 3, type: "expense", description: "Auto fare",          category: "Transport", amount: 320,   date: "2026-06-12" },
  { id: 4, type: "expense", description: "Electricity bill",  category: "Utilities", amount: 1850,  date: "2026-06-15" },
  { id: 5, type: "income",  description: "Freelance project", category: "Freelance", amount: 12000, date: "2026-06-18" },
];

export default function App() {
  const [txs, setTxs] = useState(INITIAL_TXS);
  const [baseBalance, setBaseBalance] = useState(0);
  const [isEditingBalance, setIsEditingBalance] = useState(false);
  const [inputBalance, setInputBalance] = useState("");

  const [tab,  setTab]  = useState("expense");
  const [desc, setDesc] = useState("");
  const [cat,  setCat]  = useState(CATEGORIES.expense[0]);
  const [customCat, setCustomCat] = useState("");
  const [amt,  setAmt]  = useState("");
  const [date, setDate] = useState(today());
  const [filter, setFilter] = useState("all");

  const switchTab = (t) => {
    setTab(t);
    setCat(CATEGORIES[t][0]);
    setCustomCat("");
  };

  const totalIncome  = useMemo(() => txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),  [txs]);
  const totalExpense = useMemo(() => txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0), [txs]);
  const balance = baseBalance + totalIncome - totalExpense;

  const handleSaveBalance = () => {
    const targetTotal = parseFloat(inputBalance);
    if (!isNaN(targetTotal)) {
      setBaseBalance(targetTotal - totalIncome + totalExpense);
    }
    setIsEditingBalance(false);
  };

  const addTx = () => {
    const a = parseFloat(amt);
    if (!desc.trim() || isNaN(a) || a <= 0) return;

    const finalCategory = cat === "Other" && customCat.trim() ? customCat.trim() : cat;

    setTxs((prev) => [
      { id: nextId++, type: tab, description: desc.trim(), category: finalCategory, amount: a, date },
      ...prev,
    ]);
    
    setDesc("");
    setAmt("");
    setCustomCat("");
    setDate(today());
  };

  const delTx = (id) => setTxs((prev) => prev.filter((t) => t.id !== id));

  const catSummary = useMemo(() => {
    const map = {};
    txs.filter((t) => t.type === "expense").forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [txs]);

  const maxCat = catSummary.length ? catSummary[0][1] : 1;

  const filtered = useMemo(
    () => (filter === "all" ? txs : txs.filter((t) => t.type === filter)),
    [txs, filter]
  );

  return (
    <div className="app-viewport-wrapper">
      <div className="app">

        {/* ── App Header ── */}
        <div className="header">
          <h1>Financial Ledger</h1>
          <p>Quantum Asset Operations & Capital Tracker</p>
        </div>

        {/* ── Cyber Net Worth Card ── */}
        <div className="balance-card">
          <div className="balance-label">Verified Core Liquidity</div>
          {isEditingBalance ? (
            <div className="balance-edit-container">
              <span className="balance-currency-prefix">₹</span>
              <input
                type="number"
                className="balance-input-field"
                value={inputBalance}
                onChange={(e) => setInputBalance(e.target.value)}
                onBlur={handleSaveBalance}
                onKeyDown={(e) => e.key === "Enter" && handleSaveBalance()}
                autoFocus
              />
            </div>
          ) : (
            <div 
              className={`balance-amount ${balance >= 0 ? "positive" : "negative"}`}
              onClick={() => {
                setInputBalance(balance.toFixed(2));
                setIsEditingBalance(true);
              }}
              title="Click to manually adjust ledger parameters"
            >
              {balance < 0 ? "-" : ""}{fmt(balance)}
              <span className="edit-icon"> ⚡</span>
            </div>
          )}
        </div>

        {/* ── Glowing Stats Grid ── */}
        <div className="stats-grid">
          <div className="stat-card income-stat">
            <div className="stat-label">
              <span className="stat-label-icon">◈</span> Gross Inflow
            </div>
            <div className="stat-value inc">{fmt(totalIncome)}</div>
          </div>
          <div className="stat-card expense-stat">
            <div className="stat-label">
              <span className="stat-label-icon">◇</span> Gross Outflow
            </div>
            <div className="stat-value exp">{fmt(totalExpense)}</div>
          </div>
        </div>

        {/* ── Add Statement Transaction Console ── */}
        <div className="form-card">
          <div className="form-title">Commit New Ledger Statement</div>

          {/* Tab Row */}
          <div className="tab-row">
            <button className={`tab ${tab === "income"  ? "active inc" : ""}`} onClick={() => switchTab("income")}>
              Inflow Assets
            </button>
            <button className={`tab ${tab === "expense" ? "active exp" : ""}`} onClick={() => switchTab("expense")}>
              Outflow Losses
            </button>
          </div>

          {/* Form Rows */}
          <div className="input-row">
            <input
              placeholder="Transaction particulars..."
              value={desc}
              className="cyber-input"
              onChange={(e) => setDesc(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTx()}
            />
            <input
              type="number"
              placeholder="Value (₹)"
              value={amt}
              className="cyber-input"
              min="0"
              onChange={(e) => setAmt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTx()}
            />
          </div>
          <div className="input-row">
            <select className="cyber-input select-input" value={cat} onChange={(e) => { setCat(e.target.value); setCustomCat(""); }}>
              {CATEGORIES[tab].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="date" className="cyber-input" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          {/* Custom Activity Inline Display */}
          {cat === "Other" && (
            <div className="input-row full-width-input animated-row">
              <input
                placeholder="Specify specific activity type identifier..."
                value={customCat}
                className="cyber-input"
                onChange={(e) => setCustomCat(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTx()}
              />
            </div>
          )}

          <button className={`submit-btn ${tab === "income" ? "inc" : "exp"}`} onClick={addTx}>
            {tab === "income" ? "Authorize Asset Inflow" : "Approve Capital Outflow"}
          </button>
        </div>

        {/* ── Allocation Progress Matrix ── */}
        {catSummary.length > 0 && (
          <div className="summary-card">
            <div className="section-title">Resource Distribution Matrix</div>
            <div className="summary-list">
              {catSummary.map(([name, amount]) => (
                <div className="matrix-row" key={name}>
                  <div className="matrix-dot" style={{ background: CAT_COLORS[name] || "#4A6280" }} />
                  <div className="matrix-name">{name}</div>
                  <div className="matrix-bar-wrap">
                    <div className="matrix-bar-bg">
                      <div
                        className="matrix-bar-fill"
                        style={{ width: `${(amount / maxCat) * 100}%`, background: CAT_COLORS[name] || "#4A6280" }}
                      />
                    </div>
                  </div>
                  <div className="matrix-amt">{fmt(amount)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Ledger Record Lists ── */}
        <div className="tx-section">
          <div className="filter-row">
            {["all", "income", "expense"].map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All Logs" : f === "income" ? "Inflows" : "Outflows"}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="empty-ledger-notice">No operations captured on this node stream.</div>
          ) : (
            <div className="tx-list">
              {filtered.map((tx) => (
                <div className="tx-item" key={tx.id}>
                  <div className={`tx-icon-badge ${tx.type}`}>
                    {tx.type === "income" ? "◈" : "◇"}
                  </div>
                  <div className="tx-info-block">
                    <div className="tx-desc">{tx.description}</div>
                    <div className="tx-meta">{tx.category} · {tx.date}</div>
                  </div>
                  <div className={`tx-amount ${tx.type}`}>
                    {tx.type === "income" ? "+" : "-"}{fmt(tx.amount)}
                  </div>
                  <button className="tx-del-trigger" onClick={() => delTx(tx.id)} title="Purge Statement">×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}