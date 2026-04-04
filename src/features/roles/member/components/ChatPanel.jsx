function ChatPanel() {
  return (
    <section className="right-panel-card">
      <div className="panel-header">
        <h3>Nhóm trò chuyện</h3>
        <span>Xem tất cả ›</span>
      </div>

      <div className="chat-tabs">
        <button className="active">Ban Văn Nghệ</button>
        <button>Ban Sự Kiện</button>
        <button>Ban Truyền Thông</button>
      </div>

      <div className="chat-empty-state"></div>

      <div className="chat-input">
        <input type="text" placeholder="Nhập tin nhắn..." />
        <button>➤</button>
      </div>
    </section>
  );
}

export default ChatPanel;
