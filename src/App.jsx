
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const initialTransactions = [
  { id: 1, title: "Salary", category: "Salary", type: "income", amount: 45000, date: "2026-12-10" },
  { id: 2, title: "Grocery Shopping", category: "Food", type: "expense", amount: 2450, date: "2026-12-10" },
  { id: 3, title: "Netflix Subscription", category: "Entertainment", type: "expense", amount: 649, date: "2026-12-09" },
  { id: 4, title: "Freelance Project", category: "Other", type: "income", amount: 8500, date: "2026-12-08" },
  { id: 5, title: "Electricity Bill", category: "Bills", type: "expense", amount: 1800, date: "2026-12-07" },
  { id: 6, title: "Transport", category: "Transport", type: "expense", amount: 950, date: "2026-12-06" },
];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const icons = {
  Food: "🛒",
  Transport: "🚕",
  Shopping: "🛍️",
  Bills: "⚡",
  Entertainment: "🎬",
  Health: "💊",
  Salary: "💼",
  Other: "📦",
};

function App() {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("finance-transactions");
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [activePage, setActivePage] = useState("Overview");

  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food",
    date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    localStorage.setItem("finance-transactions", JSON.stringify(transactions));
  }, [transactions]);

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expenses;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === "All" || item.type === filter.toLowerCase();
      return matchesSearch && matchesFilter;
    });
  }, [transactions, search, filter]);

  const categoryTotals = transactions
    .filter((item) => item.type === "expense")
    .reduce((result, item) => {
      result[item.category] = (result[item.category] || 0) + item.amount;
      return result;
    }, {});

  const categoryList = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const colors = ["#7167f8", "#20b88a", "#f5a742", "#f16b83", "#42a5d9"];

  function handleAddTransaction(e) {
    e.preventDefault();

    const amount = Number(form.amount);

    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid title and amount.");
      return;
    }

    const newTransaction = {
      ...form,
      id: Date.now(),
      title: form.title.trim(),
      amount,
    };

    setTransactions((prev) => [newTransaction, ...prev]);
    setForm({
      title: "",
      amount: "",
      type: "expense",
      category: "Food",
      date: new Date().toISOString().slice(0, 10),
    });
    setShowModal(false);
  }

  function deleteTransaction(id) {
    if (window.confirm("Delete this transaction?")) {
      setTransactions((prev) => prev.filter((item) => item.id !== id));
    }
  }

  function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">◈</div>
          <span>Finora<span className="brand-dot">.</span></span>
        </div>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="nav-menu">
          <button
            className={activePage === "Overview" ? "nav-link active" : "nav-link"}
            onClick={() => setActivePage("Overview")}
          >
            <span>▦</span> Overview
          </button>
          <button
            className={activePage === "Transactions" ? "nav-link active" : "nav-link"}
            onClick={() => setActivePage("Transactions")}
          >
            <span>↔</span> Transactions
          </button>
          <button
            className={activePage === "Analytics" ? "nav-link active" : "nav-link"}
            onClick={() => setActivePage("Analytics")}
          >
            <span>▥</span> Analytics
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <h3>Manage your money smarter</h3>
            <p>Keep track of every rupee you spend.</p>
          </div>
          <div className="profile">
            <div className="avatar">SG</div>
            <div>
              <strong>My Account</strong>
              <small>Personal Workspace</small>
            </div>
            <span className="profile-more">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / {activePage}</p>
            <h1>{activePage}</h1>
          </div>
          <div className="topbar-right">
            <span className="date-label">◷ &nbsp; December 2026</span>
            <button className="add-button" onClick={() => setShowModal(true)}>
              <span>＋</span> Add Transaction
            </button>
          </div>
        </header>

        {activePage === "Overview" && (
          <>
            <section className="welcome-row">
              <div>
                <h2>Good afternoon! 👋</h2>
                <p>Here's what's happening with your finances.</p>
              </div>
              <span className="period-pill">● &nbsp; This month</span>
            </section>

            <section className="stats-grid">
              <div className="stat-card balance-card">
                <div className="stat-top">
                  <span>Total Balance</span>
                  <span className="stat-icon purple">◈</span>
                </div>
                <h2>{money(balance)}</h2>
                <p className="stat-note">Your current net balance</p>
                <div className="balance-line"><span /></div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Income</span>
                  <span className="stat-icon green">↗</span>
                </div>
                <h2>{money(income)}</h2>
                <p className="stat-note"><span className="positive">↗ Income received</span></p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Expenses</span>
                  <span className="stat-icon orange">↘</span>
                </div>
                <h2>{money(expenses)}</h2>
                <p className="stat-note"><span className="negative">↗ Money spent</span></p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Transactions</span>
                  <span className="stat-icon blue">⇄</span>
                </div>
                <h2>{transactions.length}</h2>
                <p className="stat-note">Total recorded activities</p>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending Overview</h3>
                    <p>Your income and expenses</p>
                  </div>
                  <span className="chart-tag">Monthly</span>
                </div>

                <div className="chart-legend">
                  <span><i className="legend-income" /> Income</span>
                  <span><i className="legend-expense" /> Expenses</span>
                </div>

                <div className="chart-area">
                  <div className="chart-y-labels">
                    <span>₹50k</span><span>₹40k</span><span>₹30k</span>
                    <span>₹20k</span><span>₹10k</span><span>₹0</span>
                  </div>
                  <div className="bar-chart">
                    {[["Jan", 45, 25], ["Feb", 65, 35], ["Mar", 48, 28],
                      ["Apr", 75, 42], ["May", 58, 30], ["Jun", 85, 48],
                      ["Jul", 62, 38], ["Aug", 78, 45], ["Sep", 55, 32],
                      ["Oct", 88, 50], ["Nov", 70, 40], ["Dec", 90, 55]
                    ].map(([month, inc, exp]) => (
                      <div className="bar-group" key={month}>
                        <div className="bars">
                          <span className="bar income-bar" style={{ height: `${inc}%` }} />
                          <span className="bar expense-bar" style={{ height: `${exp}%` }} />
                        </div>
                        <small>{month}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="panel category-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Expense Breakdown</h3>
                    <p>Where your money goes</p>
                  </div>
                  <span className="more-icon">•••</span>
                </div>

                {categoryList.length > 0 ? (
                  <>
                    <div className="category-total">{money(expenses)}</div>
                    <p className="category-subtitle">Total expenses</p>
                    <div className="category-list">
                      {categoryList.map(([name, value], index) => (
                        <div className="category-item" key={name}>
                          <div className="category-info">
                            <span className="category-emoji">{icons[name] || "📦"}</span>
                            <span>{name}</span>
                            <strong>{Math.round((value / (expenses || 1)) * 100)}%</strong>
                          </div>
                          <div className="progress-track">
                            <span
                              style={{
                                width: `${(value / (expenses || 1)) * 100}%`,
                                background: colors[index],
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="empty-state">No expense data yet.</p>
                )}
              </div>
            </section>

            <TransactionTable
              transactions={filteredTransactions.slice(0, 5)}
              search={search}
              setSearch={setSearch}
              filter={filter}
              setFilter={setFilter}
              deleteTransaction={deleteTransaction}
              formatDate={formatDate}
            />
          </>
        )}

        {activePage === "Transactions" && (
          <TransactionTable
            transactions={filteredTransactions}
            search={search}
            setSearch={setSearch}
            filter={filter}
            setFilter={setFilter}
            deleteTransaction={deleteTransaction}
            formatDate={formatDate}
          />
        )}

        {activePage === "Analytics" && (
          <section className="panel analytics-panel">
            <h3>Financial Summary</h3>
            <p>Your complete recorded financial overview.</p>
            <div className="analytics-row">
              <span>Total Income</span><strong className="positive">{money(income)}</strong>
            </div>
            <div className="analytics-row">
              <span>Total Expenses</span><strong className="negative">{money(expenses)}</strong>
            </div>
            <div className="analytics-row">
              <span>Net Balance</span><strong>{money(balance)}</strong>
            </div>
            <div className="analytics-row">
              <span>Total Transactions</span><strong>{transactions.length}</strong>
            </div>
          </section>
        )}

        <footer className="footer">
          <span>© 2026 Finora. Personal Finance Dashboard.</span>
          <span>Made for smarter money management.</span>
        </footer>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>Add Transaction</h2>
                <p>Record your income or expenses.</p>
              </div>
              <button className="close-button" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleAddTransaction}>
              <label>Transaction Type</label>
              <div className="type-switch">
                <button
                  type="button"
                  className={form.type === "expense" ? "selected expense-selected" : ""}
                  onClick={() => setForm({ ...form, type: "expense" })}
                >Expense</button>
                <button
                  type="button"
                  className={form.type === "income" ? "selected income-selected" : ""}
                  onClick={() => setForm({ ...form, type: "income" })}
                >Income</button>
              </div>

              <label>Title</label>
              <input
                required
                placeholder="e.g. Grocery shopping"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />

              <label>Amount (₹)</label>
              <input
                required
                type="number"
                min="1"
                placeholder="Enter amount"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option>Food</option>
                <option>Transport</option>
                <option>Shopping</option>
                <option>Bills</option>
                <option>Entertainment</option>
                <option>Health</option>
                <option>Salary</option>
                <option>Other</option>
              </select>

              <label>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />

              <button className="submit-button" type="submit">Save Transaction</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TransactionTable({
  transactions,
  search,
  setSearch,
  filter,
  setFilter,
  deleteTransaction,
  formatDate,
}) {
  return (
    <section className="panel transactions-panel">
      <div className="panel-heading transaction-heading">
        <div>
          <h3>Recent Transactions</h3>
          <p>Keep track of your latest activities</p>
        </div>
        <div className="table-controls">
          <input
            className="search-input"
            placeholder="⌕  Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            <option>Income</option>
            <option>Expense</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>TRANSACTION</th>
              <th>CATEGORY</th>
              <th>DATE</th>
              <th>TYPE</th>
              <th>AMOUNT</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="transaction-name">
                    <span className="transaction-emoji">{icons[item.category] || "📦"}</span>
                    <strong>{item.title}</strong>
                  </div>
                </td>
                <td>{item.category}</td>
                <td>{formatDate(item.date)}</td>
                <td>
                  <span className={`type-badge ${item.type}`}>
                    {item.type === "income" ? "Income" : "Expense"}
                  </span>
                </td>
                <td className={item.type === "income" ? "positive amount" : "negative amount"}>
                  {item.type === "income" ? "+" : "−"}{money(item.amount)}
                </td>
                <td>
                  <button
                    className="delete-button"
                    onClick={() => deleteTransaction(item.id)}
                    title="Delete transaction"
                  >×</button>
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr><td colSpan="6" className="empty-state">No transactions found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default App;
