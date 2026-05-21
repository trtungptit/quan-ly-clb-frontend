import { useNavigate } from "react-router-dom";

function ForbiddenPage() {
  const navigate = useNavigate();

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      gap: "1rem",
      fontFamily: "sans-serif",
      background: "#f4f6fb",
    }}>
      <h1 style={{ fontSize: "5rem", margin: 0, color: "#d9534f" }}>403</h1>
      <h2 style={{ margin: 0, color: "#333" }}>Không có quyền truy cập</h2>
      <p style={{ color: "#666" }}>
        Bạn không có quyền truy cập vào trang này.
      </p>
      <button
        onClick={() => navigate(-1)}
        style={{
          padding: "0.6rem 1.4rem",
          background: "#e84040",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "1rem",
        }}
      >
        Quay lại
      </button>
    </div>
  );
}

export default ForbiddenPage;
