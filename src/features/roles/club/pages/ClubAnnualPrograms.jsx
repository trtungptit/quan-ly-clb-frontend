import { useState, useEffect } from "react";
import {
  getAnnualPrograms,
  createAnnualProgram,
  updateAnnualProgram,
  deleteAnnualProgram,
} from "../../../../services/annualProgramService";
import { getProgramParticipations } from "../../../../services/programRegistrationService";
import "../../member/styles/member-activity-management.css";

function ClubAnnualPrograms() {
  const [programs, setPrograms] = useState([]);
  const [participations, setParticipations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    programId: "",
    programName: "",
    description: "",
    startDate: "",
    endDate: "",
    registerDeadline: "",
    cancelDeadline: "",
    location: "",
    isLimited: false,
    maxParticipants: 0,
    status: "active"
  });

  const reload = async () => {
    try {
      setLoading(true);
      setError("");
      const [programsData, participationsData] = await Promise.all([
        getAnnualPrograms(),
        getProgramParticipations()
      ]);
      setPrograms(programsData);
      setParticipations(participationsData);
    } catch (err) {
      console.error("Lỗi tải thông tin chương trình", err);
      setError("Không thể tải thông tin chương trình từ máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleOpenAdd = () => {
    setFormData({
      programId: "",
      programName: "",
      description: "",
      startDate: "",
      endDate: "",
      registerDeadline: "",
      cancelDeadline: "",
      location: "",
      isLimited: false,
      maxParticipants: 0,
      status: "active"
    });
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setFormData({
      programId: p.programId || p.id,
      programName: p.programName,
      description: p.description || "",
      startDate: p.startDate,
      endDate: p.endDate,
      registerDeadline: p.registerDeadline,
      cancelDeadline: p.cancelDeadline || "",
      location: p.location || "",
      isLimited: p.isLimited || false,
      maxParticipants: p.maxParticipants || 0,
      status: p.status
    });
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleSaveProgram = async (e) => {
    e.preventDefault();
    if (!formData.programName || !formData.startDate || !formData.endDate || !formData.registerDeadline) {
      alert("Vui lòng điền đủ thông tin bắt buộc!");
      return;
    }
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      alert("Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.");
      return;
    }
    if (new Date(formData.registerDeadline) > new Date(formData.startDate)) {
      alert("Hạn đăng ký phải trước hoặc bằng ngày bắt đầu.");
      return;
    }
    if (formData.cancelDeadline && new Date(formData.cancelDeadline) > new Date(formData.startDate)) {
      alert("Hạn hủy phải trước hoặc bằng ngày bắt đầu.");
      return;
    }
    if (formData.isLimited && (!formData.maxParticipants || Number(formData.maxParticipants) <= 0)) {
      alert("Số lượng tham gia tối đa phải lớn hơn 0.");
      return;
    }

    try {
      if (isEditMode) {
        await updateAnnualProgram(formData.programId, {
          programName: formData.programName,
          description: formData.description,
          startDate: formData.startDate,
          endDate: formData.endDate,
          registerDeadline: formData.registerDeadline,
          cancelDeadline: formData.cancelDeadline || null,
          location: formData.location,
          isLimited: formData.isLimited,
          maxParticipants: formData.isLimited ? Number(formData.maxParticipants) : null,
          status: formData.status
        });
        alert("Cập nhật chương trình thành công.");
      } else {
        await createAnnualProgram({
          programName: formData.programName,
          description: formData.description,
          startDate: formData.startDate,
          endDate: formData.endDate,
          registerDeadline: formData.registerDeadline,
          cancelDeadline: formData.cancelDeadline || null,
          location: formData.location,
          isLimited: formData.isLimited,
          maxParticipants: formData.isLimited ? Number(formData.maxParticipants) : null,
          status: "active"
        });
        alert("Tạo chương trình thành công.");
      }
      setIsModalOpen(false);
      await reload();
    } catch (err) {
      alert("Lưu thất bại: " + err.message);
    }
  };

  const handleDelete = async (programId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa chương trình này?")) {
      try {
        await deleteAnnualProgram(programId);
        alert("Đã xóa chương trình.");
        await reload();
      } catch (err) {
        alert("Xóa thất bại: " + err.message);
      }
    }
  };

  const displayPrograms = programs.filter(p => p.status !== "deleted").sort((a, b) => new Date(b.createdDate || b.startDate || 0) - new Date(a.createdDate || a.startDate || 0));

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
          <div className="act-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "24px" }}>
            <div>
              <h1 style={{ color: "#d81b60", marginBottom: "8px" }}>Chương trình thường niên</h1>
              <p>Quản lý các chương trình, sự kiện lớn của câu lạc bộ</p>
            </div>
            <button className="act-btn-primary" onClick={handleOpenAdd}>+ Tạo chương trình</button>
          </div>

          {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}
          {loading && <div style={{ color: "#1976d2", padding: "12px" }}>Đang tải danh sách chương trình...</div>}

          {!loading && (
            <div className="act-list">
              {displayPrograms.length === 0 ? (
                <div className="act-empty">Không có chương trình thường niên nào.</div>
              ) : (
                displayPrograms.map(p => {
                  const regs = participations.filter(r => String(r.programId) === String(p.programId || p.id));
                  const approvedCount = regs.filter(r => r.status === "approved" || r.status === "joined").length;
                  return (
                    <div key={p.programId || p.id} className="act-card">
                      <div className="act-card__badges">
                        <span className={`act-badge badge-pending`}>{p.status}</span>
                      </div>
                      <h3 className="act-card__title" style={{ marginTop: "12px", color: "#333" }}>{p.programName}</h3>
                      <p className="act-card__desc">{p.description}</p>
                      <div className="act-card__details" style={{ marginTop: "16px" }}>
                        <div className="act-detail-item">
                          <span className="act-detail-label">Thời gian:</span>
                          <span>{p.startDate} đến {p.endDate}</span>
                        </div>
                        <div className="act-detail-item">
                          <span className="act-detail-label">Hạn đăng ký:</span>
                          <span>{p.registerDeadline}</span>
                        </div>
                        <div className="act-detail-item">
                          <span className="act-detail-label">Địa điểm:</span>
                          <span>{p.location || "Chưa cập nhật"}</span>
                        </div>
                        <div className="act-detail-item">
                          <span className="act-detail-label">Giới hạn:</span>
                          <span>{p.isLimited ? `${approvedCount} / ${p.maxParticipants} người` : `${approvedCount} (Không giới hạn)`}</span>
                        </div>
                      </div>
                      <div className="act-card__actions" style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                        <button className="act-btn-outline" onClick={() => handleOpenEdit(p)}>Sửa</button>
                        <button className="act-btn-outline" style={{ color: "#d32f2f", borderColor: "#d32f2f" }} onClick={() => handleDelete(p.programId || p.id)}>Xóa</button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}

          {isModalOpen && (
            <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
              <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "8px", width: "500px", maxHeight: "90vh", overflowY: "auto" }}>
                <h2 style={{ color: "#d81b60", marginBottom: "16px" }}>{isEditMode ? "Sửa Chương trình" : "Tạo Chương trình mới"}</h2>
                <form onSubmit={handleSaveProgram} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Tên chương trình *</label>
                    <input type="text" name="programName" value={formData.programName} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} required />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Mô tả</label>
                    <textarea name="description" value={formData.description} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} rows="3" />
                  </div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Ngày bắt đầu *</label>
                      <input type="date" name="startDate" value={formData.startDate} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} required />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Ngày kết thúc *</label>
                      <input type="date" name="endDate" value={formData.endDate} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} required />
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Hạn đăng ký *</label>
                      <input type="date" name="registerDeadline" value={formData.registerDeadline} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} required />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Hạn hủy</label>
                      <input type="date" name="cancelDeadline" value={formData.cancelDeadline} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Địa điểm</label>
                    <input type="text" name="location" value={formData.location} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} />
                  </div>
                  <div>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: "500" }}>
                      <input type="checkbox" name="isLimited" checked={formData.isLimited} onChange={handleInputChange} />
                      Giới hạn số lượng tham gia
                    </label>
                  </div>
                  {formData.isLimited && (
                    <div>
                      <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Số lượng tối đa *</label>
                      <input type="number" name="maxParticipants" value={formData.maxParticipants} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} min="1" required />
                    </div>
                  )}
                  {isEditMode && (
                    <div>
                      <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Trạng thái</label>
                      <select name="status" value={formData.status} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}>
                        <option value="active">Đang hoạt động</option>
                        <option value="finished">Đã kết thúc</option>
                      </select>
                    </div>
                  )}
                  
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "16px" }}>
                    <button type="button" className="act-btn-outline" onClick={() => setIsModalOpen(false)}>Hủy</button>
                    <button type="submit" className="act-btn-primary">Lưu</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
  );
}

export default ClubAnnualPrograms;
