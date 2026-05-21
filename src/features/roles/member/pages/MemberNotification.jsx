import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import NotificationList from "../../../../components/common/NotificationList";
import {
  getMyNotifications,
  markNotificationAsRead,
  createNotification
} from "../../../../services/notificationService";
import { getUnitRegistrationsByMember } from "../../../../services/unitRegistrationService";
import { getAccounts } from "../../../../services/accountService";
import { addNotificationListener, removeNotificationListener } from "../../../../services/webSocketNotificationService";
import "../styles/member-activity-management.css";

function MemberNotification() {
  const { currentUser } = useAuth();
  const memberId = currentUser?.memberId;

  const [activeTab, setActiveTab] = useState("inbox");
  const [notifications, setNotifications] = useState([]);
  
  // Data for sending
  const [myUnits, setMyUnits] = useState([]); // Chứa { unitId, unitType }
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [receiverGroup, setReceiverGroup] = useState(""); // "my_group", "my_dept", "all_managers"

  const refreshNotifications = async () => {
    if (memberId) {
      try {
        const list = await getMyNotifications(memberId);
        setNotifications(list);
      } catch (err) {
        console.error("Lỗi tải thông báo", err);
      }
    }
  };

  const loadBackendData = async () => {
    if (!memberId) return;
    try {
      setLoading(true);
      setError("");

      const [unitRegsData, accountsData] = await Promise.all([
        getUnitRegistrationsByMember(memberId),
        getAccounts()
      ]);

      const approvedUnits = unitRegsData
        .filter(r => r.status === "approved")
        .map(r => ({ unitId: r.unitId, unitType: r.unitType || (String(r.unitId).startsWith("g") ? "group" : "department") }));

      setMyUnits(approvedUnits);
      setAccounts(accountsData);
    } catch (err) {
      console.error("Lỗi tải thông tin liên kết", err);
      setError("Không thể tải cấu hình người nhận từ máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshNotifications();
    loadBackendData();

    const handleNewRealtimeNotification = (newNotif) => {
      const notificationReceiverId = newNotif.notificationReceiverId || newNotif.receiverId || newNotif.id;
      const notificationId = newNotif.notificationId || newNotif.notification?.notificationId || newNotif.id;
      const title = newNotif.title || "Thông báo";
      const content = newNotif.content || newNotif.message || "";
      const isRead = newNotif.isRead ?? newNotif.read ?? false;
      const createdAt = newNotif.createdAt || newNotif.createdDate;

      const mapped = {
        ...newNotif,
        id: notificationReceiverId || notificationId,
        notificationId,
        notificationReceiverId,
        title,
        content,
        isRead,
        createdAt,
        readStatus: isRead ? "read" : "unread"
      };
      setNotifications((prev) => {
        const idToCheck = mapped.notificationReceiverId || mapped.id || mapped.notificationId;
        if (prev.some((n) => String(n.notificationReceiverId || n.id || n.notificationId) === String(idToCheck))) {
          return prev;
        }
        return [mapped, ...prev];
      });
    };

    addNotificationListener(handleNewRealtimeNotification);

    return () => {
      removeNotificationListener(handleNewRealtimeNotification);
    };
  }, [memberId]);

  const handleMarkAsRead = async (notificationOrId) => {
    if (!memberId) return;
    if (!notificationOrId) {
      console.error("Missing notification id/object", { notificationOrId });
      return;
    }
    try {
      await markNotificationAsRead(notificationOrId, memberId);
      await refreshNotifications();
    } catch (err) {
      console.error("Đánh dấu đã đọc thất bại", err);
    }
  };

  const getReceiverMemberIds = () => {
    let targetMemberIds = [];

    const getMyGroupManagerMemberIds = () => {
      const myGroupIds = myUnits.filter(u => u.unitType === "group").map(u => String(u.unitId));
      if (myGroupIds.length === 0) return [];
      
      return accounts
        .filter(u => {
          const uRole = String(u.role).toLowerCase();
          return (uRole === "group_leader" || uRole === "group_deputy") &&
                 myGroupIds.includes(String(u.managedUnitId || u.unitId)) &&
                 u.memberId && u.memberId !== memberId &&
                 String(u.status).toLowerCase() === "active";
        })
        .map(u => u.memberId);
    };

    const getMyDeptManagerMemberIds = () => {
      const myDeptIds = myUnits.filter(u => u.unitType === "department" || u.unitType === "ban").map(u => String(u.unitId));
      if (myDeptIds.length === 0) return [];

      return accounts
        .filter(u => {
          const uRole = String(u.role).toLowerCase();
          return (uRole === "department_leader" || uRole === "department_deputy") &&
                 myDeptIds.includes(String(u.managedUnitId || u.unitId)) &&
                 u.memberId && u.memberId !== memberId &&
                 String(u.status).toLowerCase() === "active";
        })
        .map(u => u.memberId);
    };

    if (activeTab === "to_manager") {
      if (receiverGroup === "my_group") {
        targetMemberIds = getMyGroupManagerMemberIds();
      } else if (receiverGroup === "my_dept") {
        targetMemberIds = getMyDeptManagerMemberIds();
      } else if (receiverGroup === "all_managers") {
        targetMemberIds = [...new Set([...getMyGroupManagerMemberIds(), ...getMyDeptManagerMemberIds()])];
      }
    } else if (activeTab === "to_club") {
      targetMemberIds = accounts
        .filter(u => String(u.role).toLowerCase() === "club_leader" && String(u.status).toLowerCase() === "active" && u.memberId)
        .map(u => u.memberId);
    }

    return [...new Set(targetMemberIds)];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("Vui lòng nhập đầy đủ tiêu đề và nội dung.");
      return;
    }
    
    if (activeTab === "to_manager" && !receiverGroup) {
      alert("Vui lòng chọn người nhận.");
      return;
    }

    const receiverIds = getReceiverMemberIds();
    if (receiverIds.length === 0) {
      alert("Không tìm thấy người nhận phù hợp trong danh sách hoạt động.");
      return;
    }

    try {
      await createNotification({
        title: title.trim(),
        content: content,
        type: "complaint",
        senderId: memberId,
        receiverIds
      });

      alert("Gửi phản hồi thành công!");
      setTitle("");
      setContent("");
      setReceiverGroup("");
      await refreshNotifications();
    } catch (err) {
      alert("Gửi phản hồi thất bại: " + err.message);
    }
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      <div className="member-activity-page__header">
        <div>
          <h1>Hộp thư & Phản hồi</h1>
          <p>Xem thông báo và gửi phản hồi đến Ban Quản Lý, BCN CLB</p>
        </div>
      </div>

      <div className="act-toolbar">
        <div className="act-filter-tabs">
          <button 
            className={`act-tab ${activeTab === "inbox" ? "act-tab--active" : ""}`}
            onClick={() => setActiveTab("inbox")}
          >
            Hộp thư đến
          </button>
          <button 
            className={`act-tab ${activeTab === "to_manager" ? "act-tab--active" : ""}`}
            onClick={() => {
              setActiveTab("to_manager");
              setReceiverGroup("");
            }}
          >
            Gửi cho quản lý
          </button>
          <button 
            className={`act-tab ${activeTab === "to_club" ? "act-tab--active" : ""}`}
            onClick={() => {
              setActiveTab("to_club");
              setReceiverGroup("");
            }}
          >
            Gửi cho BCN
          </button>
        </div>
      </div>

      {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}

      {activeTab === "inbox" ? (
        <div className="act-card" style={{ marginTop: "24px", padding: "24px" }}>
          <NotificationList 
            notifications={notifications} 
            onMarkAsRead={handleMarkAsRead} 
            emptyText="Bạn không có thông báo nào trong hộp thư."
          />
        </div>
      ) : (
        <div className="act-card" style={{ marginTop: "24px", padding: "24px", maxWidth: "800px" }}>
          <h3 style={{ color: "#d81b60", marginBottom: "16px" }}>
            {activeTab === "to_manager" ? "Gửi phản hồi cho quản lý" : "Gửi phản hồi cho Ban chủ nhiệm"}
          </h3>
          
          {loading ? (
             <div style={{ color: "#1976d2", padding: "12px 0" }}>Đang kết nối danh sách người nhận...</div>
          ) : (
             <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
               {activeTab === "to_manager" && (
                 <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                   <label style={{ fontWeight: "600", color: "#333" }}>Người nhận <span style={{ color: "red" }}>*</span></label>
                   <select 
                     value={receiverGroup} 
                     onChange={(e) => setReceiverGroup(e.target.value)}
                     style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ddd" }}
                   >
                     <option value="">-- Chọn người nhận --</option>
                     <option value="my_group">Quản lý nhóm của tôi</option>
                     <option value="my_dept">Quản lý ban của tôi</option>
                     <option value="all_managers">Tất cả quản lý liên quan</option>
                   </select>
                 </div>
               )}
               
               <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                 <label style={{ fontWeight: "600", color: "#333" }}>Tiêu đề <span style={{ color: "red" }}>*</span></label>
                 <input 
                   type="text" 
                   value={title} 
                   onChange={(e) => setTitle(e.target.value)} 
                   placeholder="Nhập tiêu đề phản hồi..."
                   style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ddd" }}
                 />
               </div>
               
               <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                 <label style={{ fontWeight: "600", color: "#333" }}>Nội dung <span style={{ color: "red" }}>*</span></label>
                 <textarea 
                   rows="6"
                   value={content} 
                   onChange={(e) => setContent(e.target.value)} 
                   placeholder="Nhập nội dung chi tiết..."
                   style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ddd", resize: "vertical" }}
                 />
               </div>

               <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                 <button type="submit" className="act-btn-primary">Gửi đi</button>
               </div>
             </form>
          )}
        </div>
      )}
    </main>
  );
}

export default MemberNotification;
