// API Configuration
const API_BASE_URL = "http://localhost:8080/api";

// Utility function để tạo headers
function getHeaders() {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

// Utility function để xử lý response
async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `HTTP error! status: ${response.status}`
    );
  }
  return response.json();
}

// Auth Service
const authService = {
  // Đăng nhập
  async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  // Đăng ký
  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  // Đăng nhập Google
  async loginWithGoogle(googleData) {
    const response = await fetch(`${API_BASE_URL}/auth/google`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(googleData),
    });
    return handleResponse(response);
  },

  // Kiểm tra token
  async validateToken() {
    const response = await fetch(`${API_BASE_URL}/auth/validate`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Đăng xuất
  async logout() {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },
};

// Station Service
const stationService = {
  // Lấy tất cả trạm
  async getAllStations() {
    const response = await fetch(`${API_BASE_URL}/stations/all`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Lấy trạm theo ID
  async getStationById(stationId) {
    const response = await fetch(`${API_BASE_URL}/stations/${stationId}`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Tìm trạm theo thành phố
  async getStationsByCity(city) {
    const response = await fetch(`${API_BASE_URL}/stations/city/${city}`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Tìm trạm có xe
  async getAvailableStations() {
    const response = await fetch(`${API_BASE_URL}/stations/available`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },
};

// Booking Service
const bookingService = {
  // Tạo booking
  async createBooking(bookingData) {
    const response = await fetch(`${API_BASE_URL}/bookings/create`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(bookingData),
    });
    return handleResponse(response);
  },

  // Lấy booking của user
  async getMyBookings() {
    const response = await fetch(`${API_BASE_URL}/bookings/my-bookings`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Lấy booking của user hiện tại
  async getUserBookings(userEmail) {
    const response = await fetch(`${API_BASE_URL}/bookings/my-bookings`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Lấy booking theo ID
  async getBookingById(bookingId) {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Hủy booking
  async cancelBooking(bookingId) {
    const response = await fetch(
      `${API_BASE_URL}/bookings/${bookingId}/cancel`,
      {
        method: "POST",
        headers: getHeaders(),
      }
    );
    return handleResponse(response);
  },

  // Hoàn thành booking
  async completeBooking(bookingId) {
    const response = await fetch(
      `${API_BASE_URL}/bookings/${bookingId}/complete`,
      {
        method: "POST",
        headers: getHeaders(),
      }
    );
    return handleResponse(response);
  },

  // Cập nhật trạng thái booking
  async updateBookingStatus(bookingId, status) {
    const response = await fetch(
      `${API_BASE_URL}/bookings/${bookingId}/status`,
      {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      }
    );
    return handleResponse(response);
  },
};

// Payment Service
const paymentService = {
  // Tạo payment
  async createPayment(paymentData) {
    const response = await fetch(`${API_BASE_URL}/payments/create`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(paymentData),
    });
    return handleResponse(response);
  },

  // Tạo payment thành công ngay lập tức
  async createSuccessfulPayment(paymentData) {
    const response = await fetch(
      `${API_BASE_URL}/payments/invoice/${paymentData.invoiceId}/create-success`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(paymentData),
      }
    );
    return handleResponse(response);
  },

  // Lấy payment theo ID
  async getPaymentById(paymentId) {
    const response = await fetch(`${API_BASE_URL}/payments/${paymentId}`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Lấy QR code lấy xe
  async getPickupQRCode(invoiceId) {
    const response = await fetch(
      `${API_BASE_URL}/payments/invoice/${invoiceId}/pickup-qr`,
      {
        method: "GET",
        headers: getHeaders(),
      }
    );
    return handleResponse(response);
  },
};

// QR Code Service
const qrService = {
  // Quét QR code
  async scanQRCode(qrData) {
    const response = await fetch(`${API_BASE_URL}/qr/scan`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ qrCode: qrData }),
    });
    return handleResponse(response);
  },

  // Tạo QR code
  async generateQRCode(invoiceId, type) {
    const response = await fetch(`${API_BASE_URL}/qr/generate`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ invoiceId, type }),
    });
    return handleResponse(response);
  },
};

// Invoice Service
const invoiceService = {
  // Tạo hóa đơn từ booking
  async createInvoiceFromBooking(bookingId) {
    const response = await fetch(
      `${API_BASE_URL}/invoices/create-from-booking/${bookingId}`,
      {
        method: "POST",
        headers: getHeaders(),
      }
    );
    return handleResponse(response);
  },

  // Lấy hóa đơn theo booking ID
  async getInvoiceByBookingId(bookingId) {
    const response = await fetch(
      `${API_BASE_URL}/invoices/booking/${bookingId}`,
      {
        method: "GET",
        headers: getHeaders(),
      }
    );
    return handleResponse(response);
  },

  // Lấy hóa đơn theo ID
  async getInvoiceById(invoiceId) {
    const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Lấy hóa đơn của user hiện tại
  async getMyInvoices() {
    const response = await fetch(`${API_BASE_URL}/invoices/my-invoices`, {
      method: "GET",
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Tạo QR code cho invoice
  async generateQRCode(invoiceId, type = "PICKUP") {
    const response = await fetch(`${API_BASE_URL}/qr/generate`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ invoiceId, type }),
    });
    return handleResponse(response);
  },
};

// Export services để sử dụng trong các file khác
window.authService = authService;
window.stationService = stationService;
window.bookingService = bookingService;
window.paymentService = paymentService;
window.qrService = qrService;
window.invoiceService = invoiceService;
