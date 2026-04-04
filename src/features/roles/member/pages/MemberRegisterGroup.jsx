import Sidebar from "../../../../components/layout/Sidebar";
import Topbar from "../../../../components/layout/Topbar";
import Footer from "../../../../components/layout/Footer";
import "../styles/member-register-group.css";

function MemberRegisterGroup() {
  return (
    <div className="member-layout">
      <Sidebar />

      <div className="member-main">
        <Topbar />

        <main className="member-register-page">
          <div className="member-register-page__header">
            <h1>Đơn đăng ký ban, nhóm</h1>
            <p>Điền thông tin để gửi đơn đăng ký tham gia</p>
          </div>

          <section className="register-form-card">
            <div className="register-form-group">
              <label htmlFor="group">Chọn nhóm</label>
              <select id="group" className="register-input">
                <option value="">-- Chọn nhóm --</option>
                <option value="nhi-trung-uong">Nhóm Nhi Trung Ương</option>
                <option value="huyet-hoc">Nhóm Huyết Học</option>
                <option value="k3-tan-trieu">Nhóm K3 Tân Triều</option>
              </select>
            </div>

            <div className="register-form-group">
              <label htmlFor="department">Chọn ban</label>
              <select id="department" className="register-input">
                <option value="">-- Chọn ban --</option>
                <option value="truyen-thong">Ban Truyền thông</option>
                <option value="su-kien">Ban Sự kiện</option>
                <option value="hau-can">Ban Hậu cần</option>
                <option value="van-nghe">Ban Văn nghệ</option>
              </select>
            </div>

            <div className="register-form-group">
              <label htmlFor="reason">Lý do tham gia</label>
              <textarea
                id="reason"
                className="register-textarea"
                placeholder="Nhập lý do bạn muốn tham gia..."
                rows="6"
              />
            </div>

            <div className="register-form-actions">
              <button type="button" className="register-submit-btn">
                Gửi đơn đăng ký
              </button>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default MemberRegisterGroup;
