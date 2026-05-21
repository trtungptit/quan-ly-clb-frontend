import { useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { clubLeaderMenuData } from "../../data/clubLeaderMenuData";
import { useAuth } from "../../context/AuthContext";

function ClubLeaderSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon">❤️</div>
        <div>
          <h2>TRƯỞNG</h2>
          <h1>CLB</h1>
        </div>
      </div>

      <nav className="sidebar__menu">
        {clubLeaderMenuData.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          return (
            <div
              key={item.path}
              className={`sidebar__item ${isActive ? "active" : ""}`}
              onClick={() => item.path && navigate(item.path)}
            >
              <Icon size={18} strokeWidth={2} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      <button className="sidebar__logout" onClick={handleLogout}>
        <LogOut size={16} strokeWidth={2} style={{ marginRight: "6px" }} />
        Đăng xuất
      </button>
    </aside>
  );
}

export default ClubLeaderSidebar;
