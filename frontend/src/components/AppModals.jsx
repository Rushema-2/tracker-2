
import { useApp, formatMoney, getTodayLocalDate } from "../context/AppContext";

function AppModals() {
  const {
    goals,

    showGoalForm,
    setShowGoalForm,
    goalName,
    setGoalName,
    targetAmount,
    setTargetAmount,
    deadline,
    setDeadline,
    goalError,
    setGoalError,
    goalLoading,
    addGoal,

    editingGoal,
    setEditingGoal,
    editGoalName,
    setEditGoalName,
    editTargetAmount,
    setEditTargetAmount,
    editDeadline,
    setEditDeadline,
    editGoalError,
    setEditGoalError,
    editGoalLoading,
    handleUpdateGoal,

    showDepositForm,
    setShowDepositForm,
    depositGoalId,
    setDepositGoalId,
    depositAmount,
    setDepositAmount,
    depositNote,
    setDepositNote,
    depositError,
    setDepositError,
    depositLoading,
    handleDeposit,
  } = useApp();

  const selectedDepositGoal = goals.find(
    (goal) => goal.id === depositGoalId
  );

  const remainingAmount = selectedDepositGoal
    ? Math.max(
        selectedDepositGoal.target - selectedDepositGoal.saved,
        0
      )
    : 0;

  return (
    <>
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

            <h2>Create Saving Goal</h2>
            <p>Create a new target for your savings.</p>

            {goalError && (
              <p className="auth-error">{goalError}</p>
            )}

            <label>Goal Name</label>
            <input
              type="text"
              placeholder="e.g. Buy a Laptop"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              required
            />

            <label>Target Amount (RWF)</label>
            <input
              type="number"
              min="1"
              placeholder="Enter target amount"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              required
            />

            <label>Deadline</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              min={getTodayLocalDate()}
              required
            />

            <button
              type="submit"
              className="primary-btn"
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
              onClick={() => {
                setEditingGoal(null);
                setEditGoalError("");
              }}
            >
              ×
            </button>

            <h2>Edit Saving Goal</h2>
            <p>Update your saving goal information.</p>

            {editGoalError && (
              <p className="auth-error">{editGoalError}</p>
            )}

            <label>Goal Name</label>
            <input
              type="text"
              value={editGoalName}
              onChange={(e) => setEditGoalName(e.target.value)}
              required
            />

            <label>Target Amount (RWF)</label>
            <input
              type="number"
              min="1"
              value={editTargetAmount}
              onChange={(e) => setEditTargetAmount(e.target.value)}
              required
            />

            <label>Deadline</label>
            <input
              type="date"
              value={editDeadline}
              onChange={(e) => setEditDeadline(e.target.value)}
              min={getTodayLocalDate()}
              required
            />

            <button
              type="submit"
              className="primary-btn"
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
              onClick={() => {
                setShowDepositForm(false);
                setDepositError("");
                setDepositAmount("");
                setDepositNote("");
                setDepositGoalId("");
              }}
            >
              ×
            </button>

            <h2>Add Saving Deposit</h2>
            <p>Record money added to your saving goal.</p>

            {depositError && (
              <p className="auth-error">{depositError}</p>
            )}

            <label>Select Saving Goal</label>
            <select
              value={depositGoalId}
              onChange={(e) => setDepositGoalId(e.target.value)}
              required
            >
              <option value="">Choose a goal</option>
              {goals
                .filter((goal) => goal.saved < goal.target)
                .map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.name}
                  </option>
                ))}
            </select>

            {selectedDepositGoal && (
              <p>
                Remaining: {formatMoney(remainingAmount)}
              </p>
            )}

            <label>Deposit Amount (RWF)</label>
            <input
              type="number"
              min="1"
              max={remainingAmount || undefined}
              placeholder="Enter deposit amount"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              required
            />

            <label>Note (Optional)</label>
            <textarea
              placeholder="Add a note about this deposit"
              value={depositNote}
              onChange={(e) => setDepositNote(e.target.value)}
            />

            <button
              type="submit"
              className="primary-btn"
              disabled={
                depositLoading ||
                !selectedDepositGoal ||
                Number(depositAmount) <= 0 ||
                Number(depositAmount) > remainingAmount
              }
            >
              {depositLoading ? "Saving..." : "Add Deposit"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default AppModals;
