import { useState, useEffect, useMemo } from "react";
import NotificationList from "../../../../components/common/NotificationList";
import { useAuth } from "../../../../context/AuthContext";
import { getMyNotifications, markNotificationAsRead, createNotification } from "../../../../services/notificationService";
import { getManagedMembers } from "../../../../services/memberService";
import { getAccounts } from "../../../../services/accountService";
import { addNotificationListener, removeNotificationListener } from "../../../../services/webSocketNotificationService";
import "../../member/styles/member-activity-management.css"; 

function ManagerNotifications() {
  const { currentUser } = useAuth();
  const userId = currentUser?.userId;
  const memberId = currentUser?.memberId;

  const [myNotifications, setMyNotifications] = useState([]);
  const [managedMembers, setManagedMembers] = useState([]);
  const [userAccounts, setUserAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("list"); // list, send_member, send_club_leader

  // Form states
  const [announceTitle, setAnnounceTitle] = useState("");
  const [announceContent, setAnnounceContent] = useState("");
  const [selectedReceivers, setSelectedReceivers] = useState([]);
  const [complaintTitle, setComplaintTitle] = useState("");
  const [complaintContent, setComplaintContent] = useState("");

  const loadNotifications = async () => {
    if (memberId) {
      try {
        const list = await getMyNotifications(memberId);
        setMyNotifications(list);
      } catch (err) {
        console.error("Lỗi tải thông báo", err);
      }
    }
  };

  const loadBackendData = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      setError("");

      const [managedData, accountsData] = await Promise.all([
        getManagedMembers(userId),
        getAccounts()
      ]);

      setManagedMembers(managedData);
      setUserAccounts(accountsData);
    } catch (err) {
      console.error("Lỗi tải dữ liệu", err);
      setError("Không thể tải thông tin thành viên quản lý.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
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
      setMyNotifications((prev) => {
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
  }, [userId, memberId]);

  // Lọc danh sách thành viên thuộc nhóm/ban mà manager đang quản lý (không bao gồm bản thân)
  const unitMembersToNotify = useMemo(() => {
    return managedMembers.filter(
      m => m.memberId !== memberId && 
      String(m.memberUnitStatus).toLowerCase() === "active" && 
      String(m.status).toLowerCase() !== "deleted"
    );
  }, [managedMembers, memberId]);

  const handleMarkAsRead = async (notificationOrId) => {
    if (!memberId) return;
    if (!notificationOrId) {
      console.error("Missing notification id/object", { notificationOrId });
      return;
    }
    try {
      await markNotificationAsRead(notificationOrId, memberId);
      await loadNotifications();
    } catch (err) {
      console.error("Đánh dấu đã đọc thất bại", err);
    }
  };

  const handleSendToMembers = async () => {
    if (!announceTitle.trim() || !announceContent.trim()) {
      alert("Vui lòng nhập đầy đủ tiêu đề và nội dung thông báo!");
      return;
    }
    if (selectedReceivers.length === 0) {
      alert("Vui lòng chọn ít nhất 1 người nhận!");
      return;
    }

    try {
      await createNotification({
         senderId: memberId,
         title: announceTitle.trim(),
         content: announceContent,
         type: "announcement",
         receiverIds: selectedReceivers
      });

      alert("Gửi thông báo thành công!");
      setAnnounceTitle("");
      setAnnounceContent("");
      setSelectedReceivers([]);
      await loadNotifications();
      setActiveTab("list");
    } catch (err) {
      alert("Gửi thông báo thất bại: " + err.message);
    }
  };

  const handleSendToClubLeader = async () => {
    if (!complaintTitle.trim() || !complaintContent.trim()) {
      alert("Vui lòng nhập đầy đủ tiêu đề và nội dung khiếu nại!");
      return;
    }

    const clubLeaderAcc = userAccounts.find(u => String(u.role).toLowerCase() === "club_leader" && String(u.status).toLowerCase() === "active");
    if (!clubLeaderAcc || !clubLeaderAcc.memberId) {
      alert("Hệ thống chưa có Trưởng câu lạc bộ (club_leader) hoạt động. Không thể gửi!");
      return;
    }

    try {
      await createNotification({
         senderId: memberId,
         title: complaintTitle.trim(),
         content: complaintContent,
         type: "complaint",
         receiverIds: [clubLeaderAcc.memberId]
      });

      alert("Gửi phản hồi lên Ban chủ nhiệm thành công!");
      setComplaintTitle("");
      setComplaintContent("");
      await loadNotifications();
      setActiveTab("list");
    } catch (err) {
      alert("Gửi phản hồi thất bại: " + err.message);
    }
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
          <div className="act-header">
            <h1 style={{ color: "#d81b60", marginBottom: "8px" }}>Thông báo & Khiếu nại</h1>
            <p>Nhận thông báo và gửi thông báo cho thành viên trong đơn vị</p>
          </div>

          <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
             <button 
                className={activeTab === "list" ? "act-btn-primary" : "act-btn-outline"}
                onClick={() => setActiveTab("list")}
             >
                Hộp thư đến
             </button>
             <button 
                className={activeTab === "send_member" ? "act-btn-primary" : "act-btn-outline"}
                onClick={() => setActiveTab("send_member")}
             >
                Gửi thông báo (Thành viên)
             </button>
             <button 
                className={activeTab === "send_club_leader" ? "act-btn-primary" : "act-btn-outline"}
                onClick={() => setActiveTab("send_club_leader")}
             >
                Gửi cho BCN / Trưởng CLB
             </button>
          </div>

          {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}

          {activeTab === "list" && (
             <div className="act-card" style={{ padding: "24px" }}>
                <NotificationList 
                   notifications={myNotifications} 
                   onMarkAsRead={handleMarkAsRead} 
                />
             </div>
          )}

          {activeTab === "send_member" && (
             <div className="act-card" style={{ padding: "24px", maxWidth: "600px" }}>
                <h3 style={{ color: "#d81b60", marginTop: 0 }}>Gửi thông báo cho thành viên nhóm/ban</h3>
                <p style={{ color: "#666", fontSize: "14px", marginBottom: "20px" }}>Chỉ có thể gửi cho các thành viên đang hoạt động trong đơn vị quản lý của bạn.</p>

                {loading ? (
                   <div style={{ color: "#1976d2", padding: "12px 0" }}>Đang tải danh sách thành viên...</div>
                ) : (
                   <>
                     <div style={{ marginBottom: "16px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Người nhận (Chọn nhiều)</label>
                        <select 
                           multiple
                           value={selectedReceivers}
                           onChange={(e) => {
                              const options = [...e.target.selectedOptions];
                              setSelectedReceivers(options.map(o => o.value));
                           }}
                           style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "8px", height: "120px", outline: "none" }}
                        >
                           {unitMembersToNotify.length === 0 && <option disabled>Không có thành viên nào hoạt động</option>}
                           {unitMembersToNotify.map(m => (
                              <option key={m.memberId} value={m.memberId}>{m.fullName} ({m.email})</option>
                           ))}
                        </select>
                        <div style={{ fontSize: "12px", color: "#666", marginTop: "4px" }}>Giữ Ctrl (hoặc Cmd) để chọn nhiều.</div>
                     </div>

                     <div style={{ marginBottom: "16px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Tiêu đề thông báo</label>
                        <input 
                           type="text"
                           value={announceTitle}
                           onChange={(e) => setAnnounceTitle(e.target.value)}
                           style={{ width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "8px", outline: "none" }}
                           placeholder="Nhập tiêu đề..."
                        />
                     </div>

                     <div style={{ marginBottom: "16px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Nội dung thông báo</label>
                        <textarea 
                           rows={5}
                           value={announceContent}
                           onChange={(e) => setAnnounceContent(e.target.value)}
                           style={{ width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "8px", resize: "vertical", outline: "none" }}
                           placeholder="Nhập nội dung..."
                        />
                     </div>

                     <button className="act-btn-primary" onClick={handleSendToMembers}>Gửi thông báo</button>
                   </>
                )}
             </div>
          )}

          {activeTab === "send_club_leader" && (
             <div className="act-card" style={{ padding: "24px", maxWidth: "600px" }}>
                <h3 style={{ color: "#d81b60", marginTop: 0 }}>Gửi phản hồi lên Ban chủ nhiệm</h3>
                <p style={{ color: "#666", fontSize: "14px", marginBottom: "20px" }}>Nội dung này sẽ được gửi trực tiếp đến Trưởng Câu Lạc Bộ.</p>

                <div style={{ marginBottom: "16px" }}>
                   <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Tiêu đề phản hồi</label>
                   <input 
                      type="text"
                      value={complaintTitle}
                      onChange={(e) => setComplaintTitle(e.target.value)}
                      style={{ width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "8px", outline: "none" }}
                      placeholder="Nhập tiêu đề..."
                   />
                </div>

                <div style={{ marginBottom: "16px" }}>
                   <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>Nội dung phản hồi</label>
                   <textarea 
                      rows={5}
                      value={complaintContent}
                      onChange={(e) => setComplaintContent(e.target.value)}
                      style={{ width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "8px", resize: "vertical", outline: "none" }}
                      placeholder="Trình bày vấn đề..."
                   />
                </div>

                <button className="act-btn-primary" onClick={handleSendToClubLeader}>Gửi nội dung</button>
             </div>
          )}

        </main>
  );
}

export default ManagerNotifications;
