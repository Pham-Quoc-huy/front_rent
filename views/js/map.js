// ====== 1) Cấu hình dữ liệu chi nhánh ======
const branches = [
  { id: 1, name: "Hồ Hoàn Kiếm", position: { lat: 21.37635972212724, lng: 105.81893884025429 }, address: "Hồ Hoàn Kiếm, Hà Nội" },
  { id: 2, name: "Công Viên Thống Nhất", position: { lat: 21.546343386125127, lng: 105.85464440489841 }, address: "Công Viên Thống Nhất, Hà Nội" },
  { id: 3, name: "Bờ Hồ Tây", position: { lat: 21.459774723852835, lng: 105.87277542863397 }, address: "Bờ Hồ Tây, Hà Nội" },
  { id: 4, name: "Phố Đi Bộ Nguyễn Huệ", position: { lat: 10.777711724968215, lng: 106.70396752668493 }, address: "Phố Đi Bộ Nguyễn Huệ, TP Hồ Chí Minh" },
  { id: 5, name: "CV Tao Đàn", position: { lat: 10.778217624379247,  lng: 106.69299892188214 }, address: "Công Viên Tao Đàn, TP Hồ Chí Minh" },
  { id: 6, name: "Bãi Biển Mỹ Khê", position: { lat: 16.3781209277931, lng: 108.29635601416363 }, address: "Bãi Biển Mỹ Khê, Đà Nẵng" },
  { id: 7, name: "Cầu Rồng", position: { lat: 16.335295359502826, lng: 108.18923931846919 }, address: "Cầu Rồng, Đà Nẵng" },
  { id: 8, name: "Bãi Biển Nha Trang", position: { lat: 12.354678018282458, lng: 109.21077739529095 }, address: "Bãi Biển Nha Trang" },
  { id: 9, name: "Công Viên 23/3", position: { lat: 12.365409702761147, lng: 109.19488268144876 }, address: "Công Viên 23/3, Nha Trang" },
  { id: 10, name: "Bãi Biển Vũng Tàu", position: { lat: 10.377991993805669, lng: 107.07375758427146 }, address: "Bãi Biển Vũng Tàu" },
];

// ====== 2) Biến toàn cục ======
let map, infoWindow;
let userLatLng = null;
let userMarker = null;
const branchMarkers = new Map();

// ====== 3) Helper UI ======
const $status = document.getElementById('status');
function showStatus(msg, ms = 2000) {
  $status.textContent = msg;
  $status.style.display = 'block';
  clearTimeout(showStatus._t);
  showStatus._t = setTimeout(() => { $status.style.display = 'none'; }, ms);
}

