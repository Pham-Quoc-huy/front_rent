// Authentication Management
class AuthManager {
  constructor() {
    this.token = localStorage.getItem("token");
    this.user = JSON.parse(localStorage.getItem("user") || "null");
    this.init();
  }

  init() {
    // Kiểm tra token khi load trang
    if (this.token) {
      this.validateToken();
    }
  }

  // Lưu thông tin đăng nhập
  saveAuth(token, user) {
    this.token = token;
    this.user = user;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
  }

  // Xóa thông tin đăng nhập
  clearAuth() {
    this.token = null;
    this.user = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  // Kiểm tra đã đăng nhập chưa
  isAuthenticated() {
    return !!this.token && !!this.user;
  }

  // Kiểm tra token còn hợp lệ không
  async validateToken() {
    if (!this.token) return false;

    try {
      const response = await authService.validateToken();
      this.user = response.user;
      localStorage.setItem("user", JSON.stringify(response.user));
      return true;
    } catch (error) {
      console.error("Token validation failed:", error);
      this.clearAuth();
      return false;
    }
  }

  // Lấy thông tin user hiện tại
  getCurrentUser() {
    return this.user;
  }

  // Kiểm tra quyền admin
  isAdmin() {
    return this.user && this.user.role === "ADMIN";
  }
}

// Tạo instance global
const authManager = new AuthManager();

// Utility functions
function showError(message) {
  // Sử dụng SweetAlert2 nếu có, nếu không thì alert
  if (typeof Swal !== "undefined") {
    Swal.fire({
      icon: "error",
      title: "Lỗi",
      text: message,
    });
  } else {
    alert("Lỗi: " + message);
  }
}

function showSuccess(message) {
  if (typeof Swal !== "undefined") {
    Swal.fire({
      icon: "success",
      title: "Thành công",
      text: message,
    });
  } else {
    alert("Thành công: " + message);
  }
}

function showLoading() {
  if (typeof Swal !== "undefined") {
    Swal.fire({
      title: "Đang xử lý...",
      allowOutsideClick: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
  }
}

function hideLoading() {
  if (typeof Swal !== "undefined") {
    Swal.close();
  }
}

// Redirect functions
function redirectToLogin() {
  window.location.href = "login.html";
}

function redirectToHome() {
  window.location.href = "index.html";
}

function redirectToAdmin() {
  window.location.href = "admin.html";
}

// Check authentication on page load
function checkAuth() {
  if (!authManager.isAuthenticated()) {
    redirectToLogin();
    return false;
  }
  return true;
}

// Check admin access
function checkAdminAccess() {
  if (!authManager.isAuthenticated()) {
    redirectToLogin();
    return false;
  }

  if (!authManager.isAdmin()) {
    showError("Bạn không có quyền truy cập trang này");
    redirectToHome();
    return false;
  }
  return true;
}
// Export để sử dụng trong các file khác
window.authManager = authManager;
window.showError = showError;
window.showSuccess = showSuccess;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.redirectToLogin = redirectToLogin;
window.redirectToHome = redirectToHome;
window.redirectToAdmin = redirectToAdmin;
window.checkAuth = checkAuth;
window.checkAdminAccess = checkAdminAccess;
