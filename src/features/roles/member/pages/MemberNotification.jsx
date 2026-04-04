import Sidebar from "../../../../components/layout/Sidebar";
import Topbar from "../../../../components/layout/Topbar";
import Footer from "../../../../components/layout/Footer";
import "../styles/member-notification.css";

function MemberNotification() {
  return (
    <div className="member-layout">
      <Sidebar />

      <div className="member-main">
        <Topbar />

        <main className="member-notification-page">
          {/* HEADER */}
          <div className="notification-header">
            <h1>Thông báo</h1>
            <p>Các thông báo mới nhất từ hệ thống</p>
          </div>

          {/* CARD */}
          <div className="notification-card">
            {/* TOP BAR */}
            <div className="notification-card__top">
              <span>Các Thông Báo</span>
              <button className="filter-btn">Lọc</button>
            </div>

            {/* LIST HEADER (giống bảng) */}
            <div className="notification-list">
              {/* row rỗng (placeholder) */}
              <div className="notification-empty">Chưa có thông báo nào</div>
            </div>

            {/* PAGINATION */}
            <div className="notification-pagination">
              <button>{"<"}</button>
              <button className="active">1</button>
              <button>2</button>
              <button>3</button>
              <button>{">"}</button>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default MemberNotification;
