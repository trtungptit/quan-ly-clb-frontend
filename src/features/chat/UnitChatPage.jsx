import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { getChatRooms, getChatMessages, sendChatMessage } from "../../services/chatService";
import { subscribeToUnitChat, unsubscribeFromUnitChat, disconnectChatSocket } from "../../services/webSocketChatService";
import { Send, MessageSquare } from "lucide-react";
import "./unitChat.css";

function UnitChatPage() {
  const { currentUser } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  // 1. Tải danh sách phòng chat khi component mount
  useEffect(() => {
    const loadRooms = async () => {
      if (!currentUser) return;
      try {
        setLoadingRooms(true);
        setError("");
        const memberId = currentUser.memberId;
        const userId = currentUser.userId;

        const data = await getChatRooms({ memberId, userId });
        const mappedRooms = (data || []).map((r) => {
          const unitId = r.unitId || r.id;
          const unitName = r.unitName || r.name || unitId || "Phòng Chat";
          return {
            ...r,
            id: unitId,
            name: unitName,
            lastMessage: r.lastMessage || "",
            lastMessageTime: r.lastMessageTime || ""
          };
        });

        setRooms(mappedRooms);
        if (mappedRooms.length > 0) {
          setActiveRoom(mappedRooms[0]);
        }
      } catch (err) {
        console.error("Lỗi khi tải phòng chat:", err);
        setError("Không thể tải danh sách phòng chat từ máy chủ.");
      } finally {
        setLoadingRooms(false);
      }
    };

    loadRooms();

    // Cleanup chat socket connection on completely leaving the chat view
    return () => {
      disconnectChatSocket();
    };
  }, [currentUser]);

  // Helper để thêm tin nhắn duy nhất vào danh sách, cập nhật cả tin nhắn cuối của phòng
  const appendUniqueMessage = (newMsg) => {
    const messageId = newMsg.messageId || newMsg.id;
    const unitId = newMsg.unitId;
    const content = newMsg.content || "";
    const createdAt = newMsg.createdAt;

    setMessages((prev) => {
      if (prev.some((m) => String(m.messageId || m.id) === String(messageId))) {
        return prev;
      }
      return [...prev, {
        ...newMsg,
        id: messageId,
        messageId,
        content,
        createdAt
      }];
    });

    // Cập nhật tin nhắn cuối hiển thị bên sidebar phòng chat
    if (unitId) {
      setRooms((prevRooms) =>
        prevRooms.map((r) => {
          if (String(r.id) === String(unitId)) {
            return {
              ...r,
              lastMessage: content,
              lastMessageTime: createdAt ? new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""
            };
          }
          return r;
        })
      );
    }
  };

  // 2. Tải tin nhắn cũ và đăng ký WebSocket khi đổi phòng chat
  useEffect(() => {
    if (!activeRoom?.id) {
      setMessages([]);
      return;
    }

    const memberId = currentUser?.memberId;
    const userId = currentUser?.userId;

    if (!memberId && !userId) {
      setMessages([]);
      return;
    }

    const loadMessages = async () => {
      try {
        setLoadingMessages(true);
        const data = await getChatMessages(activeRoom.id, { memberId, userId });
        const mappedMessages = (data || []).map((msg) => {
          const messageId = msg.messageId || msg.id;
          return {
            ...msg,
            id: messageId,
            messageId,
            content: msg.content || "",
            createdAt: msg.createdAt
          };
        });
        setMessages(mappedMessages);
      } catch (err) {
        console.error("Lỗi khi tải tin nhắn phòng:", activeRoom.id, err);
      } finally {
        setLoadingMessages(false);
      }
    };

    loadMessages();

    // Subscribe to unit channel via websocket
    subscribeToUnitChat(activeRoom.id, (realtimeMsg) => {
      appendUniqueMessage(realtimeMsg);
    });

    // Clean up subscription to the old room when activeRoom changes
    return () => {
      unsubscribeFromUnitChat(activeRoom.id);
    };
  }, [activeRoom?.id, currentUser]);

  // 3. Tự động cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 4. Gửi tin nhắn mới
  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !activeRoom?.id || !currentUser) return;

    const content = inputValue.trim();
    setInputValue(""); // Clear input ngay lập tức

    try {
      const dataToSend = {
        senderMemberId: currentUser.memberId || null,
        senderUserId: currentUser.userId || null,
        content: content
      };

      const savedMsg = await sendChatMessage(activeRoom.id, dataToSend);
      if (savedMsg) {
        appendUniqueMessage(savedMsg);
      }
    } catch (err) {
      console.error("Không thể gửi tin nhắn:", err);
      alert("Gửi tin nhắn thất bại. Vui lòng thử lại!");
    }
  };

  if (loadingRooms) {
    return (
      <div className="chat-empty-state">
        <p>Đang tải danh sách phòng chat...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="chat-empty-state">
        <h3 style={{ color: "#ea5b6b" }}>Có lỗi xảy ra</h3>
        <p style={{ color: "#777", marginTop: "8px" }}>{error}</p>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="chat-empty-state">
        <MessageSquare size={48} style={{ color: "#d81b60", marginBottom: "16px" }} />
        <h3>Bạn chưa thuộc nhóm/ban nào để nhắn tin</h3>
        <p style={{ color: "#777", marginTop: "8px" }}>Hãy đăng ký tham gia nhóm/ban để bắt đầu trò chuyện cùng thành viên khác.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <div className="member-activity-page__header">
        <div>
          <h1>Trò chuyện Nhóm & Ban</h1>
          <p>Nhắn tin và trao đổi công việc nội bộ thời gian thực</p>
        </div>
      </div>

      <div className="chat-container">
        {/* Sidebar phòng chat */}
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h2>Hội thoại</h2>
          </div>
          <div className="chat-rooms-list">
            {rooms.map((room) => {
              const isActive = activeRoom?.id === room.id;
              return (
                <div
                  key={room.id}
                  className={`chat-room-item ${isActive ? "active" : ""}`}
                  onClick={() => setActiveRoom(room)}
                >
                  <div className="chat-room-name">{room.name}</div>
                  <div className="chat-room-meta">
                    <div className="chat-room-last-msg">
                      {room.lastMessage || "Chưa có tin nhắn nào"}
                    </div>
                    {room.lastMessageTime && (
                      <span className="chat-room-time">{room.lastMessageTime}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Nội dung chat chính */}
        <div className="chat-main">
          {activeRoom ? (
            <>
              <div className="chat-header">
                <MessageSquare size={20} style={{ color: "#d81b60" }} />
                <h3>{activeRoom.name}</h3>
              </div>

              <div className="chat-messages">
                {loadingMessages ? (
                  <div style={{ textAlign: "center", padding: "20px", color: "#888" }}>
                    Đang tải lịch sử hội thoại...
                  </div>
                ) : messages.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px", color: "#aaa" }}>
                    Bắt đầu cuộc trò chuyện bằng cách gửi tin nhắn đầu tiên!
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isMine =
                      (msg.senderMemberId && currentUser.memberId && msg.senderMemberId === currentUser.memberId) ||
                      (msg.senderUserId && currentUser.userId && msg.senderUserId === currentUser.userId);
                    
                    const senderName = msg.senderName || msg.memberName || "Thành viên";
                    const formattedTime = msg.createdAt 
                      ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : "";

                    return (
                      <div
                        key={msg.messageId || msg.id || `msg-${index}`}
                        className={`chat-message-row ${isMine ? "mine" : "others"}`}
                      >
                        {!isMine && <span className="chat-message-sender">{senderName}</span>}
                        <div className="chat-message-bubble">
                          {msg.content}
                        </div>
                        <span className="chat-message-time">{formattedTime}</span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="chat-input-area" onSubmit={handleSend}>
                <input
                  type="text"
                  placeholder="Nhập nội dung tin nhắn..."
                  className="chat-input-field"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                />
                <button type="submit" className="chat-send-btn">
                  <Send size={16} />
                  Gửi
                </button>
              </form>
            </>
          ) : (
            <div className="chat-empty-state">
              <p>Chọn một phòng chat để bắt đầu trò chuyện</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UnitChatPage;
