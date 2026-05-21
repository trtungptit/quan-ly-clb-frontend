import { useState, useEffect } from "react";
import { getCompletedAnnualPrograms } from "../../../../services/annualProgramService";
import { getProgramParticipationsByProgram } from "../../../../services/programRegistrationService";
import {
  getAchievementsByProgram,
  createAchievement,
  updateAchievement
} from "../../../../services/achievementService";
import "../../member/styles/member-activity-management.css";

const STATUS_LABELS = {
  active: "Hoạt động",
  inactive: "Tạm ẩn",
  deleted: "Đã xóa"
};

function ClubAchievements() {
  const [programs, setPrograms] = useState([]);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [participations, setParticipations] = useState([]);
  const [programAchievements, setProgramAchievements] = useState([]);

  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const [detailsError, setDetailsError] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [selectedAchievement, setSelectedAchievement] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "PROGRAM",
    achievementDate: "",
    status: "active"
  });

  // Load Completed Annual Programs on mount
  const loadPrograms = async () => {
    try {
      setLoading(true);
      setError("");
      const completedProgs = await getCompletedAnnualPrograms();
      setPrograms(completedProgs);
    } catch (err) {
      console.error("Lỗi tải chương trình thường niên đã kết thúc:", err);
      setError("Không thể tải danh sách chương trình từ máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrograms();
  }, []);

  // Load participations and achievements for selected program
  const loadProgramDetails = async (program) => {
    const programId = program.programId || program.id;
    try {
      setDetailsLoading(true);
      setDetailsError("");
      const [partsData, achsData] = await Promise.all([
        getProgramParticipationsByProgram(programId),
        getAchievementsByProgram(programId)
      ]);
      setParticipations(partsData);
      setProgramAchievements(achsData);
    } catch (err) {
      console.error("Lỗi tải chi tiết người tham gia và thành tích:", err);
      setDetailsError("Không thể tải thông tin chi tiết chương trình.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSelectProgram = (program) => {
    setSelectedProgram(program);
    loadProgramDetails(program);
  };

  const handleBackToPrograms = () => {
    setSelectedProgram(null);
    setParticipations([]);
    setProgramAchievements([]);
  };

  const getParticipantAchievement = (memberId) => {
    const progId = selectedProgram?.programId || selectedProgram?.id;
    return programAchievements.find(
      (ach) => String(ach.memberId) === String(memberId) && String(ach.programId) === String(progId)
    );
  };

  const handleOpenAward = (participant) => {
    setSelectedParticipant(participant);
    setSelectedAchievement(null);
    setFormData({
      title: "",
      description: "",
      type: "PROGRAM",
      achievementDate: new Date().toISOString().split("T")[0],
      status: "active"
    });
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (participant, achievement) => {
    setSelectedParticipant(participant);
    setSelectedAchievement(achievement);
    setFormData({
      title: achievement.title || achievement.achievementName || "",
      description: achievement.description || "",
      type: achievement.type || "PROGRAM",
      achievementDate: achievement.achievementDate || new Date().toISOString().split("T")[0],
      status: achievement.status || "active"
    });
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("Vui lòng điền Tên thành tích.");
      return;
    }

    const progId = selectedProgram.programId || selectedProgram.id;
    const partId = selectedParticipant.participationId || selectedParticipant.id;

    try {
      if (isEditMode) {
        const achId = selectedAchievement.achievementId || selectedAchievement.id;
        await updateAchievement(achId, {
          title: formData.title,
          description: formData.description,
          type: "PROGRAM",
          achievementDate: formData.achievementDate || selectedAchievement.achievementDate,
          status: formData.status
        });
        alert("Cập nhật thành tích thành công.");
      } else {
        await createAchievement({
          memberId: selectedParticipant.memberId,
          programId: progId,
          participationId: partId,
          title: formData.title,
          description: formData.description,
          type: "PROGRAM",
          achievementDate: formData.achievementDate || new Date().toISOString().split("T")[0],
          status: "active"
        });
        alert("Trao thành tích thành công.");
      }
      setIsModalOpen(false);
      // Reload achievements for the program
      if (selectedProgram) {
        await loadProgramDetails(selectedProgram);
      }
    } catch (err) {
      alert("Lưu thành tích thất bại: " + err.message);
    }
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      {/* Header section */}
      {!selectedProgram ? (
        <>
          <div className="act-header" style={{ marginBottom: "24px" }}>
            <div>
              <h1 style={{ color: "#d81b60", marginBottom: "8px" }}>Trao Thành tích</h1>
              <p>Chọn chương trình đã kết thúc để trao thành tích cho thành viên tham gia</p>
            </div>
          </div>

          {error && (
            <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>
              {error}
            </div>
          )}

          {loading && <div style={{ color: "#1976d2", padding: "12px" }}>Đang tải danh sách chương trình...</div>}

          {!loading && programs.length === 0 ? (
            <div className="act-empty">Chưa có chương trình nào đã kết thúc</div>
          ) : (
            <div className="act-list">
              {programs.map((prog) => {
                const programId = prog.programId || prog.id;
                const programName = prog.name || prog.programName;
                const year = prog.year || (prog.startDate ? new Date(prog.startDate).getFullYear() : "---");
                const deadline = prog.registrationDeadline || prog.registerDeadline || prog.deadline;

                return (
                  <div key={programId} className="act-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <h3 style={{ color: "#333", margin: "0" }}>{programName}</h3>
                      <span className="act-badge badge-group">Năm {year}</span>
                    </div>

                    <div style={{ fontSize: "14px", color: "#666", display: "flex", flexDirection: "column", gap: "6px", margin: "8px 0" }}>
                      <div><b>Thời gian:</b> {prog.startDate} đến {prog.endDate}</div>
                      {deadline && <div><b>Hạn đăng ký:</b> {deadline}</div>}
                    </div>

                    <div style={{ marginTop: "auto", display: "flex", justifyContent: "flex-end" }}>
                      <button className="act-btn-primary" onClick={() => handleSelectProgram(prog)}>
                        Xem & Trao thành tích
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="act-header" style={{ marginBottom: "24px" }}>
            <div>
              <button 
                onClick={handleBackToPrograms} 
                className="act-btn-outline" 
                style={{ marginBottom: "16px", padding: "6px 12px", display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                &larr; Quay lại danh sách chương trình
              </button>
              <h1 style={{ color: "#d81b60", marginBottom: "4px" }}>
                Xem & Trao thành tích
              </h1>
              <p style={{ fontSize: "16px", fontWeight: "500", color: "#444", margin: 0 }}>
                Chương trình: <span style={{ color: "#d81b60" }}>{selectedProgram.name || selectedProgram.programName}</span>
              </p>
            </div>
          </div>

          {detailsError && (
            <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>
              {detailsError}
            </div>
          )}

          {detailsLoading && <div style={{ color: "#1976d2", padding: "12px" }}>Đang tải danh sách người tham gia...</div>}

          {!detailsLoading && participations.length === 0 ? (
            <div className="act-empty">Chưa có người tham gia được duyệt</div>
          ) : (
            <div className="act-list">
              {participations.map((p) => {
                const participationId = p.participationId || p.id;
                const memberId = p.memberId || p.member?.memberId;
                const memberName = p.memberName || p.fullName || p.member?.fullName || "Không rõ thành viên";
                const email = p.email || p.member?.email || "";
                const phone = p.phone || p.member?.phone || "";
                const position = p.position || p.memberPosition || p.member?.position || "Thành viên";
                const unitName = p.unitName || p.groupName || p.departmentName || p.unit?.unitName || "CLB";

                const achievement = getParticipantAchievement(memberId);
                const hasAchievement = !!achievement;

                return (
                  <div key={participationId} className="act-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <h3 style={{ color: "#333", margin: "0 0 4px 0" }}>{memberName}</h3>
                        <p style={{ margin: 0, fontSize: "14px", color: "#777" }}>
                          💼 {position} &bull; 🏷 {unitName}
                        </p>
                      </div>
                      <span 
                        className="act-badge" 
                        style={{ 
                          backgroundColor: hasAchievement ? "#e8f5e9" : "#ffebee", 
                          color: hasAchievement ? "#2e7d32" : "#d32f2f",
                          fontWeight: "bold"
                        }}
                      >
                        {hasAchievement ? "Đã trao" : "Chưa trao"}
                      </span>
                    </div>

                    <div style={{ fontSize: "14px", color: "#666", display: "flex", flexDirection: "column", gap: "6px", backgroundColor: "#fcfcfc", padding: "12px", borderRadius: "6px" }}>
                      {email && <div><b>Email:</b> {email}</div>}
                      {phone && <div><b>SĐT:</b> {phone}</div>}
                      {hasAchievement && (
                        <div style={{ borderTop: "1px solid #eee", paddingTop: "8px", marginTop: "4px" }}>
                          <div style={{ color: "#d81b60", fontWeight: "600", marginBottom: "2px" }}>
                            🏆 {achievement.title || achievement.achievementName}
                          </div>
                          {achievement.description && <div><b>Mô tả:</b> {achievement.description}</div>}
                          <div style={{ fontSize: "12px", color: "#888", marginTop: "4px" }}>
                            Ngày trao: {achievement.achievementDate || achievement.createdAt}
                          </div>
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "auto" }}>
                      {hasAchievement ? (
                        <button className="act-btn-outline" onClick={() => handleOpenEdit(p, achievement)}>
                          Sửa thành tích
                        </button>
                      ) : (
                        <button className="act-btn-primary" onClick={() => handleOpenAward(p)}>
                          Trao thành tích
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* PopUp / Modal Trao & Sửa thành tích */}
      {isModalOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "8px", width: "500px", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ color: "#d81b60", margin: 0 }}>
                {isEditMode ? "Sửa Thành tích" : "Trao Thành tích"}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer", color: "#666" }}
              >
                &times;
              </button>
            </div>

            <p style={{ fontSize: "14px", color: "#666", marginBottom: "16px" }}>
              Thành viên: <strong>{selectedParticipant?.memberName || selectedParticipant?.fullName}</strong>
            </p>

            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: "bold" }}>Tên thành tích *</label>
                <input 
                  type="text" 
                  name="title" 
                  value={formData.title} 
                  onChange={handleInputChange} 
                  style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} 
                  required 
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: "bold" }}>Mô tả</label>
                <textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleInputChange} 
                  style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px", resize: "vertical" }} 
                  rows="3" 
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: "bold" }}>Ngày ghi nhận *</label>
                <input 
                  type="date" 
                  name="achievementDate" 
                  value={formData.achievementDate} 
                  onChange={handleInputChange} 
                  style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} 
                  required 
                />
              </div>

              {isEditMode && (
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontWeight: "bold" }}>Trạng thái</label>
                  <select 
                    name="status" 
                    value={formData.status} 
                    onChange={handleInputChange} 
                    style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
                  >
                    <option value="active">Đang hiển thị</option>
                    <option value="inactive">Tạm ẩn</option>
                  </select>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "16px" }}>
                <button type="button" className="act-btn-outline" onClick={() => setIsModalOpen(false)}>
                  Hủy
                </button>
                <button type="submit" className="act-btn-primary">
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default ClubAchievements;
