import { useAuth } from "../../../../context/AuthContext";


import AnnualProgramList from "../../../../components/common/AnnualProgramList";
import "../../member/styles/member-activity-management.css";

function ManagerCLB() {
  const { currentUser } = useAuth();

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
          <div className="member-activity-page__header" style={{ marginBottom: "24px" }}>
            <div>
              <h1 style={{ color: "#d81b60", margin: "0 0 8px 0" }}>Chương trình CLB</h1>
              <p style={{ color: "#666", margin: 0 }}>Các chương trình thường niên bạn có thể đăng ký tham gia.</p>
            </div>
          </div>

          <AnnualProgramList currentUser={currentUser} />
        </main>
  );
}

export default ManagerCLB;
