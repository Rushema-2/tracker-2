
import { useEffect, useState } from "react";
import Auth from "./components/Auth";
import {
  getGoals, createGoal, updateGoal, deleteGoal, createDeposit, getAllDeposits
} from "./services/api";
import "./App.css";

const initialGoals = [
  {
    id: 1,
    name: "New Laptop",
    category: "Technology",
    target: 1500000,
    saved: 950000,
    icon: "💻",
    deadline: "2027-03-20",
  },
  {
    id: 2,
    name: "Dream House",
    category: "Property",
    target: 10000000,
    saved: 3500000,
    icon: "🏠",
    deadline: "2028-12-30",
  },
  {
    id: 3,
    name: "Emergency Fund",
    category: "Personal",
    target: 2000000,
    saved: 1200000,
    icon: "🛡️",
    deadline: "2027-08-15",
  },
];

const initialTransactions = [
  {
    id: 1,
    name: "New Laptop",
    date: "Dec 11, 2026",
    amount: 50000,
    icon: "💻",
  },
  {
    id: 2,
    name: "Emergency Fund",
    date: "Dec 10, 2026",
    amount: 100000,
    icon: "🛡️",
  },
  {
    id: 3,
    name: "Dream House",
    date: "Dec 09, 2026",
    amount: 200000,
    icon: "🏠",
  },
];

function formatMoney(amount) {
  return new Intl.NumberFormat("en-RW").format(amount) + " RWF";
}

function getTodayLocalDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function mapGoal(goal) {
  return {
    id: goal._id,
    name: goal.name,
    category: "Personal",
    target: Number(goal.targetAmount),
    saved: Number(goal.totalSaved || 0),
    icon: "🎯",
    deadline: goal.deadline
      ? new Date(goal.deadline).toISOString().slice(0, 10)
      : "Not set",
  };
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [goals, setGoals] = useState([]);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [loadingGoals, setLoadingGoals] = useState(true);
  const [goalError, setGoalError] = useState("");
  const [goalLoading, setGoalLoading] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [editGoalName, setEditGoalName] = useState("");
  const [editTargetAmount, setEditTargetAmount] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editGoalError, setEditGoalError] = useState("");
  const [editGoalLoading, setEditGoalLoading] = useState(false);
  const [deadline, setDeadline] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [transactionError, setTransactionError] = useState("");
  const [depositGoalId, setDepositGoalId] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [depositNote, setDepositNote] = useState("");
  const [depositError, setDepositError] = useState("");
  const [depositLoading, setDepositLoading] = useState(false);
  const [showDepositForm, setShowDepositForm] = useState(false);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  useEffect(() => {
    if (!user) {
      setGoals([]);
      setLoadingGoals(false);
      return;
    }

    const loadGoals = async () => {
      setLoadingGoals(true);

      try {
        const data = await getGoals();
        setGoals(data.map(mapGoal));
        setGoalError("");
      } catch (error) {
        setGoalError(error.message);
      } finally {
        setLoadingGoals(false);
      }
    };

    loadGoals();
  }, [user]);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoadingTransactions(false);
      return;
    }

    const loadTransactions = async () => {
      setLoadingTransactions(true);

      try {
        const data = await getAllDeposits();

        setTransactions(
          data.map((deposit) => ({
            id: deposit._id,
            name: deposit.goal?.name || "Saving Goal",
            amount: Number(deposit.amount),
            date: new Date(deposit.createdAt).toLocaleDateString(),
            note: deposit.note || "",
            icon: "💰",
          }))
        );
        setTransactionError("");
      } catch (error) {
        setTransactionError(error.message);
      } finally {
        setLoadingTransactions(false);
      }
    };

    loadTransactions();
  }, [user]);


  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");

  const totalSaved = goals.reduce((sum, goal) => sum + goal.saved, 0);
  const totalTarget = goals.reduce((sum, goal) => sum + goal.target, 0);
  const completedGoals = goals.filter(
    (goal) => goal.saved >= goal.target
  ).length;

  
