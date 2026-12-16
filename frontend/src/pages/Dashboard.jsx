
import { Link } from "react-router-dom";
import { useApp, formatMoney } from "../context/AppContext";

function Dashboard() {
  const {
    user,
    goals,
    transactions,
    loadingGoals,
    loadingTransactions,
    goalError,
    transactionError,
    totalSaved,
    totalTarget,
    completedGoals,
    setShowGoalForm,
    setShowDepositForm,
    setDepositGoalId,
    setSelectedGoal,
  } = useApp();

  const progress =
    totalTarget > 0
      ? Math.min((totalSaved / totalTarget) * 100, 100)
      : 0;

  return (
    <section className="dashboard-page">
      <div className="dashboard-intro">
        <div>
          <h1>Dashboard</h1>
          <p>Here is an overview of your savings progress.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setShowGoalForm(true)}
        >
          + Create Goal
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card main-stat">
          <p>Total Savings</p>
          <h2>{formatMoney(totalSaved)}</h2>
          <span>Your total saved amount</span>
        </div>

        <div className="stat-card">
          <p>Total Target</p>
          <h2>{formatMoney(totalTarget)}</h2>
          <span>Across all your goals</span>
        </div>

        <div className="stat-card">
          <p>Active Goals</p>
          <h2>{goals.length - completedGoals}</h2>
          <span>Goals still in progress</span>
        </div>

        <div className="stat-card">
          <p>Completed Goals</p>
          <h2>{completedGoals}</h2>
          <span>Goals successfully reached</span>
        </div>
      </div>

      <div className="content-grid">
        <div className="panel">
          <div className="panel-heading">
            <h3>My Saving Goals</h3>
            <Link to="/goals">View all</Link>
          </div>

          {loadingGoals ? (
            <p>Loading goals...</p>
          ) : goalError ? (
            <p className="auth-error">{goalError}</p>
          ) : goals.length === 0 ? (
            <div className="empty-state">
              <p>You haven't created any saving goals yet.</p>
              <button
                className="primary-btn"
                onClick={() => setShowGoalForm(true)}
              >
                Create your first goal
              </button>
            </div>
          ) : (
            <div className="goals-list">
              {goals.slice(0, 5).map((goal) => {
                const goalProgress =
                  goal.target > 0
                    ? Math.min((goal.saved / goal.target) * 100, 100)
                    : 0;

                return (
                  <div className="goal-item" key={goal.id}>
                    <div className="goal-details">
                      <div className="goal-title-row">
                        <h4>{goal.icon} {goal.name}</h4>
                        <span>{goalProgress.toFixed(0)}%</span>
                      </div>

                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${goalProgress}%` }}
                        />
                      </div>

                      <div className="goal-amounts">
                        <span>{formatMoney(goal.saved)}</span>
                        <span>{formatMoney(goal.target)}</span>
                      </div>
                    </div>

                    <button
                      className="secondary-btn"
                      onClick={() => {
                        setSelectedGoal(goal);
                        window.location.href = "/goals";
                      }}
                    >
                      View
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <h3>Recent Transactions</h3>
            <Link to="/transactions">View all</Link>
          </div>

          {loadingTransactions ? (
            <p>Loading transactions...</p>
          ) : transactionError ? (
            <p className="auth-error">{transactionError}</p>
          ) : transactions.length === 0 ? (
            <p>No deposits yet. Start saving today!</p>
          ) : (
            <div className="transactions-list">
              {transactions.slice(0, 5).map((transaction) => (
                <div className="transaction-item" key={transaction.id}>
                  <div className="transaction-icon">
                    {transaction.icon}
                  </div>

                  <div className="transaction-details">
                    <strong>{transaction.name}</strong>
                    <p>{transaction.date}</p>
                  </div>

                  <strong>+{formatMoney(transaction.amount)}</strong>
                </div>
              ))}
            </div>
          )}

          <button
            className="primary-btn"
            onClick={() => setShowDepositForm(true)}
          >
            + Add Deposit
          </button>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
