import { useState, useEffect } from "react";
import "./common.css"; 

const STATUS_LABELS = {
  active: "Đang hoạt động",
  inactive: "Ngừng hoạt động",
  deleted: "Đã xóa",
};

function ProfileCard({ currentUser, member, roleLabel, onSaveProfile, title, subtitle }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    gender: "",
    dateOfBirth: "",
    phone: "",
    email: ""
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (member) {
      setEditData({
        gender: member.gender || "Nam",
        dateOfBirth: member.dateOfBirth || "",
        phone: member.phone || "",
        email: member.email || ""
      });
    }
  }, [member, isEditing]);

  if (!currentUser || !member) return null;

  const handleSave = () => {
    if (!editData.email.trim()) {
      setError("Email không được để trống.");
      return;
    }
    if (!editData.phone.trim()) {
      setError("Số điện thoại không được để trống.");
      return;
    }
    setError("");
    onSaveProfile(editData);
    setIsEditing(false);
  };

  return (
    <>
      <div className="act-header" style={{ marginBottom: "24px" }}>
        <h1 style={{ color: "#d81b60", margin: "0 0 8px 0" }}>{title || "Hồ sơ cá nhân"}</h1>
        <p style={{ color: "#666", margin: 0 }}>{subtitle || "Xem và cập nhật thông tin liên hệ của bạn"}</p>
      </div>

      <div className="act-card" style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #ffebee" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #eee", paddingBottom: "20px", marginBottom: "20px", flexWrap: "wrap", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div style={{ width: "80px", height: "80px", borderRadius: "50%", backgroundColor: "#ffebee", display: "flex", justifyContent: "center", alignItems: "center", fontSize: "32px", fontWeight: "bold", color: "#d81b60", flexShrink: 0 }}>
              {member.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ margin: "0 0 8px 0", color: "#333", fontSize: "24px" }}>{member.fullName}</h2>
              <div style={{ color: "#666", fontSize: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontWeight: "500", color: "#d81b60" }}>{roleLabel}</span> 
                &bull; 
                <span style={{ backgroundColor: member.status === 'active' ? '#e8f5e9' : '#ffebee', color: member.status === 'active' ? '#2e7d32' : '#c62828', padding: "2px 8px", borderRadius: "12px", fontSize: "12px" }}>
                  {STATUS_LABELS[member.status] || member.status}
                </span>
              </div>
            </div>
          </div>
          
          {!isEditing ? (
            <button className="act-btn-outline" onClick={() => setIsEditing(true)}>Chỉnh sửa thông tin</button>
          ) : (
            <div style={{ display: "flex", gap: "8px" }}>
              <button className="act-btn-outline" onClick={() => setIsEditing(false)}>Hủy</button>
              <button className="act-btn-primary" onClick={handleSave}>Lưu</button>
            </div>
          )}
        </div>

        {error && (
          <div style={{ padding: "12px", backgroundColor: "#ffebee", color: "#c62828", borderRadius: "6px", marginBottom: "20px", fontSize: "14px" }}>
            {error}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", color: "#444" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
             <label style={{ fontSize: "13px", fontWeight: "500", color: "#888" }}>Tên đăng nhập</label>
             <div style={{ fontSize: "15px", padding: "8px 0", backgroundColor: "#f9f9f9", borderRadius: "6px", paddingLeft: "12px", color: "#666" }}>{currentUser.username}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
             <label style={{ fontSize: "13px", fontWeight: "500", color: "#888" }}>Giới tính</label>
             {!isEditing ? (
               <div style={{ fontSize: "15px", padding: "8px 0", paddingLeft: "12px" }}>{member.gender || "Chưa cập nhật"}</div>
             ) : (
               <select 
                 value={editData.gender} 
                 onChange={(e) => setEditData({...editData, gender: e.target.value})}
                 style={{ padding: "8px 12px", border: "1px solid #d81b60", borderRadius: "6px", outline: "none", fontSize: "15px", backgroundColor: "#fff" }} 
               >
                 <option value="Nam">Nam</option>
                 <option value="Nữ">Nữ</option>
                 <option value="Khác">Khác</option>
               </select>
             )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
             <label style={{ fontSize: "13px", fontWeight: "500", color: "#888" }}>Ngày sinh</label>
             {!isEditing ? (
               <div style={{ fontSize: "15px", padding: "8px 0", paddingLeft: "12px" }}>{member.dateOfBirth || "Chưa cập nhật"}</div>
             ) : (
               <input 
                 type="date" 
                 value={editData.dateOfBirth} 
                 onChange={(e) => setEditData({...editData, dateOfBirth: e.target.value})}
                 style={{ padding: "8px 12px", border: "1px solid #d81b60", borderRadius: "6px", outline: "none", fontSize: "15px" }} 
               />
             )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
             <label style={{ fontSize: "13px", fontWeight: "500", color: "#888" }}>Số điện thoại</label>
             {!isEditing ? (
               <div style={{ fontSize: "15px", padding: "8px 0", paddingLeft: "12px" }}>{member.phone || "Chưa cập nhật"}</div>
             ) : (
               <input 
                 type="tel" 
                 value={editData.phone} 
                 onChange={(e) => setEditData({...editData, phone: e.target.value})}
                 style={{ padding: "8px 12px", border: "1px solid #d81b60", borderRadius: "6px", outline: "none", fontSize: "15px" }} 
               />
             )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
             <label style={{ fontSize: "13px", fontWeight: "500", color: "#888" }}>Email</label>
             {!isEditing ? (
               <div style={{ fontSize: "15px", padding: "8px 0", paddingLeft: "12px" }}>{member.email || "Chưa cập nhật"}</div>
             ) : (
               <input 
                 type="email" 
                 value={editData.email} 
                 onChange={(e) => setEditData({...editData, email: e.target.value})}
                 style={{ padding: "8px 12px", border: "1px solid #d81b60", borderRadius: "6px", outline: "none", fontSize: "15px" }} 
               />
             )}
          </div>

        </div>
      </div>
    </>
  );
}

export default ProfileCard;
