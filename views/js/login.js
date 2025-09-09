// Login page functionality
document.addEventListener("DOMContentLoaded", function () {
  // Toggle form functionality
  const registerBtn = document.getElementById("register");
  const loginBtn = document.getElementById("login");
  const container = document.getElementById("container");

  if (registerBtn) {
    registerBtn.addEventListener("click", () => {
      container.classList.add("active");
    });
  }

  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      container.classList.remove("active");
    });
  }

  // Login form submission
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const email = document.getElementById("loginEmail").value;
      const password = document.getElementById("loginPassword").value;

      // Clear previous errors
      clearErrors("login");

      // Validate input
      if (!validateLoginForm(email, password)) {
        return;
      }

      try {
        showLoading();

        const response = await authService.login(email, password);

        // Kiểm tra response có hợp lệ không
        if (!response) {
          throw new Error("Không có phản hồi từ server");
        }

        if (!response.success) {
          throw new Error(response.message || "Đăng nhập thất bại");
        }

        if (!response.user || !response.token) {
          throw new Error("Dữ liệu đăng nhập không hợp lệ");
        }

        // Lưu thông tin đăng nhập
        authManager.saveAuth(response.token, response.user);

        hideLoading();
        showSuccess(
          `Chào mừng ${response.user.fullName || response.user.email}!`
        );

        // Redirect based on role
        setTimeout(() => {
          if (response.user.role === "ADMIN") {
            redirectToAdmin();
          } else {
            redirectToHome();
          }
        }, 1500);
      } catch (error) {
        hideLoading();
        showError(error.message || "Đăng nhập thất bại");
      }
    });
  }

  // Register form submission
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const userData = {
        fullName: document.getElementById("registerName").value,
        email: document.getElementById("registerEmail").value,
        phone: document.getElementById("registerPhone").value,
        address: document.getElementById("registerAddress").value,
        password: document.getElementById("registerPassword").value,
      };

      // Clear previous errors
      clearErrors("register");

      // Validate input
      if (!validateRegisterForm(userData)) {
        return;
      }

      try {
        showLoading();

        const response = await authService.register(userData);

        hideLoading();
        showSuccess("Đăng ký thành công! Vui lòng đăng nhập.");

        // Switch to login form
        setTimeout(() => {
          container.classList.remove("active");
        }, 1500);
      } catch (error) {
        hideLoading();
        showError(error.message || "Đăng ký thất bại");
      }
    });
  }
});

// Validation functions
function validateLoginForm(email, password) {
  let isValid = true;

  if (!email) {
    showFieldError("loginEmail-error", "Vui lòng nhập email");
    isValid = false;
  } else if (!isValidEmail(email)) {
    showFieldError("loginEmail-error", "Email không hợp lệ");
    isValid = false;
  }

  if (!password) {
    showFieldError("loginPassword-error", "Vui lòng nhập mật khẩu");
    isValid = false;
  } else if (password.length < 6) {
    showFieldError("loginPassword-error", "Mật khẩu phải có ít nhất 6 ký tự");
    isValid = false;
  }

  return isValid;
}

function validateRegisterForm(userData) {
  let isValid = true;

  if (!userData.fullName) {
    showFieldError("registerName-error", "Vui lòng nhập họ và tên");
    isValid = false;
  }

  if (!userData.email) {
    showFieldError("registerEmail-error", "Vui lòng nhập email");
    isValid = false;
  } else if (!isValidEmail(userData.email)) {
    showFieldError("registerEmail-error", "Email không hợp lệ");
    isValid = false;
  }

  if (!userData.phone) {
    showFieldError("registerPhone-error", "Vui lòng nhập số điện thoại");
    isValid = false;
  } else if (!isValidPhone(userData.phone)) {
    showFieldError("registerPhone-error", "Số điện thoại không hợp lệ");
    isValid = false;
  }

  if (!userData.address) {
    showFieldError("registerAddress-error", "Vui lòng nhập địa chỉ");
    isValid = false;
  }

  if (!userData.password) {
    showFieldError("registerPassword-error", "Vui lòng nhập mật khẩu");
    isValid = false;
  } else if (userData.password.length < 6) {
    showFieldError(
      "registerPassword-error",
      "Mật khẩu phải có ít nhất 6 ký tự"
    );
    isValid = false;
  }

  return isValid;
}

// Utility functions
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidPhone(phone) {
  const phoneRegex = /^[0-9]{10,11}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
}

function showFieldError(elementId, message) {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = "block";
  }
}

function clearErrors(formType) {
  const errorElements = document.querySelectorAll(
    `#${formType}Form .error-msg`
  );
  errorElements.forEach((element) => {
    element.textContent = "";
    element.style.display = "none";
  });
}

// Toggle password visibility
function togglePassword(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);

  if (input.type === "password") {
    input.type = "text";
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  } else {
    input.type = "password";
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  }
}

// Google login (placeholder)
function loginWithGoogle() {
  showError("Tính năng đăng nhập Google đang được phát triển");
  // TODO: Implement Google OAuth
}
