// Register page functionality
document.addEventListener("DOMContentLoaded", function () {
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
        confirmPassword: document.getElementById("confirmPassword").value,
      };

      // Clear previous errors
      clearErrors();

      // Validate input
      if (!validateRegisterForm(userData)) {
        return;
      }

      try {
        showLoading();

        const response = await authService.register(userData);

        hideLoading();
        showSuccess("Đăng ký thành công! Vui lòng đăng nhập.");

        // Redirect to login page
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1500);
      } catch (error) {
        hideLoading();
        showError(error.message || "Đăng ký thất bại");
      }
    });
  }
});

// Validation functions
function validateRegisterForm(userData) {
  let isValid = true;

  if (!userData.fullName) {
    showFieldError("registerName-error", "Vui lòng nhập họ và tên");
    isValid = false;
  } else if (userData.fullName.length < 2) {
    showFieldError("registerName-error", "Họ và tên phải có ít nhất 2 ký tự");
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

  if (!userData.confirmPassword) {
    showFieldError("confirmPassword-error", "Vui lòng xác nhận mật khẩu");
    isValid = false;
  } else if (userData.password !== userData.confirmPassword) {
    showFieldError("confirmPassword-error", "Mật khẩu xác nhận không khớp");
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

function clearErrors() {
  const errorElements = document.querySelectorAll(".error-msg");
  errorElements.forEach((element) => {
    element.textContent = "";
    element.style.display = "none";
  });
}

// Toggle password visibility
function togglePassword(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);

  if (input && icon) {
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
}

// Google register (placeholder)
function registerWithGoogle() {
  showError("Tính năng đăng ký Google đang được phát triển");
  // TODO: Implement Google OAuth
}
