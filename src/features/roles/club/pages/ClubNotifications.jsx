import { useState, useEffect } from "react";
import NotificationList from "../../../../components/common/NotificationList";
import { getMyNotifications, createNotification, markNotificationAsRead } from "../../../../services/notificationService";
import { useAuth } from "../../../../context/AuthContext";
import { getMembers, getManagedMembers } from "../../../../services/memberService";
import { getGroups, getDepartments } from "../../../../services/unitService";
import { getAccounts } from "../../../../services/accountService";
import { addNotificationListener, removeNotificationListener } from "../../../../services/webSocketNotificationService";
import "../../member/styles/member-activity-management.css";

function ClubNotifications() {
  const { currentUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState("inbox"); // inbox, send
  const [notifications, setNotifications] = useState([]);

  // Dữ liệu cho tab gửi
  const [members, setMembers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [memberUnits, setMemberUnits] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [sendType, setSendType] = useState("all"); // all, all_managers, group, department, custom
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [customReceivers, setCustomReceivers] = useState([]);
  const [sendTopic, setSendTopic] = useState("announcement");
  const [sendTitle, setSendTitle] = useState("");
  const [sendContent, setSendContent] = useState("");

  const loadMyNotifications = async () => {
    if (currentUser?.memberId) {
      try {
        const list = await getMyNotifications(currentUser.memberId);
        setNotifications(list);
      } catch (err) {
        console.error("Không thể tải thông báo", err);
      }
    }
  };

  const loadSendTabData = async () => {
    if (!currentUser?.userId) return;
    try {
      setLoading(true);
      setError("");

      const [membersData, groupsData, deptsData, memberUnitsData, accountsData] = await Promise.all([
        getMembers(),
        getGroups(),
        getDepartments(),
        getManagedMembers(currentUser.userId),
        getAccounts()
      ]);

      setMembers(membersData);
      setGroups(groupsData);
      setDepartments(deptsData);
      setMemberUnits(memberUnitsData);
      setAccounts(accountsData);
    } catch (err) {
      console.error("Lỗi tải thông tin gửi thông báo", err);
      setError("Không thể tải thông tin danh sách gửi nhận.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyNotifications();
    loadSendTabData();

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
  }, [currentUser]);

  const handleMarkAsRead = async (notificationOrId) => {
    if (!currentUser?.memberId) return;
    if (!notificationOrId) {
      console.error("Missing notification id/object", { notificationOrId });
      return;
    }
    try {
      await markNotificationAsRead(notificationOrId, currentUser.memberId);
      await loadMyNotifications();
    } catch (err) {
      console.error("Đánh dấu đã đọc thất bại", err);
    }
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!sendTitle.trim() || !sendContent.trim()) {
      alert("Tiêu đề và Nội dung không được để trống!");
      return;
    }

    let receiverIds = new Set();
    const activeMembers = members.filter(m => m.status === "active");

    if (sendType === "all") {
      activeMembers.forEach(m => receiverIds.add(m.memberId));
    } else if (sendType === "all_managers") {
      accounts.filter(u => u.status === "active").forEach(u => {
        const uRole = String(u.role).toLowerCase();
        if (uRole.includes("leader") || uRole.includes("deputy")) {
          if (u.memberId) receiverIds.add(u.memberId);
        }
      });
    } else if (sendType === "group") {
      if (!selectedGroup) return alert("Vui lòng chọn nhóm.");
      memberUnits
        .filter(mu => String(mu.unitId) === String(selectedGroup) && mu.memberUnitStatus === "active")
        .forEach(mu => {
          receiverIds.add(mu.memberId);
        });
    } else if (sendType === "department") {
      if (!selectedDept) return alert("Vui lòng chọn ban.");
      memberUnits
        .filter(mu => String(mu.unitId) === String(selectedDept) && mu.memberUnitStatus === "active")
        .forEach(mu => {
          receiverIds.add(mu.memberId);
        });
    } else if (sendType === "custom") {
      if (customReceivers.length === 0) return alert("Vui lòng chọn người nhận.");
      customReceivers.forEach(mId => receiverIds.add(mId));
    }

    // Xóa chính mình khỏi danh sách nhận
    if (currentUser?.memberId) {
      receiverIds.delete(currentUser.memberId);
    }

    const receiversArray = Array.from(receiverIds);
    if (receiversArray.length === 0) {
      alert("Không tìm thấy người nhận hợp lệ.");
      return;
    }

    try {
      await createNotification({
        senderId: currentUser.memberId,
        receiverIds: receiversArray,
        title: sendTitle.trim(),
        content: sendContent,
        type: sendTopic
      });

      alert(`Đã gửi thông báo đến ${receiversArray.length} tài khoản thành công!`);
      setSendTitle("");
      setSendContent("");
      setCustomReceivers([]);
    } catch (err) {
      alert("Gửi thông báo thất bại: " + err.message);
    }
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
          <div className="act-header" style={{ marginBottom: "24px" }}>
            <h1 style={{ color: "#d81b60", margin: "0 0 8px 0" }}>Thông báo & Phản hồi</h1>
            <p style={{ color: "#666", margin: 0 }}>Gửi thông báo toàn câu lạc bộ và xem phản hồi từ thành viên</p>
          </div>

          <div style={{ display: "flex", gap: "16px", marginBottom: "24px" }}>
            <button 
              className={`act-btn-outline ${activeTab === 'inbox' ? 'active-tab' : ''}`}
              style={{ backgroundColor: activeTab === 'inbox' ? '#d81b60' : 'transparent', color: activeTab === 'inbox' ? '#fff' : '#d81b60' }}
              onClick={() => setActiveTab('inbox')}
            >
              Hộp thư đến / Phản hồi
            </button>
            <button 
              className={`act-btn-outline ${activeTab === 'send' ? 'active-tab' : ''}`}
              style={{ backgroundColor: activeTab === 'send' ? '#d81b60' : 'transparent', color: activeTab === 'send' ? '#fff' : '#d81b60' }}
              onClick={() => setActiveTab('send')}
            >
              Gửi Thông báo
            </button>
          </div>

          {activeTab === "inbox" ? (
            <NotificationList 
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
            />
          ) : (
            <div className="act-card" style={{ padding: "32px", maxWidth: "800px", margin: "0 auto" }}>
              <h2 style={{ color: "#d81b60", margin: "0 0 24px 0" }}>Gửi Thông báo mới</h2>
              {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}
              {loading && <div style={{ color: "#1976d2", padding: "12px" }}>Đang tải cấu hình người nhận...</div>}

              {!loading && (
                <form onSubmit={handleSendNotification} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>Gửi đến đối tượng:</label>
                    <select 
                      value={sendType}
                      onChange={(e) => setSendType(e.target.value)}
                      style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", outline: "none" }}
                    >
                      <option value="all">Tất cả thành viên câu lạc bộ</option>
                      <option value="all_managers">Tất cả quản lý (Trưởng/Phó Nhóm, Ban)</option>
                      <option value="group">Một Nhóm cụ thể</option>
                      <option value="department">Một Ban cụ thể</option>
                      <option value="custom">Tùy chọn thành viên</option>
                    </select>
                  </div>

                  {sendType === "group" && (
                    <div>
                      <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>Chọn Nhóm:</label>
                      <select 
                        value={selectedGroup}
                        onChange={(e) => setSelectedGroup(e.target.value)}
                        style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", outline: "none" }}
                      >
                        <option value="">-- Chọn Nhóm --</option>
                        {groups.filter(g => g.status === "active").map(g => {
                          const gId = g.groupId || g.id;
                          const gName = g.groupName || g.name;
                          return <option key={gId} value={gId}>{gName}</option>;
                        })}
                      </select>
                    </div>
                  )}

                  {sendType === "department" && (
                    <div>
                      <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>Chọn Ban:</label>
                      <select 
                        value={selectedDept}
                        onChange={(e) => setSelectedDept(e.target.value)}
                        style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", outline: "none" }}
                      >
                        <option value="">-- Chọn Ban --</option>
                        {departments.filter(d => d.status === "active").map(d => {
                          const dId = d.departmentId || d.id;
                          const dName = d.departmentName || d.name;
                          return <option key={dId} value={dId}>{dName}</option>;
                        })}
                      </select>
                    </div>
                  )}

                  {sendType === "custom" && (
                    <div>
                      <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>Chọn thành viên (Giữ Ctrl/Cmd để chọn nhiều):</label>
                      <select 
                        multiple
                        value={customReceivers}
                        onChange={(e) => {
                          const values = Array.from(e.target.selectedOptions, option => option.value);
                          setCustomReceivers(values);
                        }}
                        style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", outline: "none", height: "150px" }}
                      >
                        {members.filter(m => m.status === "active").map(m => (
                          <option key={m.memberId} value={m.memberId}>{m.fullName} ({m.email})</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>Loại thông báo:</label>
                    <select 
                      value={sendTopic}
                      onChange={(e) => setSendTopic(e.target.value)}
                      style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", outline: "none" }}
                    >
                      <option value="announcement">Thông báo chung</option>
                      <option value="activity">Hoạt động</option>
                      <option value="program">Chương trình</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>Tiêu đề thông báo:</label>
                    <input 
                      type="text"
                      value={sendTitle}
                      onChange={(e) => setSendTitle(e.target.value)}
                      style={{ width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "6px", outline: "none" }}
                      placeholder="Nhập tiêu đề thông báo..."
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>Nội dung:</label>
                    <textarea 
                      value={sendContent}
                      onChange={(e) => setSendContent(e.target.value)}
                      style={{ width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "6px", outline: "none", minHeight: "150px", resize: "vertical" }}
                      placeholder="Nhập nội dung thông báo..."
                      required
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button type="submit" className="act-btn-primary" style={{ padding: "12px 24px", fontSize: "16px" }}>Gửi Thông báo</button>
                  </div>
                </form>
              )}
            </div>
          )}

        </main>
  );
}

export default ClubNotifications;
