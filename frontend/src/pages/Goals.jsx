
import { useApp, formatMoney } from "../context/AppContext";

function Goals() {
  const {
    goals,
    loadingGoals,
    goalError,
    selectedGoal,
    setSelectedGoal,
    setShowGoalForm,
    setShowDepositForm,
    setDepositGoalId,
    startEditingGoal,
    handleDeleteGoal,
  } = useApp();

  if (selectedGoal) {
    const progress =
      selectedGoal.target > 0
        ? Math.min(
            (selectedGoal.saved / selectedGoal.target) * 100,
            100
          )
        : 0;

    const remaining = Math.max(
      selectedGoal.target - selectedGoal.saved,
      0
    );

    return (
      <section className="page-panel">
        <button
          className="secondary-btn"
          onClick={() => setSelectedGoal(null)}
        >
          ← Back to Goals
        </button>

        <div className="standalone-goal-details">
          <div className="goal-card-icon">{selectedGoal.icon}</div>

          <h1>{selectedGoal.name}</h1>
          <p>Keep saving to reach your financial goal.</p>

          <h2>{progress.toFixed(0)}% Complete</h2>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="goal-details-progress">
            <span>{formatMoney(selectedGoal.saved)}</span>
            <span>{formatMoney(selectedGoal.target)}</span>
          </div>

          <div className="goal-details-stats">
            <div className="goal-detail-stat">
              <p>Total Saved</p>
              <h3>{formatMoney(selectedGoal.saved)}</h3>
            </div>

            <div className="goal-detail-stat">
              <p>Target Amount</p>
              <h3>{formatMoney(selectedGoal.target)}</h3>
            </div>

            <div className="goal-detail-stat">
              <p>Remaining Amount</p>
              <h3>{formatMoney(remaining)}</h3>
            </div>
          </div>

          <div className="goal-details-deadline">
            <strong>Deadline:</strong> {selectedGoal.deadline}
          </div>

          {progress >= 100 ? (
            <h3>🎉 Congratulations! Goal completed.</h3>
          ) : (
            <button
              className="primary-btn"
              onClick={() => {
                setDepositGoalId(selectedGoal.id);
                setShowDepositForm(true);
              }}
            >
              + Add Deposit
            </button>
          )}

          <button
            className="secondary-btn"
            onClick={() => startEditingGoal(selectedGoal)}
          >
            Edit Goal
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="page-panel">
      <div className="panel-heading">
        <div>
          <h2>My Saving Goals</h2>
          <p>Track and manage your financial goals.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setShowGoalForm(true)}
        >
          + Create Goal
        </button>
      </div>

      {loadingGoals ? (
        <p>Loading your goals...</p>
      ) : goalError ? (
        <p className="auth-error">{goalError}</p>
      ) : goals.length === 0 ? (
        <div className="empty-state">
          <h3>No Saving Goals Yet</h3>
          <p>Create your first goal and start saving today.</p>

          <button
            className="primary-btn"
            onClick={() => setShowGoalForm(true)}
          >
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="all-goals-grid">
          {goals.map((goal) => {
            const progress =
              goal.target > 0
                ? Math.min((goal.saved / goal.target) * 100, 100)
                : 0;

            const completed = progress >= 100;

            return (
              <div className="goal-card" key={goal.id}>
                <div className="goal-card-icon">{goal.icon}</div>

                <h3>{goal.name}</h3>
                <p>{goal.category}</p>

                <div className="goal-title-row">
                  <strong>{progress.toFixed(0)}%</strong>
                  {completed && <span>Completed</span>}
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="goal-amounts">
                  <span>{formatMoney(goal.saved)}</span>
                  <span>{formatMoney(goal.target)}</span>
                </div>

                <p>Deadline: {goal.deadline}</p>

                <div className="goal-actions">
                  <button
                    className="secondary-btn"
                    onClick={() => setSelectedGoal(goal)}
                  >
                    View Details
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() => startEditingGoal(goal)}
                  >
                    Edit
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() => handleDeleteGoal(goal.id)}
                  >
                    Delete
                  </button>

                  {!completed && (
                    <button
                      className="primary-btn"
                      onClick={() => {
                        setDepositGoalId(goal.id);
                        setShowDepositForm(true);
                      }}
                    >
                      + Deposit
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Goals;
