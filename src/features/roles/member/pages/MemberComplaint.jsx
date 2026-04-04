import Sidebar from "../../../../components/layout/Sidebar";
import Topbar from "../../../../components/layout/Topbar";
import Footer from "../../../../components/layout/Footer";
import "../styles/member-complaint.css";

function MemberComplaint() {
  const complaints = [];

  return (
    <div className="member-layout">
      <Sidebar />

      <div className="member-main">
        <Topbar />

        <main className="member-complaint-page">
          <div className="member-complaint-page__header">
            <div>
              <h1>Khiếu nại</h1>
              <p>Gửi và quản lý các khiếu nại của bạn tại đây</p>
            </div>
          </div>

          <section className="complaint-card">
            <div className="complaint-card__top">
              <button className="complaint-create-btn" type="button">
                + Tạo khiếu nại mới
              </button>

              <button className="complaint-filter-btn" type="button">
                Lọc
              </button>
            </div>

            <div className="complaint-table-header">
              <div>Tiêu đề</div>
              <div>Loại</div>
              <div>Ngày tạo</div>
              <div>Trạng thái</div>
            </div>

            {complaints.length === 0 && (
              <div className="complaint-empty">Chưa có khiếu nại nào</div>
            )}

            <div className="complaint-card__footer">
              <span>Hiển thị 1 - 0 / 0 khiếu nại</span>

              <div className="complaint-pagination">
                <button type="button">1</button>
                <button type="button" className="active">
                  2
                </button>
                <button type="button">3</button>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default MemberComplaint;
