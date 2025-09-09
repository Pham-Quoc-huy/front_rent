// Map page functionality
let map = null;
let stations = [];
let userLocation = null;

document.addEventListener("DOMContentLoaded", function () {
  // Check authentication
  if (!authManager.isAuthenticated()) {
    showError("Vui lòng đăng nhập để xem bản đồ");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
    return;
  }

  initializeMap();
  loadStations();
  getUserLocation();
});

function initializeMap() {
  // Initialize Leaflet map
  map = L.map("map").setView([21.0285, 105.8542], 10); // Default to Hanoi

  // Add OpenStreetMap tiles
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(map);

  // Add user location marker when available
  if (userLocation) {
    L.marker([userLocation.lat, userLocation.lng])
      .addTo(map)
      .bindPopup("Vị trí của bạn")
      .openPopup();
  }
}

async function loadStations() {
  try {
    const response = await fetch("http://localhost:8080/api/stations");
    if (!response.ok) {
      throw new Error(`Backend không phản hồi: ${response.status}`);
    }

    stations = await response.json();
    displayStationsOnMap();
    displayStationsList();
  } catch (error) {
    console.error("Error loading stations:", error);
    showError("Không thể tải danh sách trạm xe");
  }
}

function displayStationsOnMap() {
  // Clear existing markers
  map.eachLayer((layer) => {
    if (layer instanceof L.Marker) {
      map.removeLayer(layer);
    }
  });

  // Add station markers
  stations.forEach((station) => {
    // Convert city to coordinates (simplified mapping)
    const coords = getCityCoordinates(station.city);

    const marker = L.marker([coords.lat, coords.lng]).addTo(map).bindPopup(`
        <div class="station-popup">
          <h3>${station.location}</h3>
          <p><strong>Thành phố:</strong> ${station.city}</p>
          <p><strong>Xe có sẵn:</strong> ${station.availableBikes}/${station.totalBikes}</p>
          <button onclick="bookFromMap(${station.id})" class="btn-book-popup">
            Đặt xe
          </button>
        </div>
      `);

    // Add click event to marker
    marker.on("click", function () {
      selectStation(station.id);
    });
  });

  // Fit map to show all stations
  if (stations.length > 0) {
    const group = new L.featureGroup();
    stations.forEach((station) => {
      const coords = getCityCoordinates(station.city);
      group.addLayer(L.marker([coords.lat, coords.lng]));
    });
    map.fitBounds(group.getBounds().pad(0.1));
  }
}

function displayStationsList() {
  const container = document.getElementById("stations-list");
  if (!container) return;

  const stationsHTML = stations
    .map(
      (station) => `
    <div class="station-item" onclick="selectStation(${station.id})">
      <div class="station-info">
        <h4>${station.location}</h4>
        <p class="station-city">${station.city}</p>
        <div class="station-availability">
          <span class="available">${station.availableBikes} xe có sẵn</span>
          <span class="total">/ ${station.totalBikes} tổng cộng</span>
        </div>
      </div>
      <div class="station-action">
        <button class="btn-book" onclick="bookFromMap(${station.id})">
          Đặt xe
        </button>
      </div>
    </div>
  `
    )
    .join("");

  container.innerHTML = stationsHTML;
}

function getCityCoordinates(city) {
  // Simplified coordinate mapping for Vietnamese cities
  const cityCoords = {
    "Hà Nội": { lat: 21.0285, lng: 105.8542 },
    "TP.HCM": { lat: 10.8231, lng: 106.6297 },
    "Đà Nẵng": { lat: 16.0544, lng: 108.2022 },
    "Nha Trang": { lat: 12.2388, lng: 109.1967 },
    "Vũng Tàu": { lat: 10.3459, lng: 107.0843 },
  };

  return cityCoords[city] || { lat: 21.0285, lng: 105.8542 }; // Default to Hanoi
}

function selectStation(stationId) {
  const station = stations.find((s) => s.id === stationId);
  if (!station) return;

  const coords = getCityCoordinates(station.city);
  map.setView([coords.lat, coords.lng], 15);

  // Highlight selected station in list
  document.querySelectorAll(".station-item").forEach((item) => {
    item.classList.remove("selected");
  });

  const selectedItem = document.querySelector(
    `[onclick="selectStation(${stationId})"]`
  );
  if (selectedItem) {
    selectedItem.classList.add("selected");
  }
}

function bookFromMap(stationId) {
  if (!authManager.isAuthenticated()) {
    showError("Vui lòng đăng nhập để đặt xe");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
    return;
  }

  window.location.href = `booking.html?station=${stationId}`;
}

function getUserLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        // Add user location marker
        L.marker([userLocation.lat, userLocation.lng])
          .addTo(map)
          .bindPopup("Vị trí của bạn")
          .openPopup();

        // Center map on user location
        map.setView([userLocation.lat, userLocation.lng], 13);
      },
      (error) => {
        console.error("Error getting user location:", error);
        // Continue without user location
      }
    );
  }
}

function searchStations() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  const query = searchInput.value.toLowerCase();
  const filteredStations = stations.filter(
    (station) =>
      station.location.toLowerCase().includes(query) ||
      station.city.toLowerCase().includes(query)
  );

  // Update map markers
  displayFilteredStationsOnMap(filteredStations);

  // Update stations list
  displayFilteredStationsList(filteredStations);
}

function displayFilteredStationsOnMap(filteredStations) {
  // Clear existing markers
  map.eachLayer((layer) => {
    if (layer instanceof L.Marker) {
      map.removeLayer(layer);
    }
  });

  // Add filtered station markers
  filteredStations.forEach((station) => {
    const coords = getCityCoordinates(station.city);

    const marker = L.marker([coords.lat, coords.lng]).addTo(map).bindPopup(`
        <div class="station-popup">
          <h3>${station.location}</h3>
          <p><strong>Thành phố:</strong> ${station.city}</p>
          <p><strong>Xe có sẵn:</strong> ${station.availableBikes}/${station.totalBikes}</p>
          <button onclick="bookFromMap(${station.id})" class="btn-book-popup">
            Đặt xe
          </button>
        </div>
      `);
  });

  // Fit map to show filtered stations
  if (filteredStations.length > 0) {
    const group = new L.featureGroup();
    filteredStations.forEach((station) => {
      const coords = getCityCoordinates(station.city);
      group.addLayer(L.marker([coords.lat, coords.lng]));
    });
    map.fitBounds(group.getBounds().pad(0.1));
  }
}

function displayFilteredStationsList(filteredStations) {
  const container = document.getElementById("stations-list");
  if (!container) return;

  const stationsHTML = filteredStations
    .map(
      (station) => `
    <div class="station-item" onclick="selectStation(${station.id})">
      <div class="station-info">
        <h4>${station.location}</h4>
        <p class="station-city">${station.city}</p>
        <div class="station-availability">
          <span class="available">${station.availableBikes} xe có sẵn</span>
          <span class="total">/ ${station.totalBikes} tổng cộng</span>
        </div>
      </div>
      <div class="station-action">
        <button class="btn-book" onclick="bookFromMap(${station.id})">
          Đặt xe
        </button>
      </div>
    </div>
  `
    )
    .join("");

  container.innerHTML = stationsHTML;
}
