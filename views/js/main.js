// Load header and footer
document.addEventListener("DOMContentLoaded", function () {
  loadComponent("include-header", "header.html");
  loadComponent("include-footer", "footer.html");
});

// Load component function
function loadComponent(elementId, filePath) {
  fetch(filePath)
    .then((response) => response.text())
    .then((html) => {
      const element = document.getElementById(elementId);
      if (element) {
        element.innerHTML = html;

        // If loading header, update user info
        if (elementId === "include-header") {
          updateHeaderUserInfo();
        }
      }
    })
    .catch((error) => console.error("Error loading component:", error));
}

// Update header user info after loading
function updateHeaderUserInfo() {
  const user = authManager.getCurrentUser();
  if (user) {
    updateUserUI(user);
  }
}

// Main page functionality
document.addEventListener("DOMContentLoaded", function () {
  // Load stations data
  loadStations();

  // Check authentication
  checkUserAuth();

  // Slider functionality
  let current = 0;
  const slides = document.querySelectorAll("#slideshow .slide");
  const dots = document.querySelectorAll(".slide-dots .dot");
  const total = slides.length;
  let timer;

  function showSlide(idx) {
    // Remove active class and set opacity
    slides.forEach((slide) => {
      slide.classList.remove("active");
      slide.style.opacity = 0;
    });

    // Add active class and set opacity for current slide
    if (slides[idx]) {
      slides[idx].classList.add("active");
      slides[idx].style.opacity = 1;
    }

    // Update dots
    dots.forEach((dot) => dot.classList.remove("active"));
    if (dots[idx]) {
      dots[idx].classList.add("active");
    }
  }

  function nextSlide() {
    current = (current + 1) % total;
    showSlide(current);
  }

  function prevSlide() {
    current = (current - 1 + total) % total;
    showSlide(current);
  }

  function goToSlide(idx) {
    current = idx;
    showSlide(current);
  }

  // Add event listeners for slide buttons
  const nextBtn = document.querySelector(".slide-btn.next");
  const prevBtn = document.querySelector(".slide-btn.prev");

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      nextSlide();
      resetTimer();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      prevSlide();
      resetTimer();
    });
  }

  // Add event listeners for dots
  dots.forEach((dot, i) => {
    dot.addEventListener("click", function () {
      goToSlide(i);
      resetTimer();
    });
  });

  function startTimer() {
    timer = setInterval(nextSlide, 4000);
  }

  function resetTimer() {
    clearInterval(timer);
    startTimer();
  }

  if (total > 0) {
    showSlide(current);
    startTimer();
  }
});

// Load stations from API
async function loadStations() {
  try {
    // Check if backend is running first
    const response = await fetch("http://localhost:8080/api/stations");
    if (!response.ok) {
      throw new Error(`Backend không phản hồi: ${response.status}`);
    }

    const stations = await response.json();
    displayStations(stations);
  } catch (error) {
    console.error("Error loading stations:", error);

    // Show more specific error message
    if (error.message.includes("fetch")) {
      showError(
        "Không thể kết nối đến Backend. Vui lòng kiểm tra Backend có đang chạy không?"
      );
    } else {
      showError("Không thể tải danh sách trạm xe: " + error.message);
    }

    // Show mock data for demo
    showMockStations();
  }
}

// Display stations in the UI
function displayStations(stations) {
  const container = document.getElementById("stations-container");
  if (!container) return;

  if (stations.length === 0) {
    container.innerHTML = "<p>Không có trạm xe nào</p>";
    return;
  }

  const stationsHTML = stations
    .map(
      (station) => `
        <div class="station-card" onclick="goToBooking(${station.id})">
            <div class="station-info">
                <h3>${station.location}</h3>
                <p class="station-city">${station.city}</p>
                <div class="station-availability">
                    <span class="available">${station.availableBikes} xe có sẵn</span>
                    <span class="total">/ ${station.totalBikes} tổng cộng</span>
                </div>
            </div>
            <div class="station-action">
                <button class="btn-book">Đặt xe</button>
            </div>
        </div>
    `
    )
    .join("");

  container.innerHTML = stationsHTML;
}

// Show mock stations for demo
function showMockStations() {
  const container = document.getElementById("stations-container");
  if (!container) return;

  const mockStations = [
    {
      id: 1,
      location: "Trạm Bến Thành",
      city: "Quận 1, TP.HCM",
      availableBikes: 15,
      totalBikes: 20,
    },
    {
      id: 2,
      location: "Trạm Chợ Lớn",
      city: "Quận 5, TP.HCM",
      availableBikes: 8,
      totalBikes: 15,
    },
    {
      id: 3,
      location: "Trạm Thảo Cầm Viên",
      city: "Quận 1, TP.HCM",
      availableBikes: 12,
      totalBikes: 18,
    },
  ];

  displayStations(mockStations);

  // Show info message
  const infoDiv = document.createElement("div");
  infoDiv.className = "backend-info";
  infoDiv.innerHTML = `
    <p><i class="fas fa-info-circle"></i> Đang hiển thị dữ liệu demo. Backend chưa kết nối được.</p>
  `;
  container.parentNode.insertBefore(infoDiv, container);
}

// Check user authentication
function checkUserAuth() {
  const user = authManager.getCurrentUser();
  if (user) {
    // Update UI to show logged in user
    updateUserUI(user);
  }
}

// Update UI based on user status
function updateUserUI(user) {
  // Update header with user info
  const userInfo = document.getElementById("user-info");
  const userIcon = document.getElementById("user-icon");

  if (userInfo && user) {
    userInfo.innerHTML = `
            <span class="welcome-text">Xin chào, <strong>${
              user.fullName || user.email
            }</strong></span>
            <span class="pipe2">|</span>
            <a href="#" onclick="logout()" class="top-bar__right__item">Đăng xuất</a>
        `;

    // Make user icon clickable
    if (userIcon) {
      userIcon.style.cursor = "pointer";
      userIcon.title = "Xem thông tin tài khoản";
    }
  }
}

// Handle user icon click
function handleUserIconClick() {
  if (authManager.isAuthenticated()) {
    // Redirect to profile page
    window.location.href = "profile.html";
  } else {
    // Redirect to login page
    window.location.href = "login.html";
  }
}

// Navigation functions
function goToBooking(stationId) {
  if (!authManager.isAuthenticated()) {
    showError("Vui lòng đăng nhập để đặt xe");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
    return;
  }

  window.location.href = `booking.html?station=${stationId}`;
}

// Logout function
function logout() {
  authManager.clearAuth();
  showSuccess("Đã đăng xuất thành công");
  setTimeout(() => {
    window.location.href = "index.html";
  }, 1500);
}
