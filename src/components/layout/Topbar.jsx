import { Bell, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import { getMemberByIdAsync } from "../../services/memberService";
import { getGroups, getDepartments } from "../../services/unitService";
import { getNotifications } from "../../services/notificationService";
import {
  connectNotificationSocket,
  disconnectNotificationSocket,
  addNotificationListener,
  removeNotificationListener
} from "../../services/webSocketNotificationService";
import "./topbar.css";

function Topbar() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [displayName, setDisplayName] = useState("Người dùng");
  const [roleLabel, setRoleLabel] = useState("Người dùng");
  const [unreadCount, setUnreadCount] = useState(0);
  
  useEffect(() => {
    const fetchUserInfo = async () => {
      if (!currentUser) return;
      
      // 1. Get displayName
      if (currentUser.memberId) {
        try {
          const member = await getMemberByIdAsync(currentUser.memberId);
          if (member && member.fullName) {
            setDisplayName(member.fullName);
          } else {
            setDisplayName(currentUser.fullName || currentUser.username || "Người dùng");
          }
        } catch (err) {
          console.error("Lỗi lấy thông tin thành viên Topbar", err);
          setDisplayName(currentUser.fullName || currentUser.username || "Người dùng");
        }
      } else {
        setDisplayName(currentUser.fullName || currentUser.username || "Người dùng");
      }

      // 2. Get roleLabel
      const role = currentUser.role;
      if (role === "member") {
        setRoleLabel("Thành viên");
      } else if (role === "group_leader" || role === "group_deputy") {
        try {
          const groups = await getGroups();
          const managedId = currentUser.managedUnitId || currentUser.unitId;
          const groupObj = groups.find(g => String(g.groupId || g.id) === String(managedId));
          const groupName = groupObj ? (groupObj.groupName || groupObj.name) : "Nhóm";
          setRoleLabel(role === "group_leader" ? `Trưởng nhóm ${groupName}` : `Phó nhóm ${groupName}`);
        } catch {
          setRoleLabel(role === "group_leader" ? "Trưởng nhóm" : "Phó nhóm");
        }
      } else if (role === "department_leader" || role === "department_deputy") {
        try {
          const depts = await getDepartments();
          const managedId = currentUser.managedUnitId || currentUser.unitId;
          const deptObj = depts.find(d => String(d.departmentId || d.id) === String(managedId));
          const deptName = deptObj ? (deptObj.departmentName || deptObj.name) : "Ban";
          setRoleLabel(role === "department_leader" ? `Trưởng ban ${deptName}` : `Phó ban ${deptName}`);
        } catch {
          setRoleLabel(role === "department_leader" ? "Trưởng ban" : "Phó ban");
        }
      } else if (role === "club_leader") {
        setRoleLabel("Trưởng câu lạc bộ");
      } else if (role === "admin") {
        setRoleLabel("Quản trị viên");
      } else {
        setRoleLabel(role);
      }
    };

    fetchUserInfo();
  }, [currentUser]);

  // WebSocket notifications integration
  useEffect(() => {
    if (!currentUser?.memberId) {
      disconnectNotificationSocket();
      setUnreadCount(0);
      return;
    }

    const fetchUnreadCount = async () => {
      try {
        const list = await getNotifications(currentUser.memberId);
        const unread = list.filter(n => {
          const isRead = n.isRead ?? n.read ?? false;
          return !isRead;
        }).length;
        setUnreadCount(unread);
      } catch (err) {
        console.error("Lỗi lấy số thông báo chưa đọc:", err);
      }
    };

    fetchUnreadCount();

    // Connect WebSocket
    connectNotificationSocket(currentUser.memberId);

    const handleNewNotification = () => {
      setUnreadCount(prev => prev + 1);
    };

    addNotificationListener(handleNewNotification);

    return () => {
      removeNotificationListener(handleNewNotification);
    };
  }, [currentUser?.memberId]);

  // 3. Navigation Logic
  const handleNotificationClick = () => {
    if (!currentUser) return;
    const role = currentUser.role;
    
    if (role === "member") {
      navigate("/member/notification");
    } else if (["group_leader", "group_deputy", "department_leader", "department_deputy"].includes(role)) {
      navigate("/manager/notifications");
    } else if (role === "club_leader") {
      navigate("/club/notifications");
    } else if (role === "admin") {
      navigate("/admin/dashboard");
    }
  };

  const handleProfileClick = () => {
    if (!currentUser) return;
    const role = currentUser.role;
    
    if (role === "member") {
      navigate("/member/profile");
    } else if (["group_leader", "group_deputy", "department_leader", "department_deputy"].includes(role)) {
      navigate("/manager/profile");
    } else if (role === "club_leader") {
      navigate("/club/profile");
    } else if (role === "admin") {
      navigate("/admin/dashboard");
    }
  };

  const isMember = currentUser?.role === "member";
  const initial = displayName ? displayName.charAt(0).toUpperCase() : "U";

  return (
    <header className="topbar">
      <div className="topbar__left"></div>

      <div className="topbar__actions">
        <button
          type="button"
          className="topbar__icon-btn"
          onClick={handleNotificationClick}
        >
          <Bell size={20} />
          {unreadCount > 0 && <span className="topbar__badge">{unreadCount}</span>}
        </button>

        {isMember && (
          <button
            type="button"
            className="topbar__icon-btn"
            onClick={() => navigate("/member/message")}
          >
            <Mail size={20} />
          </button>
        )}

        <div className="topbar__profile" onClick={handleProfileClick} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "36px",
            height: "36px",
            borderRadius: "50%",
            backgroundColor: "#d81b60",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            fontWeight: "bold",
          }}>
            {initial}
          </div>
          <div>
            <h4>{displayName}</h4>
            <p>{roleLabel}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
