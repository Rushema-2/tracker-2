
import { createContext, useContext, useEffect, useState, } from "react";

import { getGoals, createGoal, updateGoal, deleteGoal, createDeposit, getAllDeposits, } from "../services/api";

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export function formatMoney(amount) {
  return new Intl.NumberFormat("en-RW").format(amount) + " RWF";
}

export function getTodayLocalDate() {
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

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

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
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setGoals([]);
    setTransactions([]);
    setSelectedGoal(null);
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
            goalId: deposit.goal?._id || deposit.goal || "",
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

  const totalSaved = goals.reduce(
    (sum, goal) => sum + goal.saved,
    0
  );

  const totalTarget = goals.reduce(
    (sum, goal) => sum + goal.target,
    0
  );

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
          goalId: depositGoalId,
          name:
            goals.find((goal) => goal.id === depositGoalId)?.name ||
            "Saving Deposit",
          amount: Number(result.deposit.amount),
          date: new Date(result.deposit.createdAt).toLocaleDateString(),
          note: result.deposit.note || "",
          icon: "💰",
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

      const mappedGoal = mapGoal(updatedGoal);

      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === editingGoal.id ? mappedGoal : goal
        )
      );

      setSelectedGoal((previous) =>
        previous?.id === mappedGoal.id ? mappedGoal : previous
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

      setSelectedGoal((previous) =>
        previous?.id === goalId ? null : previous
      );

      setTransactions((previous) =>
        previous.filter((transaction) => transaction.goalId !== goalId)
      );
    } catch (error) {
      setGoalError(error.message);
    }
  };

  const value = {
    user,
    setUser,
    handleLogout,

    goals,
    setGoals,
    selectedGoal,
    setSelectedGoal,
    loadingGoals,
    goalError,
    setGoalError,
    goalLoading,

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

    deadline,
    setDeadline,
    transactions,
    loadingTransactions,
    transactionError,

    depositGoalId,
    setDepositGoalId,
    depositAmount,
    setDepositAmount,
    depositNote,
    setDepositNote,
    depositError,
    setDepositError,
    depositLoading,
    showDepositForm,
    setShowDepositForm,

    showGoalForm,
    setShowGoalForm,
    goalName,
    setGoalName,
    targetAmount,
    setTargetAmount,

    totalSaved,
    totalTarget,
    completedGoals,

    addGoal,
    handleDeposit,
    handleUpdateGoal,
    startEditingGoal,
    handleDeleteGoal,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}
