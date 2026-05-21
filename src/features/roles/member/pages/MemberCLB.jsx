import { useAuth } from "../../../../context/AuthContext";



import AnnualProgramList from "../../../../components/common/AnnualProgramList";
import "../styles/member-activity-management.css";

function MemberCLB() {
  const { currentUser } = useAuth();

  return (
    <main className="member-activity-page">
          <div className="member-activity-page__header">
            <div>
              <h1>Chương trình thường niên</h1>
              <p>Danh sách các sự kiện và chương trình lớn của câu lạc bộ</p>
            </div>
          </div>

          <AnnualProgramList currentUser={currentUser} />
        </main>
  );
}

export default MemberCLB;
