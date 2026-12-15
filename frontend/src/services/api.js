
const API_URL = "https://tracker-2-b0ec.onrender.com/api";

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(
      `Server returned an invalid response (HTTP ${response.status}). Check your Render backend.`
    );
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed: ${response.status}`);
  }

  return data;
};

// Authentication
export const registerUser = (userData) => {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

export const loginUser = (credentials) => {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

// Goals
export const getGoals = () => apiRequest("/goals");

export const createGoal = (goalData) => {
  return apiRequest("/goals", {
    method: "POST",
    body: JSON.stringify(goalData),
  });
};

export const updateGoal = (goalId, goalData) => {
  return apiRequest(`/goals/${goalId}`, {
    method: "PUT",
    body: JSON.stringify(goalData),
  });
};

export const deleteGoal = (goalId) => {
  return apiRequest(`/goals/${goalId}`, {
    method: "DELETE",
  });
};

// Deposits
export const getAllDeposits = () => apiRequest("/deposits");

export const createDeposit = (goalId, depositData) => {
  return apiRequest(`/deposits/${goalId}`, {
    method: "POST",
    body: JSON.stringify(depositData),
  });
};
