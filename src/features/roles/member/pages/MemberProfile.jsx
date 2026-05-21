import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getMemberByIdAsync, updateMember } from "../../../../services/memberService";
import ProfileCard from "../../../../components/common/ProfileCard";
import "../styles/member-activity-management.css"; 

function MemberProfile() {
  const { currentUser } = useAuth();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMember = async () => {
      if (currentUser?.memberId) {
        try {
          setLoading(true);
          const data = await getMemberByIdAsync(currentUser.memberId);
          if (data) {
            setMember(data);
          }
        } catch (err) {
          console.error("Không thể tải thông tin hồ sơ", err);
        } finally {
          setLoading(false);
        }
      }
    };
    
    fetchMember();
  }, [currentUser]);

  const handleSaveProfile = async (editData) => {
    if (!member?.memberId) return;
    try {
      const result = await updateMember(member.memberId, {
        fullName: member.fullName, // giữ nguyên fullName
        email: editData.email,
        phone: editData.phone,
        gender: editData.gender,
        dateOfBirth: editData.dateOfBirth
      });
      setMember(result);
      alert("Cập nhật hồ sơ thành công!");
    } catch (err) {
      alert("Cập nhật hồ sơ thất bại: " + err.message);
    }
  };

  if (!currentUser) return null;

  if (loading || !member) {
    return (
          <main className="member-profile-page" style={{ padding: "24px" }}>
            <div style={{ padding: "20px", color: "#666" }}>Đang tải dữ liệu hồ sơ...</div>
          </main>
    );
  }

  return (
    <>
        <main className="member-activity-page" style={{ padding: "24px" }}>
          <ProfileCard 
            currentUser={currentUser}
            member={member}
            roleLabel="Thành viên"
            title="Hồ sơ cá nhân"
            subtitle="Xem và cập nhật thông tin liên hệ của bạn"
            onSaveProfile={handleSaveProfile}
          />
        </main>
    </>
  );
}

export default MemberProfile;
