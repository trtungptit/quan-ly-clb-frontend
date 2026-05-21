import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

import "./loginPage.css";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api`;

function LoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const navigateByRole = (role) => {
    if (role === "member") {
      navigate("/member/dashboard");
    } else if (["group_leader", "group_deputy", "department_leader", "department_deputy"].includes(role)) {
      navigate("/manager/unit-registrations");
    } else if (role === "club_leader") {
      navigate("/club/dashboard");
    } else if (role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/forbidden");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const username = formData.username.trim();
    const password = formData.password.trim();

    if (!username || !password) {
      setError("Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // --- Gọi backend API ---
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        // Lưu token nếu backend trả về
        if (data.token) localStorage.setItem("token", data.token);

        // Map đủ field từ backend response vào currentUser
        const currentUser = {
          userId:      data.userId      || data.accountId || data.id || "",
          memberId:    data.memberId    || "",
          username:    data.username    || username,
          role:        data.role        || "",
          status:      data.status      || "active",
          fullName:    data.fullName    || data.memberFullName || "",
          email:       data.email       || "",
          phone:       data.phone       || "",
          gender:      data.gender      || "",
          dateOfBirth: data.dateOfBirth || "",
        };

        login(currentUser);
        navigateByRole(currentUser.role);
        return;
      }

      // Backend trả lỗi (401, 403...)
      let errMsg = "Sai tài khoản, mật khẩu hoặc tài khoản bị khóa.";
      try {
        const errData = await response.json();
        errMsg = errData.message || errData.error || errMsg;
      } catch { /* ignore */ }
      setError(errMsg);

    } catch (fetchErr) {
      console.error("Lỗi đăng nhập:", fetchErr);
      setError("Không thể kết nối đến hệ thống máy chủ (Backend offline hoặc lỗi mạng).");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <header className="login-header">
        <div className="header-brand">
          <h2>Quản lý thành viên CLB</h2>
          <p>Hệ thống quản lý và theo dõi hoạt động câu lạc bộ</p>
        </div>

        <div className="header-actions">
          <button className="header-btn active-header-btn">Đăng nhập</button>
        </div>
      </header>

      <main className="login-main">
        <div className="login-card">
          <div className="login-top-title">Đăng nhập</div>

          <div className="login-content">
            <p className="login-subtitle">
              Đăng nhập để tiếp tục sử dụng hệ thống quản lý thành viên CLB
            </p>

            <form className="login-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="username">Tài khoản</label>
                <input
                  id="username"
                  type="text"
                  name="username"
                  placeholder="Nhập tài khoản của bạn"
                  value={formData.username}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Mật khẩu</label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="Nhập mật khẩu"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              {error && <p className="error-text">{error}</p>}

              <button
                type="submit"
                className="login-btn"
                disabled={isLoading}
                style={{ opacity: isLoading ? 0.7 : 1 }}
              >
                {isLoading ? "Đang xử lý..." : "Đăng nhập"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
