import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./loginPage.css";

function LoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const username = formData.username.trim();
    const password = formData.password.trim();

    if (!username || !password) {
      setError("Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
      return;
    }

    if (username === "member" && password === "123") {
      navigate("/member/dashboard");
      return;
    }

    if (username === "manager" && password === "123") {
      navigate("/manager/dashboard");
      return;
    }

    if (username === "admin" && password === "123") {
      navigate("/admin/dashboard");
      return;
    }

    setError("Sai tài khoản hoặc mật khẩu.");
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

              <button type="submit" className="login-btn">
                Đăng nhập
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
