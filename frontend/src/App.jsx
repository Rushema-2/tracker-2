
import { Routes, Route, Navigate } from "react-router-dom";

import Auth from "./components/Auth";
import AppLayout from "./components/AppLayout";

import Dashboard from "./pages/Dashboard";
import Goals from "./pages/Goals";
import Transactions from "./pages/Transactions";

import { AppProvider, useApp } from "./context/AppContext";

function AppRoutes() {
  const { user, setUser } = useApp();

  if (!user) {
    return <Auth onAuth={setUser} />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

export default App;
