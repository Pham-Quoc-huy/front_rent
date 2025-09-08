// QR Scanner functionality
let scanner = null;

document.addEventListener("DOMContentLoaded", function () {
  // Check authentication
  if (!authManager.isAuthenticated()) {
    showError("Vui lòng đăng nhập để sử dụng tính năng này");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
    return;
  }

  initializeScanner();
});

function initializeScanner() {
  const videoElement = document.getElementById("qr-video");
  const resultElement = document.getElementById("qr-result");

  if (!videoElement) {
    console.error("Video element not found");
    return;
  }

  // Check if browser supports camera
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showError("Trình duyệt không hỗ trợ camera");
    return;
  }

  // Start camera
  navigator.mediaDevices
    .getUserMedia({ video: { facingMode: "environment" } })
    .then((stream) => {
      videoElement.srcObject = stream;
      videoElement.play();

      // Initialize QR code scanner
      scanner = new QrScanner(
        videoElement,
        (result) => {
          handleQRResult(result);
        },
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
        }
      );

      scanner.start();
    })
    .catch((error) => {
      console.error("Error accessing camera:", error);
      showError("Không thể truy cập camera. Vui lòng cho phép quyền camera.");
    });
}

function handleQRResult(result) {
  console.log("QR Code detected:", result);

  const resultElement = document.getElementById("qr-result");
  if (resultElement) {
    resultElement.innerHTML = `
      <div class="qr-result-content">
        <h3>QR Code đã được quét!</h3>
        <p><strong>Nội dung:</strong> ${result}</p>
        <button onclick="processQRCode('${result}')" class="btn btn-primary">
          Xử lý QR Code
        </button>
        <button onclick="scanAgain()" class="btn btn-secondary">
          Quét lại
        </button>
      </div>
    `;
  }

  // Stop scanner
  if (scanner) {
    scanner.stop();
  }
}

async function processQRCode(qrData) {
  try {
    showLoading();

    // Process QR code with backend
    const response = await qrService.scanQRCode(qrData);

    hideLoading();

    if (response.success) {
      showSuccess(response.message || "Xử lý QR Code thành công!");

      // Redirect based on QR type
      if (response.redirectUrl) {
        setTimeout(() => {
          window.location.href = response.redirectUrl;
        }, 1500);
      }
    } else {
      showError(response.message || "QR Code không hợp lệ");
    }
  } catch (error) {
    hideLoading();
    showError(error.message || "Lỗi xử lý QR Code");
  }
}

function scanAgain() {
  const resultElement = document.getElementById("qr-result");
  if (resultElement) {
    resultElement.innerHTML = "";
  }

  if (scanner) {
    scanner.start();
  }
}

function stopScanner() {
  if (scanner) {
    scanner.stop();
  }

  const videoElement = document.getElementById("qr-video");
  if (videoElement && videoElement.srcObject) {
    const stream = videoElement.srcObject;
    const tracks = stream.getTracks();
    tracks.forEach((track) => track.stop());
    videoElement.srcObject = null;
  }
}

// Clean up when page unloads
window.addEventListener("beforeunload", stopScanner);
