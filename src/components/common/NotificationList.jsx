import "./common.css";

function NotificationList({ notifications, onMarkAsRead, emptyText = "Bạn không có thông báo nào.", showSender = true }) {
  if (!notifications || notifications.length === 0) {
    return <div className="act-empty">{emptyText}</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {notifications.map((n, index) => {
        const notificationReceiverId = n.notificationReceiverId || n.receiverId || n.id;
        const notificationId = n.notificationId || n.notification?.notificationId || n.id;
        const isRead = n.isRead ?? n.read ?? (n.readStatus === "read");
        const title = n.title || "Thông báo";
        const content = n.content || n.message || "";
        const createdAt = n.createdAt || n.createdDate;

        const markReadId = notificationReceiverId || notificationId;

        return (
          <div 
            key={notificationReceiverId || n.id || notificationId || `${createdAt || ""}-${index}`} 
            style={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center", 
              padding: "16px", 
              border: "1px solid #ffebee", 
              borderRadius: "8px", 
              backgroundColor: isRead ? "#fafafa" : "#fff0f5" 
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <h4 style={{ margin: 0, color: "#d81b60", fontSize: "16px", fontWeight: "600" }}>
                  {title}
                </h4>
                {!isRead && (
                  <span style={{ backgroundColor: "#d81b60", color: "#fff", padding: "2px 8px", borderRadius: "12px", fontSize: "12px", fontWeight: "bold" }}>
                    Mới
                  </span>
                )}
              </div>
              <p style={{ margin: "0 0 12px 0", color: "#333", whiteSpace: "pre-wrap", lineHeight: "1.5" }}>{content}</p>
              <div style={{ fontSize: "12px", color: "#777" }}>
                {showSender && n.senderName && <span>Từ: <b style={{ color: "#444" }}>{n.senderName}</b> &nbsp;|&nbsp; </span>}
                {createdAt && <span>Ngày: {createdAt}</span>}
              </div>
            </div>
            
            {!isRead && onMarkAsRead && (
              <button 
                className="act-btn-outline" 
                onClick={() => {
                  if (markReadId) {
                    onMarkAsRead(markReadId);
                  } else {
                    console.error("Missing notification ID for element:", n);
                  }
                }}
              >
                Đã đọc
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default NotificationList;