const addGoal = async (e) => {
  e.preventDefault();

  const amount = Number(targetAmount);
  const today = getTodayLocalDate();

  if (
    !goalName.trim() ||
    !targetAmount ||
    !deadline ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    setGoalError("Please fill in all fields with valid values.");
    return;
  }

  if (deadline < today) {
    setGoalError("Deadline cannot be in the past.");
    return;
  }

  setGoalLoading(true);
  setGoalError("");

  try {
    const newGoal = await createGoal({
      name: goalName.trim(),
      targetAmount: amount,
      deadline,
    });

    setGoals((previous) => [...previous, mapGoal(newGoal)]);

    setGoalName("");
    setTargetAmount("");
    setDeadline("");
    setShowGoalForm(false);
    setGoalError("");
  } catch (error) {
    setGoalError(error.message || "Failed to create saving goal.");
  } finally {
    setGoalLoading(false);
  }
};

  const handleDeposit = async (e) => {
    e.preventDefault();

    if (!depositGoalId || Number(depositAmount) <= 0) {
      setDepositError("Please enter a valid deposit amount.");
      return;
    }

    setDepositLoading(true);
    setDepositError("");

    try {
      const result = await createDeposit(depositGoalId, {
        amount: Number(depositAmount),
        note: depositNote.trim(),
      });

      const updatedGoal = mapGoal(result.goal);

      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === updatedGoal.id ? updatedGoal : goal
        )
      );

      setTransactions((previous) => [
        {
          id: result.deposit._id,
          name: goals.find((goal) => goal.id === depositGoalId)?.name || "Saving Deposit",
          amount: Number(result.deposit.amount),
          date: result.deposit.createdAt,
          type: "Deposit",
        },
        ...previous,
      ]);

      setDepositAmount("");
      setDepositNote("");
      setShowDepositForm(false);
      setDepositGoalId("");
    } catch (error) {
      setDepositError(error.message);
    } finally {
      setDepositLoading(false);
    }
  };

  const handleUpdateGoal = async (e) => {
    e.preventDefault();

    if (!editingGoal) return;

    if (
      !editGoalName.trim() ||
      Number(editTargetAmount) <= 0 ||
      !editDeadline
    ) {
      setEditGoalError("Please fill in all fields with valid values.");
      return;
    }

    if (Number(editTargetAmount) < editingGoal.saved) {
      setEditGoalError(
        "Target amount cannot be less than the amount already saved."
      );
      return;
    }

    setEditGoalLoading(true);
    setEditGoalError("");

    try {
      const updatedGoal = await updateGoal(editingGoal.id, {
        name: editGoalName.trim(),
        targetAmount: Number(editTargetAmount),
        deadline: editDeadline,
      });

      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === editingGoal.id ? mapGoal(updatedGoal) : goal
        )
      );

      setEditingGoal(null);
      setEditGoalName("");
      setEditTargetAmount("");
      setEditDeadline("");
    } catch (error) {
      setEditGoalError(error.message);
    } finally {
      setEditGoalLoading(false);
    }
  };

  const startEditingGoal = (goal) => {
    setEditingGoal(goal);
    setEditGoalName(goal.name);
    setEditTargetAmount(String(goal.target));
    setEditDeadline(
      goal.deadline === "Not set" ? "" : goal.deadline
    );
    setEditGoalError("");
  };

  const handleDeleteGoal = async (goalId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this saving goal?"
    );

    if (!confirmed) return;

    try {
      await deleteGoal(goalId);

      setGoals((previous) =>
        previous.filter((goal) => goal.id !== goalId)
      );
    } catch (error) {
      setGoalError(error.message);
    }
  };


  const navigation = [
    { name: "Dashboard", icon: "▦" },
    { name: "My Goals", icon: "◎" },
    { name: "Transactions", icon: "↔" },
  ];

  if (!user) {
    return <Auth onAuth={setUser} />;
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <h2>Save<span>Wise</span></h2>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""
                }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <h4>Need some help?</h4>
            <p>Learn how to manage your savings.</p>
            <button>Get Help</button>
          </div>

          <div className="profile">
            <div className="avatar">
              {user.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
            <div>
              <h4>{user.name}</h4>
              <p>Personal Account</p>
            </div>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">WELCOME BACK 👋</p>
            <h1>{activePage}</h1>
          </div>

          <div className="topbar-actions">
            <button className="notification">♧</button>
            <div className="topbar-avatar">
              {user.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <>
            <section className="dashboard-intro">
              <div>
                <h2>Let's build your future.</h2>
                <p>Track your savings and stay closer to your dreams.</p>
              </div>
              <button
                className="primary-button"
                onClick={() => setShowGoalForm(true)}
              >
                + Create New Goal
              </button>
            </section>

            <section className="stats-grid">
              <div className="stat-card main-stat">
                <div className="stat-top">
                  <span>Total Savings</span>
                  <span className="stat-icon">↗</span>
                </div>
                <h2>{formatMoney(totalSaved)}</h2>
                <p className="stat-note">Across all your saving goals</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Target</span>
                  <span className="stat-icon">◎</span>
                </div>
                <h2>{formatMoney(totalTarget)}</h2>
                <p className="stat-note">Your combined savings targets</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Active Goals</span>
                  <span className="stat-icon">🎯</span>
                </div>
                <h2>{goals.length}</h2>
                <p className="stat-note">Goals you're currently tracking</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Completed Goals</span>
                  <span className="stat-icon">✓</span>
                </div>
                <h2>{completedGoals}</h2>
                <p className="stat-note">Dreams you've achieved</p>
              </div>
            </section>

            <section className="content-grid">
              <div className="panel goals-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Your Saving Goals</h3>
                    <p>Keep moving towards your dreams.</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setActivePage("My Goals")}
                  >
                    View all →
                  </button>
                </div>

                <div className="goals-list">
                  {goals.slice(0, 3).map((goal) => {
                    const percentage = Math.min(
                      Math.round((goal.saved / goal.target) * 100),
                      100
                    );

                    return (
                      <div className="goal-item" key={goal.id}>
                        <div className="goal-icon">{goal.icon}</div>

                        <div className="goal-details">
                          <div className="goal-title-row">
                            <div>
                              <h4>{goal.name}</h4>
                              <p>{goal.category}</p>
                            </div>
                            <strong>{percentage}%</strong>
                          </div>

                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          <div className="goal-amounts">
                            <span>{formatMoney(goal.saved)}</span>
                            <span>of {formatMoney(goal.target)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="panel transactions-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Transactions</h3>
                    <p>Your latest savings activity.</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setActivePage("Transactions")}
                  >
                    View all →
                  </button>
                </div>


                <div className="transactions-list">
                  {loadingTransactions ? (
                    <p>Loading transactions...</p>
                  ) : transactionError ? (
                    <p className="auth-error">{transactionError}</p>
                  ) : transactions.length === 0 ? (
                    <p>No deposits yet. Start saving today!</p>
                  ) : (
                    transactions.slice(0, 5).map((transaction) => (
                      <div className="transaction-item" key={transaction.id}>
                        <div className="transaction-icon">
                          {transaction.icon}
                        </div>

                        <div className="transaction-details">
                          <h4>{transaction.name}</h4>
                          <p>{transaction.date}</p>
                          {transaction.note && <p>{transaction.note}</p>}
                        </div>

                        <strong>+{formatMoney(transaction.amount)}</strong>
                      </div>
                    ))
                  )}
                </div>

              </div>
            </section>
          </>
        )}


{selectedGoal && (
  <section className="panel page-panel standalone-goal-details">
    <div className="panel-heading">
      <div>
        <h2>Saving Goal Details</h2>
        <p>View and manage your selected saving goal.</p>
      </div>

      <button
        className="secondary-button"
        onClick={() => setSelectedGoal(null)}
      >
        ← Back to Goals
      </button>
    </div>

    <div className="goal-details">
      <div className="goal-card-icon">🎯</div>

      <h2>{selectedGoal.name}</h2>
      <p>Keep saving to reach your financial goal.</p>

      <div className="goal-details-progress">
        <div className="goal-details-progress-heading">
          <span>Saving Progress</span>
          <strong>
            {selectedGoal.target > 0
              ? Math.min(
                  100,
                  Math.round(
                    (selectedGoal.saved / selectedGoal.target) * 100
                  )
                )
              : 0}% Complete
          </strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${
                selectedGoal.target > 0
                  ? Math.min(
                      100,
                      (selectedGoal.saved / selectedGoal.target) * 100
                    )
                  : 0
              }%`,
            }}
          />
        </div>
      </div>

      <div className="goal-details-stats">
        <div className="goal-detail-stat saved-stat">
          <span>Total Saved</span>
          <h3>{Number(selectedGoal.saved).toLocaleString()} RWF</h3>
        </div>

        <div className="goal-detail-stat">
          <span>Target Amount</span>
          <h3>{Number(selectedGoal.target).toLocaleString()} RWF</h3>
        </div>

        <div className="goal-detail-stat remaining-stat">
          <span>Remaining Amount</span>
          <h3>
            {Math.max(
              0,
              Number(selectedGoal.target) - Number(selectedGoal.saved)
            ).toLocaleString()} RWF
          </h3>
        </div>
      </div>

      <div className="goal-details-deadline">
        <span>📅 Deadline</span>
        <strong>{selectedGoal.deadline || "No deadline set"}</strong>
      </div>
    </div>
  </section>
)}



        {activePage === "My Goals" && !selectedGoal && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>All Saving Goals</h3>
                <p>Manage and track your financial goals.</p>
              </div>
              <button
                className="primary-button"
                onClick={() => setShowGoalForm(true)}
              >
                + Create Goal
              </button>
            </div>

            <div className="all-goals-grid">
              {goals.map((goal) => {
                const percentage = Math.min(
                  Math.round((goal.saved / goal.target) * 100),
                  100
                );

                return (
                  <div className="goal-card" key={goal.id}>
                    <div className="goal-card-icon">{goal.icon}</div>
                    <h3>{goal.name}</h3>
                    <p>{goal.category}</p>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="goal-amounts">
                      <span>{formatMoney(goal.saved)}</span>
                      <span>{percentage}%</span>
                    </div>
                    <p className="target-text">
                      Target: {formatMoney(goal.target)}
                    </p>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => setSelectedGoal(goal)}
                    >
                      View Details →
                    </button>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => startEditingGoal(goal)}
                    >
                      Edit Goal
                    </button>
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDeleteGoal(goal.id)}
                    >
                      Delete Goal
                    </button>
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => {
                        setDepositGoalId(goal.id);
                        setDepositError("");
                        setShowDepositForm(true);
                      }}
                      disabled={goal.saved >= goal.target}
                    >
                      Add Deposit
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}


        {activePage === "Transactions" && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>Transaction History</h3>
                <p>Review all your saving deposits.</p>
              </div>
            </div>

            {loadingTransactions ? (
              <p>Loading transactions...</p>
            ) : transactionError ? (
              <p className="auth-error">{transactionError}</p>
            ) : transactions.length === 0 ? (
              <p>No deposits yet. Start saving today!</p>
            ) : (
              <div className="transactions-list">
                {transactions.map((transaction) => (
                  <div className="transaction-item" key={transaction.id}>
                    <div className="transaction-icon">
                      {transaction.icon}
                    </div>

                    <div className="transaction-details">
                      <h4>{transaction.name}</h4>
                      <p>{transaction.date}</p>
                      {transaction.note && <p>{transaction.note}</p>}
                    </div>

                    <strong>+{formatMoney(transaction.amount)}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

      </main>

{showGoalForm && (
  <div className="modal-overlay">
    <form className="goal-form" onSubmit={addGoal}>
      <button
        type="button"
        className="modal-close"
        onClick={() => {
          setShowGoalForm(false);
          setGoalError("");
        }}
      >
        ×
      </button>

      <h2>Create a Saving Goal</h2>
      <p>Give your next dream a name and a target.</p>

      {goalError && (
        <div className="auth-error" role="alert">
          {goalError}
        </div>
      )}

      <label htmlFor="goal-name">Goal Name</label>
      <input
        id="goal-name"
        type="text"
        placeholder="e.g. Buy a new laptop"
        value={goalName}
        onChange={(e) => setGoalName(e.target.value)}
        required
      />

      <label htmlFor="target-amount">Target Amount (RWF)</label>
      <input
        id="target-amount"
        type="number"
        min="1"
        placeholder="e.g. 500000"
        value={targetAmount}
        onChange={(e) => setTargetAmount(e.target.value)}
        required
      />

      <label htmlFor="goal-deadline">Deadline</label>
      <input
  id="goal-deadline"
  type="date"
  value={deadline}
  onChange={(e) => setDeadline(e.target.value)}
  min={getTodayLocalDate()}
  required
/>
      <button
        type="submit"
        className="primary-button"
        disabled={goalLoading}
      >
        {goalLoading ? "Creating..." : "Create Goal"}
      </button>
    </form>
  </div>
)}



      {editingGoal && (
        <div className="modal-overlay">
          <form className="goal-form" onSubmit={handleUpdateGoal}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setEditingGoal(null)}
            >
              ×
            </button>

            <h2>Edit Saving Goal</h2>
            <p>Update your saving goal details.</p>

            {editGoalError && (
              <div className="auth-error" role="alert">
                {editGoalError}
              </div>
            )}

            <label>Goal Name</label>
            <input
              type="text"
              placeholder="Enter goal name"
              value={editGoalName}
              onChange={(e) => setEditGoalName(e.target.value)}
              required
            />

            <label>Target Amount (RWF)</label>
            <input
              type="number"
              min={editingGoal.saved}
              value={editTargetAmount}
              onChange={(e) => setEditTargetAmount(e.target.value)}
              required
            />

            <label>Deadline</label>
            <input
              type="date"
              value={editDeadline}
              onChange={(e) => setEditDeadline(e.target.value)}
              required
            />

            <button
              type="submit"
              className="primary-button"
              disabled={editGoalLoading}
            >
              {editGoalLoading ? "Updating..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}


      {showDepositForm && (
        <div className="modal-overlay">
          <form className="goal-form" onSubmit={handleDeposit}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowDepositForm(false)}
            >
              ×
            </button>

            <h2>Add Deposit</h2>

            <p>
              Deposit into{" "}
              {goals.find((goal) => goal.id === depositGoalId)?.name}
            </p>

            {depositError && (
              <div className="auth-error" role="alert">
                {depositError}
              </div>
            )}

            <label>Amount (RWF)</label>
            <input
              type="number"
              min="1"
              max={
                goals.find((goal) => goal.id === depositGoalId)
                  ? goals.find((goal) => goal.id === depositGoalId).target -
                  goals.find((goal) => goal.id === depositGoalId).saved
                  : undefined
              }
              placeholder="Enter amount"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              required
            />

            <label>Note (optional)</label>
            <input
              type="text"
              placeholder="e.g. Monthly savings"
              value={depositNote}
              onChange={(e) => setDepositNote(e.target.value)}
            />

            <button
              type="submit"
              className="primary-button"
              disabled={depositLoading}
            >
              {depositLoading ? "Saving..." : "Save Deposit"}
            </button>
          </form>
        </div>
      )}

    </div>
  );
}

export default App;

