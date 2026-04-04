import Sidebar from "../../../../components/layout/Sidebar";
import Topbar from "../../../../components/layout/Topbar";
import Footer from "../../../../components/layout/Footer";
import "../styles/member-activity-management.css";

function MemberActivityManagement() {
  const activities = []; // hiện tại chưa có dữ liệu

  return (
    <div className="member-layout">
      <Sidebar />

      <div className="member-main">
        <Topbar />

        <main className="member-activity-page">
          <div className="member-activity-page__header">
            <div>
              <h1>Quản lý hoạt động nhóm</h1>
              <p>Xem danh sách hoạt động và đăng ký tham gia</p>
            </div>
          </div>

          <section className="activity-table-card">
            <div className="activity-table-header">
              <div>Hoạt động</div>
              <div>Người gửi</div>
              <div>Địa điểm</div>
              <div>Thời gian</div>
              <div>Trạng thái</div>
            </div>

            {activities.length === 0 && (
              <div className="activity-table-empty">
                Chưa có hoạt động nào được gửi.
              </div>
            )}
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default MemberActivityManagement;
