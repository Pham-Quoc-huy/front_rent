// Logout page functionality
document.addEventListener("DOMContentLoaded", function () {
  // Perform logout
  performLogout();
});

async function performLogout() {
  try {
    showLoading();

    // Call logout API if user is authenticated
    if (authManager.isAuthenticated()) {
      try {
        await authService.logout();
      } catch (error) {
        console.error("Logout API error:", error);
        // Continue with local logout even if API fails
      }
    }

    // Clear local authentication data
    authManager.clearAuth();

    hideLoading();
    showSuccess("Đã đăng xuất thành công!");

    // Redirect to home page
    setTimeout(() => {
      window.location.href = "index.html";
    }, 2000);
  } catch (error) {
    hideLoading();
    console.error("Logout error:", error);

    // Force logout even if there's an error
    authManager.clearAuth();
    showSuccess("Đã đăng xuất thành công!");

    setTimeout(() => {
      window.location.href = "index.html";
    }, 2000);
  }
}
