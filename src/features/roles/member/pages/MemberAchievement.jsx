import Sidebar from "../../../../components/layout/Sidebar";
import Topbar from "../../../../components/layout/Topbar";
import Footer from "../../../../components/layout/Footer";
import "../styles/member-achievement.css";

function MemberAchievement() {
  const achievements = []; // chưa có dữ liệu

  return (
    <div className="member-layout">
      <Sidebar />

      <div className="member-main">
        <Topbar />

        <main className="member-achievement-page">
          <div className="member-achievement-page__header">
            <div>
              <h1>Thành tích</h1>
              <p>Xem thành tích bạn đã đạt được trong các hoạt động</p>
            </div>
          </div>

          <section className="achievement-table-card">
            {/* Header */}
            <div className="achievement-table-header">
              <div>Hoạt động</div>
              <div>Vai trò</div>
              <div>Ngày tham gia</div>
              <div>Thành tích</div>
            </div>

            {/* Empty */}
            {achievements.length === 0 && (
              <div className="achievement-empty">Chưa có thành tích nào.</div>
            )}
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default MemberAchievement;
