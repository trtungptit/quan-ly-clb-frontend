import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getMemberByIdAsync, updateMember } from "../../../../services/memberService";
import { getGroups, getDepartments } from "../../../../services/unitService";
import ProfileCard from "../../../../components/common/ProfileCard";
import "../../member/styles/member-activity-management.css";

function ManagerProfile() {
  const { currentUser } = useAuth();
  
  const [groups, setGroups] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [memberInfo, setMemberInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser?.memberId) return;
      try {
        setLoading(true);
        const [memberData, groupsData, deptsData] = await Promise.all([
          getMemberByIdAsync(currentUser.memberId),
          getGroups(),
          getDepartments()
        ]);
        
        setMemberInfo(memberData);
        setGroups(groupsData);
        setDepartments(deptsData);
      } catch (err) {
        console.error("Không thể tải thông tin hồ sơ", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  const isGroupManager = currentUser?.role === "group_leader" || currentUser?.role === "group_deputy";
  const isDeptManager = currentUser?.role === "department_leader" || currentUser?.role === "department_deputy";

  const roleLabel = useMemo(() => {
    if (!currentUser) return "Ban quản lý";
    const uId = currentUser.managedUnitId || currentUser.unitId;
    let unitName = "";
    if (uId) {
      if (isGroupManager) {
        const g = groups.find(x => String(x.groupId || x.id) === String(uId));
        unitName = g ? (g.groupName || g.name || "") : "";
      } else if (isDeptManager) {
        const d = departments.find(x => String(x.departmentId || x.id) === String(uId));
        unitName = d ? (d.departmentName || d.name || "") : "";
      }
    }
    
    let posName = "Quản lý";
    if (currentUser.role === "group_leader") posName = "Trưởng nhóm";
    else if (currentUser.role === "group_deputy") posName = "Phó nhóm";
    else if (currentUser.role === "department_leader") posName = "Trưởng ban";
    else if (currentUser.role === "department_deputy") posName = "Phó ban";

    return unitName ? `${posName} ${unitName}` : posName;
  }, [currentUser, groups, departments, isGroupManager, isDeptManager]);

  const handleSaveProfile = async (editData) => {
    if (!currentUser?.memberId) return;
    try {
      const result = await updateMember(currentUser.memberId, {
        fullName: memberInfo.fullName,
        email: editData.email,
        phone: editData.phone,
        gender: editData.gender,
        dateOfBirth: editData.dateOfBirth
      });
      setMemberInfo(result);
      alert("Cập nhật hồ sơ thành công!");
    } catch (err) {
      alert("Cập nhật hồ sơ thất bại: " + err.message);
    }
  };

  if (loading || !memberInfo) {
    return (
      <main className="member-profile-page" style={{ padding: "24px" }}>
        <div style={{ padding: "20px", color: "#666" }}>Đang tải dữ liệu hồ sơ...</div>
      </main>
    );
  }

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
          <ProfileCard 
            currentUser={currentUser}
            member={memberInfo}
            roleLabel={roleLabel}
            title="Hồ sơ Quản lý"
            subtitle="Xem và cập nhật thông tin liên hệ của bạn"
            onSaveProfile={handleSaveProfile}
          />
        </main>
  );
}

export default ManagerProfile;
