import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/**
 * PrivateRoute – bảo vệ route theo trạng thái đăng nhập và role.
 *
 * Props:
 *   allowedRoles?: string[]  – danh sách role được phép truy cập.
 *                              Nếu không truyền thì chỉ cần đăng nhập là đủ.
 */
function PrivateRoute({ allowedRoles }) {
  const { isAuthenticated, currentUser } = useAuth();

  // Chưa đăng nhập → về trang login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Đã đăng nhập nhưng role không hợp lệ → về trang forbidden
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  // Hợp lệ → render children route
  return <Outlet />;
}

export default PrivateRoute;
