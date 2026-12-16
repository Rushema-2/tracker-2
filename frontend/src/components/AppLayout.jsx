import AppModals from "./AppModals";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import "./../App.css";

function AppLayout() {
  const { user, handleLogout } = useApp();
  const navigate = useNavigate();

  const logout = () => {
    handleLogout();
    navigate("/");
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">💰</span>
          <h2>SaveWise</h2>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="navigation">
          <NavLink to="/" end className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }>
            <span className="nav-icon">📊</span>
            Dashboard
          </NavLink>

          <NavLink to="/goals" className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }>
            <span className="nav-icon">🎯</span>
            My Goals
          </NavLink>

          <NavLink to="/transactions" className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }>
            <span className="nav-icon">💳</span>
            Transactions
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{initials}</div>
            <div>
              <strong>{user?.name || "User"}</strong>
              <p>Account</p>
            </div>
          </div>

          <button className="nav-item" onClick={logout}>
            <span className="nav-icon">🚪</span>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="welcome-text">
            <h2>Welcome back, {user?.name?.split(" ")[0] || "User"}!</h2>
            <p>Manage your savings and reach your goals.</p>
          </div>

          <div className="topbar-actions">
            <div className="topbar-avatar">{initials}</div>
          </div>
        </header>

        <Outlet />
      </main>
<AppModals />
    </div>
  );
}

export default AppLayout;
