import { useLocation, useNavigate } from "react-router-dom";
import { managerMenuData } from "../../data/managerMenuData";
import { useAuth } from "../../context/AuthContext";

function ManagerSidebar() {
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
          <h2>QUẢN LÝ</h2>
          <h1>CLB</h1>
        </div>
      </div>

      <nav className="sidebar__menu">
        {managerMenuData.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);

          return (
            <div
              key={item.id}
              className={`sidebar__item ${isActive ? "active" : ""}`}
              onClick={() => item.path && navigate(item.path)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      <button className="sidebar__logout" onClick={handleLogout}>
        Đăng xuất
      </button>
    </aside>
  );
}

export default ManagerSidebar;