function haversine(a, b) {
  const toRad = (d) => d * Math.PI / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// ====== 4) Khởi tạo Google Map ======
window.initMap = function initMap() {
  const centerHCM = { lat: 10.7769, lng: 106.7009 };
  map = new google.maps.Map(document.getElementById('map'), {
    center: centerHCM,
    zoom: 12,
    mapTypeControl: false,
    streetViewControl: false,
  });

  infoWindow = new google.maps.InfoWindow();

  renderBranches();
  fitAllMarkers();

  map.addListener('click', (e) => {
    setUserLocation(e.latLng, true);
    showStatus('Đã đặt vị trí xuất phát thủ công.');
  });

  document.getElementById('btn-locate').addEventListener('click', locateMe);
  document.getElementById('btn-nearest').addEventListener('click', suggestNearest);
  document.getElementById('btn-clear').addEventListener('click', clearRoute);
  document.getElementById('btn-branches').addEventListener('click', fitAllMarkers);
};

// ====== 5) Render danh sách chi nhánh ======
function renderBranches() {
  const list = document.getElementById('branch-list');
  list.innerHTML = '';
  branches.forEach((b) => {
    const marker = new google.maps.Marker({
      position: b.position,
      map,
      title: b.name,
    });
    branchMarkers.set(b.id, marker);
    marker.addListener('click', () => selectBranch(b));

    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.id = b.id;
    card.innerHTML = `
      <div class="name">${b.name}</div>
      <div class="addr">${b.address}</div>
      <div class="actions">
        <button class="btn" data-act="focus">Xem trên bản đồ</button>
        <button class="btn primary" data-act="route">Chỉ đường</button>
        <a class="btn" data-act="gmaps" target="_blank">Mở trong Google Maps</a>
      </div>`;
    card.querySelector('[data-act="focus"]').addEventListener('click', () => {
      map.panTo(b.position);
      map.setZoom(15);
      openInfo(b);
      highlightBranch(b.id);
    });
    card.querySelector('[data-act="route"]').addEventListener('click', () => openDirections(b));
    card.querySelector('[data-act="gmaps"]').href =
      `https://www.google.com/maps/dir/?api=1&destination=${b.position.lat},${b.position.lng}`;

    list.appendChild(card);
  });
}

function fitAllMarkers() {
  const bounds = new google.maps.LatLngBounds();
  branches.forEach(b => bounds.extend(b.position));
  if (!bounds.isEmpty()) map.fitBounds(bounds);
}

// ====== 6) InfoWindow cho marker ======
function openInfo(branch) {
  infoWindow.setContent(`
    <div style="min-width:200px">
      <b>${branch.name}</b><br/>${branch.address}<br/>
      <button id="inf-route" style="
        margin-top:6px;
        padding:5px 10px;
        background:#1abc9c;
        color:white;
        border:none;
        border-radius:4px;
        cursor:pointer;
      ">Chỉ đường tới đây</button>
    </div>`);
  const marker = branchMarkers.get(branch.id);
  infoWindow.open({ map, anchor: marker });

  google.maps.event.addListenerOnce(infoWindow, 'domready', () => {
    const btn = document.getElementById('inf-route');
    if (btn) {
      btn.addEventListener('click', () => openDirections(branch));
    }
  });
}

function selectBranch(branch) {
  map.panTo(branch.position);
  map.setZoom(15);
  openInfo(branch);
  highlightBranch(branch.id);
}

// ====== 7) Định vị người dùng ======
function locateMe() {
  if (!('geolocation' in navigator)) {
    showStatus('Trình duyệt không hỗ trợ định vị.');
    return;
  }
  showStatus('Đang lấy vị trí...');
  navigator.geolocation.getCurrentPosition((pos) => {
    const ll = new google.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
    setUserLocation(ll, false);
    showStatus('Đã xác định vị trí của bạn.');
  }, (err) => {
    console.warn(err);
    showStatus('Không lấy được vị trí.');
  }, { enableHighAccuracy: true, timeout: 10000 });
}

function setUserLocation(latLng, isManual = false) {
  userLatLng = latLng instanceof google.maps.LatLng ? latLng : new google.maps.LatLng(latLng);
  if (!userMarker) {
    userMarker = new google.maps.Marker({
      position: userLatLng,
      map,
      title: 'Vị trí của bạn',
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: '#0b57d0',
        fillOpacity: 1,
        strokeWeight: 2,
        strokeColor: '#fff',
      }
    });
  } else {
    userMarker.setPosition(userLatLng);
  }
  map.panTo(userLatLng);
  map.setZoom(14);
}

// ====== 8) Gợi ý chi nhánh gần nhất ======
function suggestNearest() {
  if (!userLatLng) {
    showStatus('Hãy lấy vị trí trước.');
    return;
  }
  const u = { lat: userLatLng.lat(), lng: userLatLng.lng() };
  let best = null, bestDist = Infinity;
  branches.forEach(b => {
    const d = haversine(u, b.position);
    if (d < bestDist) { bestDist = d; best = b; }
  });
  if (best) {
    showStatus(`Gần nhất: ${best.name} (~${bestDist.toFixed(2)} km)`);
    selectBranch(best);
  }
}

// ====== 9) Mở Google Maps với đường đi ======
function openDirections(branch) {
  if (!userLatLng) {
    showStatus('Chưa có vị trí xuất phát.');
    return;
  }
  const origin = `${userLatLng.lat()},${userLatLng.lng()}`;
  const destination = `${branch.position.lat},${branch.position.lng}`;
  const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
  window.open(url, '_blank'); // Mở Google Maps trong tab mới
}

function clearRoute() {
  // Không cần xóa lộ trình vì không vẽ trong bản đồ
  if (!userLatLng) fitAllMarkers();
}

// ====== 10) Highlight card trong sidebar ======
function highlightBranch(id) {
  document.querySelectorAll('#branch-list .card').forEach(c => c.classList.remove('active'));
  const card = document.querySelector(`#branch-list .card[data-id="${id}"]`);
  if (card) card.classList.add('active');
}