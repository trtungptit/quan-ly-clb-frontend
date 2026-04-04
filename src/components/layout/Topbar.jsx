import { Bell, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./topbar.css";

function Topbar() {
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <div className="topbar__left"></div>

      <div className="topbar__actions">
        <button
          type="button"
          className="topbar__icon-btn"
          onClick={() => navigate("/member/notification")}
        >
          <Bell size={20} />
        </button>

        <button
          type="button"
          className="topbar__icon-btn"
          onClick={() => navigate("/member/message")}
        >
          <Mail size={20} />
        </button>

        <div className="topbar__profile">
          <div>
            <h4>Nguyễn Thị Minh Anh</h4>
            <p>Công nghệ thông tin</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
