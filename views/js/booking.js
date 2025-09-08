// Booking page functionality
document.addEventListener("DOMContentLoaded", function () {
  // Load header and footer
  loadComponent("include-header", "header.html");
  loadComponent("include-footer", "footer.html");

  // Check authentication
  if (!authManager.isAuthenticated()) {
    showError("Vui lòng đăng nhập để đặt xe");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
    return;
  }

  // Get station ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const stationId = urlParams.get("station");

  if (stationId) {
    loadStationInfo(stationId);
  } else {
    showError("Không tìm thấy thông tin trạm xe");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1500);
  }

  // Update booking info when quantity changes
  const bikeQuantitySelect = document.getElementById("bikeQuantity");
  if (bikeQuantitySelect) {
    bikeQuantitySelect.addEventListener("change", updateBookingInfo);
  }

  // Booking form submission
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const bookingData = {
        stationId: parseInt(stationId),
        bikeQuantity: parseInt(document.getElementById("bikeQuantity").value),
        notes: document.getElementById("notes").value,
      };

      try {
        showLoading();

        const response = await bookingService.createBooking(bookingData);

        hideLoading();
        showSuccess("Đặt xe thành công!");

        setTimeout(() => {
          window.location.href = `profile.html`;
        }, 1500);
      } catch (error) {
        hideLoading();
        showError(error.message || "Đặt xe thất bại");
      }
    });
  }
});

// Load station information
async function loadStationInfo(stationId) {
  try {
    const station = await stationService.getStationById(stationId);

    // Update UI with station info
    const stationName = document.getElementById("stationName");
    const stationAddress = document.getElementById("stationAddress");
    const availableBikes = document.getElementById("availableBikes");
    const selectedStation = document.getElementById("selectedStation");

    if (stationName) stationName.textContent = station.location;
    if (stationAddress) stationAddress.textContent = station.address;
    if (availableBikes) availableBikes.textContent = station.availableBikes;
    if (selectedStation) selectedStation.textContent = station.location;

    // Update booking time
    updateBookingInfo();
  } catch (error) {
    console.error("Error loading station info:", error);
    showError("Không thể tải thông tin trạm xe");
  }
}

// Update booking information
function updateBookingInfo() {
  const selectedQuantity = document.getElementById("selectedQuantity");
  const bookingTime = document.getElementById("bookingTime");

  if (selectedQuantity) {
    const quantity = document.getElementById("bikeQuantity").value;
    selectedQuantity.textContent = quantity + " xe";
  }

  if (bookingTime) {
    const now = new Date();
    const timeString = now.toLocaleString("vi-VN");
    bookingTime.textContent = timeString;
  }
}

// Go back function
function goBack() {
  window.history.back();
}

// Calculate booking duration and price
function calculatePrice() {
  const startTime = document.getElementById("startTime").value;
  const endTime = document.getElementById("endTime").value;
  const bikeType = document.getElementById("bikeType").value;

  if (!startTime || !endTime) return;

  const start = new Date(`2000-01-01T${startTime}`);
  const end = new Date(`2000-01-01T${endTime}`);

  if (end <= start) {
    document.getElementById("totalPrice").textContent =
      "Thời gian không hợp lệ";
    return;
  }

  const duration = (end - start) / (1000 * 60 * 60); // hours
  const basePrice = bikeType === "electric" ? 50000 : 30000;
  const totalPrice = Math.ceil(duration) * basePrice;

  document.getElementById(
    "totalPrice"
  ).textContent = `${totalPrice.toLocaleString()} VNĐ`;
}

// Add event listeners for price calculation
document.addEventListener("DOMContentLoaded", function () {
  const startTimeInput = document.getElementById("startTime");
  const endTimeInput = document.getElementById("endTime");
  const bikeTypeSelect = document.getElementById("bikeType");

  if (startTimeInput) {
    startTimeInput.addEventListener("change", calculatePrice);
  }
  if (endTimeInput) {
    endTimeInput.addEventListener("change", calculatePrice);
  }
  if (bikeTypeSelect) {
    bikeTypeSelect.addEventListener("change", calculatePrice);
  }
});
