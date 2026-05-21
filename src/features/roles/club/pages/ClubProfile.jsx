import { useState, useEffect } from "react";
import ProfileCard from "../../../../components/common/ProfileCard";
import { useAuth } from "../../../../context/AuthContext";
import { getMemberByIdAsync, updateMember } from "../../../../services/memberService";
import "../../member/styles/member-activity-management.css";

function ClubProfile() {
  const { currentUser } = useAuth();
  const [member, setMember] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMember = async () => {
      if (!currentUser) return;
      if (!currentUser.memberId) {
        setNotFound(true);
        return;
      }
      try {
        setLoading(true);
        const data = await getMemberByIdAsync(currentUser.memberId);
        if (data) {
          setMember(data);
        } else {
          setNotFound(true);
        }
      } catch (err) {
        console.error("Không thể tải thông tin hồ sơ", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMember();
  }, [currentUser]);

  const handleSaveProfile = async (updatedData) => {
    if (!currentUser?.memberId) return;
    try {
      const result = await updateMember(currentUser.memberId, {
        fullName: member.fullName, // giữ nguyên fullName
        email: updatedData.email,
        phone: updatedData.phone,
        gender: updatedData.gender,
        dateOfBirth: updatedData.dateOfBirth
      });
      setMember(result);
      alert("Cập nhật thông tin hồ sơ thành công!");
    } catch (err) {
      alert("Cập nhật hồ sơ thất bại: " + err.message);
    }
  };

  if (notFound) {
    return (
          <main className="member-activity-page" style={{ padding: "24px", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div className="act-card" style={{ padding: "32px", textAlign: "center", maxWidth: "400px" }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>⚠️</div>
              <h3 style={{ color: "#d81b60", margin: "0 0 8px 0" }}>Chưa có hồ sơ</h3>
              <p style={{ color: "#666" }}>Tài khoản của bạn chưa được liên kết với hồ sơ thành viên. Vui lòng liên hệ quản trị hệ thống.</p>
            </div>
          </main>
    );
  }

  if (loading) {
    return (
      <main className="member-activity-page" style={{ padding: "24px" }}>
        <div style={{ color: "#1976d2" }}>Đang tải thông tin hồ sơ...</div>
      </main>
    );
  }

  if (!member) return null;

  return (
    <>
        <main className="member-activity-page" style={{ padding: "24px" }}>
          <ProfileCard
            currentUser={currentUser}
            member={member}
            roleLabel="Trưởng câu lạc bộ"
            title="Hồ sơ cá nhân"
            subtitle="Xem và cập nhật thông tin liên hệ của bạn"
            onSaveProfile={handleSaveProfile}
          />
        </main>
    </>
  );
}

export default ClubProfile;
