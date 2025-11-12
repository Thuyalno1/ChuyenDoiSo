// --- KHỞI TẠO BIẾN VÀ BẢN ĐỒ ---
mapboxgl.accessToken = 'pk.eyJ1IjoiaGF0aGFuZyIsImEiOiJjbWd3YXk4OGMweHRiMm1vbnFyNDltamsyIn0.ZrWbtMcNIKu1zsp-emW3Cg';

const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/navigation-day-v1',
    center: [105.84117, 21.0245],
    zoom: 13
});

let locations = [
    { id: 1, name: "Đại Học Đại Nam", coordinates: [105.757084, 20.947338], image: "https://th.bing.com/th/id/OIP.b06NpPYtsb7FU7PTGMaYTQHaEK?w=237&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3", description: "Chào mừng bạn đến với trường Đại Học Đại Nam" },
    { id: 2, name: "điểm cuối", coordinates: [105.757409, 20.954830], image: "https://via.placeholder.com/400x300?text=Pho+Co+Ha+Noi", description: "Đây là khu Phố cổ Hà Nội, nơi lưu giữ những giá trị văn hóa, lịch sử và kiến trúc độc đáo qua hàng thế kỷ." },
    // { id: 3, name: "Văn Miếu – Quốc Tử Giám", coordinates: [105.8355, 21.0275], image: "https://via.placeholder.com/400x300?text=Van+Mieu", description: "Quốc Tử Giám, được coi là trường đại học đầu tiên của Việt Nam." },
    // { id: 4, name: "Quảng trường Ba Đình – Lăng Bác", coordinates: [105.8344, 21.0366], image: "https://via.placeholder.com/400x300?text=Ba+Dinh", description: "Quảng trường Ba Đình lịch sử, nơi Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập." },
    // { id: 5, name: "Bảo tàng Dân tộc học", coordinates: [105.7987, 21.0402], image: "https://via.placeholder.com/400x300?text=Bao+tang", description: "Bảo tàng Dân tộc học, nơi trưng bày văn hóa 54 dân tộc Việt Nam." },
    // { id: 6, name: "Hồ Tây – Phủ Tây Hồ", coordinates: [105.8239, 21.0664], image: "https://via.placeholder.com/400x300?text=Ho+Tay", description: "Hồ Tây, lá phổi xanh của thành phố Hà Nội." }
];

// --- DOM Elements ---
const managementPanel = document.getElementById('management-panel');
const tourPanel = document.getElementById('tour-panel');
const locationInfoPanel = document.getElementById('location-info-panel');
const locationInfoTitle = document.getElementById('location-info-title');
const locationInfoImage = document.getElementById('location-info-image');
const locationInfoDescription = document.getElementById('location-info-description');
const closeLocationInfoBtn = document.getElementById('close-location-info');
const loader = document.getElementById('loader');
const nameInput = document.getElementById('location-name');
const lngInput = document.getElementById('location-lng');
const latInput = document.getElementById('location-lat');
const imageInput = document.getElementById('location-image');
const descriptionInput = document.getElementById('location-description');
const idInput = document.getElementById('location-id');
const addBtn = document.getElementById('add-location-btn');
const updateBtn = document.getElementById('update-location-btn');
const locationsListDiv = document.getElementById('locations-list');

// --- Global State ---
let pointMarkers = [];
let userBusMarker = null;
let isTourActive = false;
let tourTargetIndex = 0;
let userCurrentCoords = null;
let tempMarker = null;
let optimizedLocations = [];

// --- Local Storage ---
const STORAGE_KEY = 'hanoi_tour_locations_v1';

function saveLocations() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
    } catch (e) {
        console.error('Lỗi lưu locations:', e);
    }
}

function loadLocations() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            locations = JSON.parse(saved);
        }
    } catch (e) {
        console.error('Lỗi tải locations:', e);
    }
}

// --- TAB MANAGEMENT ---
function openTab(event, tabName) {
    if (!event) return;
    event.preventDefault();
    
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => tab.style.display = 'none');
    
    const tabLinks = document.querySelectorAll('.tab-link');
    tabLinks.forEach(link => link.classList.remove('active'));
    
    const activeTab = document.getElementById(tabName);
    if (activeTab) {
        activeTab.style.display = 'block';
    }
    
    if (event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
}

// --- RENDER LOCATIONS ---
function renderLocations() {
    locationsListDiv.innerHTML = '';
    
    pointMarkers.forEach(m => m.remove());
    pointMarkers = [];
    
    locations.forEach(location => {
        // Thêm marker lên bản đồ
        const markerEl = document.createElement('div');
        markerEl.innerHTML = '📍';
        markerEl.style.fontSize = '24px';
        markerEl.style.cursor = 'pointer';
        
        const marker = new mapboxgl.Marker(markerEl)
            .setLngLat(location.coordinates)
            .setPopup(new mapboxgl.Popup().setHTML(`<strong>${location.name}</strong>`))
            .addTo(map);
        
        markerEl.addEventListener('click', () => {
            showLocationInfo(location);
        });
        
        pointMarkers.push(marker);
        
        // Thêm vào danh sách
        const item = document.createElement('div');
        item.className = 'location-item';
        item.innerHTML = `
            <h4>${location.name}</h4>
            <p><small>${location.coordinates[0].toFixed(4)}, ${location.coordinates[1].toFixed(4)}</small></p>
            <div class="actions">
                <button class="edit-btn" onclick="editLocation(${location.id})">
                    <i class="fa-solid fa-pen"></i> Sửa
                </button>
                <button class="delete-btn" onclick="deleteLocation(${location.id})">
                    <i class="fa-solid fa-trash"></i> Xóa
                </button>
            </div>
        `;
        locationsListDiv.appendChild(item);
    });
    
    saveLocations();
}

function clearForm() {
    nameInput.value = '';
    lngInput.value = '';
    latInput.value = '';
    imageInput.value = '';
    descriptionInput.value = '';
    idInput.value = '';
    addBtn.style.display = 'flex';
    updateBtn.style.display = 'none';
    
    if (tempMarker) {
        tempMarker.remove();
        tempMarker = null;
    }
    
    const imagePreview = document.getElementById('image-preview');
    if (imagePreview) {
        imagePreview.style.display = 'none';
    }
}

// --- THÊM ĐIỂM ĐẾN ---
if (addBtn) {
    addBtn.onclick = () => {
        const name = nameInput.value.trim();
        const lng = parseFloat(lngInput.value);
        const lat = parseFloat(latInput.value);
        const image = imageInput.value.trim();
        const description = descriptionInput.value.trim();
        
        if (!name || isNaN(lng) || isNaN(lat)) {
            alert('Vui lòng nhập đầy đủ: Tên, Kinh độ, Vĩ độ');
            return;
        }
        
        const newLocation = {
            id: Math.max(...locations.map(l => l.id || 0), 0) + 1,
            name: name,
            coordinates: [lng, lat],
            image: image || 'https://via.placeholder.com/400x300?text=' + encodeURIComponent(name),
            description: description || 'Không có mô tả'
        };
        
        locations.push(newLocation);
        renderLocations();
        clearForm();
        alert('✅ Thêm điểm đến thành công!');
    };
}

// --- CHỈNH SỬA ĐIỂM ĐẾN ---
window.editLocation = (id) => {
    const location = locations.find(l => l.id === id);
    if (!location) return;
    
    nameInput.value = location.name;
    lngInput.value = location.coordinates[0];
    latInput.value = location.coordinates[1];
    imageInput.value = location.image;
    descriptionInput.value = location.description;
    idInput.value = location.id;
    
    addBtn.style.display = 'none';
    updateBtn.style.display = 'flex';
};

// --- CẬP NHẬT ĐIỂM ĐẾN ---
if (updateBtn) {
    updateBtn.onclick = () => {
        const id = parseInt(idInput.value);
        const index = locations.findIndex(l => l.id === id);
        
        if (index === -1) {
            alert('❌ Không tìm thấy điểm đến');
            return;
        }
        
        locations[index].name = nameInput.value.trim();
        locations[index].coordinates = [parseFloat(lngInput.value), parseFloat(latInput.value)];
        locations[index].image = imageInput.value.trim() || 'https://via.placeholder.com/400x300?text=Location';
        locations[index].description = descriptionInput.value.trim();
        
        renderLocations();
        clearForm();
        alert('✅ Cập nhật điểm đến thành công!');
    };
}

// --- XÓA ĐIỂM ĐẾN ---
window.deleteLocation = (id) => {
    if (confirm('Bạn có chắc chắn muốn xóa địa điểm này?')) {
        locations = locations.filter(l => l.id !== id);
        renderLocations();
        alert('✅ Xóa thành công!');
    }
};

// --- CLICK TRÊN BẢN ĐỒ ĐỂ CHỌN TỌA ĐỘ ---
map.on('click', (e) => {
    lngInput.value = e.lngLat.lng.toFixed(6);
    latInput.value = e.lngLat.lat.toFixed(6);
    
    if (tempMarker) {
        tempMarker.remove();
    }
    
    const markerEl = document.createElement('div');
    markerEl.innerHTML = '📌';
    markerEl.style.fontSize = '28px';
    tempMarker = new mapboxgl.Marker(markerEl)
        .setLngLat([e.lngLat.lng, e.lngLat.lat])
        .addTo(map);
});

// --- SPEECH & LOCATION INFO ---
const synth = window.speechSynthesis;
let vietnameseVoice = null;

synth.onvoiceschanged = () => {
    const voices = synth.getVoices();
    vietnameseVoice = voices.find(v => v.lang.includes('vi-VN')) || voices.find(v => v.lang.includes('vi'));
};

function speak(text) {
    if (synth.speaking) synth.cancel();
    
    const utter = new SpeechSynthesisUtterance(text);
    if (vietnameseVoice) {
        utter.voice = vietnameseVoice;
        utter.lang = 'vi-VN';
    }
    utter.rate = 0.9;
    utter.pitch = 1;
    synth.speak(utter);
}

function showLocationInfo(location) {
    locationInfoTitle.textContent = location.name;
    locationInfoImage.src = location.image;
    locationInfoImage.onerror = () => {
        locationInfoImage.src = 'https://via.placeholder.com/400x300?text=Image+Error';
    };
    locationInfoDescription.textContent = location.description;
    locationInfoPanel.classList.add('show');
    speak(`${location.name}. ${location.description}`);
}

function hideLocationInfo() {
    locationInfoPanel.classList.remove('show');
    synth.cancel();
}

if (closeLocationInfoBtn) {
    closeLocationInfoBtn.addEventListener('click', hideLocationInfo);
}

// --- IMAGE UPLOAD ---
const imageUpload = document.getElementById('image-upload');
const imagePreview = document.getElementById('image-preview');
const previewImg = document.getElementById('preview-img');
const removeImageBtn = document.getElementById('remove-image');

if (imageUpload) {
    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (previewImg) previewImg.src = event.target.result;
                if (imagePreview) imagePreview.style.display = 'block';
                imageInput.value = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
}

if (removeImageBtn) {
    removeImageBtn.addEventListener('click', () => {
        if (imageUpload) imageUpload.value = '';
        imageInput.value = '';
        if (imagePreview) imagePreview.style.display = 'none';
    });
}

// --- BIẾN THEO DÕI VỊ TRÍ ---
let geoWatchId = null;
let isFollowingUser = true;
const ARRIVAL_THRESHOLD_KM = 0.1;
let lastPositionCoords = null; // [lng, lat]
let lastPositionTime = null; // seconds unix

// --- ĐỊNH VỊ VỊ TRÍ HIỆN TẠI & THEO DÕI ---
function getCurrentLocation() {
    if (!navigator.geolocation) {
        alert('❌ Trình duyệt không hỗ trợ định vị');
        return;
    }
    
    loader.style.display = 'flex';
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            userCurrentCoords = [longitude, latitude];
            
            console.log(`✅ Vị trí hiện tại: ${longitude}, ${latitude}`);
            
            // Di chuyển bản đồ tới vị trí hiện tại
            map.flyTo({
                center: [longitude, latitude],
                zoom: 15,
                duration: 1000
            });
            
            // Thêm marker vị trí hiện tại
            updateUserMarker([longitude, latitude]);
            
            loader.style.display = 'none';
            alert(`✅ Vị trí hiện tại: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
            
            // Bắt đầu theo dõi vị trí thời gian thực
            startWatchingPosition();
        },
        (error) => {
            loader.style.display = 'none';
            console.error('Lỗi định vị:', error);
            
            let errorMsg = 'Không thể lấy vị trí';
            if (error.code === error.PERMISSION_DENIED) {
                errorMsg = '❌ Bạn đã từ chối quyền định vị. Vui lòng bật trong cài đặt trình duyệt';
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                errorMsg = '❌ Vị trí không khả dụng';
            } else if (error.code === error.TIMEOUT) {
                errorMsg = '❌ Hết thời gian chờ định vị';
            }
            
            alert(errorMsg);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// --- CẬP NHẬT MARKER VỊ TRÍ NGƯỜI DÙNG ---
function updateUserMarker(coords) {
    if (userBusMarker) {
        userBusMarker.remove();
    }
    
    const busEl = document.createElement('div');
    busEl.style.width = '40px';
    busEl.style.height = '40px';
    busEl.style.backgroundColor = '#4CAF50';
    busEl.style.borderRadius = '50%';
    busEl.style.display = 'flex';
    busEl.style.alignItems = 'center';
    busEl.style.justifyContent = 'center';
    busEl.style.fontSize = '20px';
    busEl.style.border = '3px solid white';
    busEl.style.boxShadow = '0 4px 15px rgba(76, 175, 80, 0.4)';
    busEl.innerHTML = '🚌';
    
    userBusMarker = new mapboxgl.Marker(busEl)
        .setLngLat(coords)
        .setPopup(new mapboxgl.Popup().setHTML('<strong>Vị trí của tôi</strong>'))
        .addTo(map);
}

// --- THEO DÕI VỊ TRÍ THỜI GIAN THỰC ---
function startWatchingPosition() {
    if (geoWatchId !== null) {
        navigator.geolocation.clearWatch(geoWatchId);
    }

    geoWatchId = navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude, accuracy, speed } = position.coords;
            userCurrentCoords = [longitude, latitude];

            console.log(`📍 Vị trí cập nhật: ${longitude.toFixed(6)}, ${latitude.toFixed(6)} (Độ chính xác: ${accuracy.toFixed(0)}m)`);
            
            // Hiển thị tốc độ
            if (speed !== null && speed !== undefined) {
                displaySpeed(speed);
            }
            
            // Cập nhật marker
            updateUserMarker([longitude, latitude]);
            
            // Nếu đang tour, kiểm tra khoảng cách tới điểm tiếp theo
            if (isTourActive && optimizedLocations.length > 0) {
                const nextStop = optimizedLocations[tourTargetIndex];

                if (nextStop) {
                    const distance = getDistance([longitude, latitude], nextStop.coordinates);

                    // Nếu gần điểm dừng và chưa được mark visited → trigger
                    if (distance <= ARRIVAL_THRESHOLD_KM && !nextStop._visited) {
                        nextStop._visited = true; // tránh trigger nhiều lần

                        // Hiển thị panel ảnh + mô tả
                        showLocationInfo(nextStop);

                        // Đọc tên và mô tả
                        const textToSpeak = `${nextStop.name}. ${nextStop.description || ''}`;
                        speak(textToSpeak);

                        // Đánh dấu đã qua và tiến tới điểm tiếp theo
                        tourTargetIndex = Math.min(tourTargetIndex + 1, optimizedLocations.length);
                        updateTourPanelUI();

                        console.log(`✅ Đã đến: ${nextStop.name} (khoảng ${distance.toFixed(3)} km)`);
                    }
                }
            }
            
            // Nếu đang tour, cập nhật bản đồ
            if (isFollowingUser && isTourActive) {
                map.flyTo({
                    center: [longitude, latitude],
                    zoom: 16,
                    duration: 500,
                    essential: true
                });
                
                // Cập nhật thông tin tour
                updateTourPanelUI();
            }
            
            // Cập nhật khoảng cách tới điểm tiếp theo
            if (isTourActive && optimizedLocations.length > 0) {
                const nextStop = optimizedLocations[tourTargetIndex];
                if (nextStop) {
                    const distance = getDistance([longitude, latitude], nextStop.coordinates);
                    
                    // Nếu gần điểm dừng (< 100m) thì tự động chuyển sang điểm tiếp theo
                    if (distance < 0.1) {
                        tourTargetIndex++;
                        console.log(`✅ Đến điểm dừng! Chuyển sang điểm tiếp theo.`);
                        updateTourPanelUI();
                        speak(`Bạn đã đến ${nextStop.name}`);
                    }
                }
            }

            // cập nhật lastPosition để lần sau có thể ước lượng tốc độ
            lastPositionCoords = [longitude, latitude];
            lastPositionTime = Date.now() / 1000;
        },
        (error) => {
            console.error('❌ Lỗi theo dõi vị trí:', error);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 1000
        }
    );
}

// --- DỪNG THEO DÕI VỊ TRÍ ---
function stopWatchingPosition() {
    if (geoWatchId !== null) {
        console.log('⏹️ Dừng theo dõi vị trí');
        navigator.geolocation.clearWatch(geoWatchId);
        geoWatchId = null;
    }
}

// Nút định vị hiện tại
const currentLocationBtn = document.getElementById('current-location-btn');
if (currentLocationBtn) {
    currentLocationBtn.style.display = 'flex';
    currentLocationBtn.onclick = () => {
        getCurrentLocation();
    };
}

// Tự động định vị khi trang tải
window.addEventListener('load', () => {
    console.log('⏳ Đang lấy vị trí hiện tại...');
    getCurrentLocation();
});

// --- SỬA HÀM END TOUR ---
const endTourBtn = document.getElementById('end-tour-btn');
if (endTourBtn) {
    endTourBtn.onclick = () => {
        isTourActive = false;
        tourTargetIndex = 0;
        isFollowingUser = false;
        tourPanel.style.display = 'none';
        managementPanel.style.display = 'flex';
        
        // Ẩn tốc độ
        const speedIndicator = document.getElementById('speed-indicator');
        if (speedIndicator) {
            speedIndicator.style.display = 'none';
        }
        
        // Xóa layer route
        if (map.getLayer('route')) {
            map.removeLayer('route');
        }
        
        if (map.getLayer('route-outline')) {
            map.removeLayer('route-outline');
        }
        
        // Xóa source route
        if (map.getSource('route')) {
            map.removeSource('route');
        }
        
        // Dừng theo dõi vị trí khi kết thúc tour
        stopWatchingPosition();
        
        alert('✅ Kết thúc tour');
    };
}

// --- SỬA HÀM START TOUR ---
const startTourBtn = document.getElementById('start-tour-btn');
if (startTourBtn) {
    startTourBtn.onclick = () => {
        if (locations.length < 2) {
            alert('⚠️ Cần ít nhất 2 địa điểm để bắt đầu tour!');
            return;
        }
        isFollowingUser = true;  // Bắt đầu theo dõi người dùng
        const startCoord = userCurrentCoords || [105.84117, 21.0245];
        drawRouteOnMap(startCoord, locations);
    };
}

// Dừng theo dõi khi tắt trang
window.addEventListener('beforeunload', () => {
    stopWatchingPosition();
});

// --- SPEECH TEST BUTTON ---
const testSpeechBtn = document.getElementById('test-speech-btn');
if (testSpeechBtn) {
    testSpeechBtn.onclick = () => {
        speak('Xin chào, đây là bài kiểm tra giọng nói. Tôi đang sử dụng giao diện quản lý tour du lịch Hà Nội.');
    };
}

// --- MAP LOADED ---
map.on('load', () => {
    console.log('✅ Bản đồ đã tải');
    loadLocations();
    renderLocations();
});

// --- INITIALIZE ---
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ DOM đã sẵn sàng');
    loadLocations();
    renderLocations();
});

// --- TÍNH KHOẢNG CÁCH ---
function getDistance(coord1, coord2) {
    const R = 6371;
    const lat1 = coord1[1] * Math.PI / 180;
    const lat2 = coord2[1] * Math.PI / 180;
    const deltaLat = (coord2[1] - coord1[1]) * Math.PI / 180;
    const deltaLng = (coord2[0] - coord1[0]) * Math.PI / 180;
    
    const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// --- TỐI ƯU HÓA ROUTE ---
function optimizeRouteOrder(startPoint, destinations) {
    if (!destinations || destinations.length === 0) return [];
    
    let remaining = [...destinations];
    let ordered = [];
    let current = startPoint;
    
    while (remaining.length > 0) {
        let nearest = remaining[0];
        let nearestIdx = 0;
        let minDist = getDistance(current, nearest.coordinates);
        
        for (let i = 1; i < remaining.length; i++) {
            const dist = getDistance(current, remaining[i].coordinates);
            if (dist < minDist) {
                minDist = dist;
                nearest = remaining[i];
                nearestIdx = i;
            }
        }
        
        ordered.push(nearest);
        remaining.splice(nearestIdx, 1);
        current = nearest.coordinates;
    }
    
    return ordered;
}

// --- CẬP NHẬT TOUR PANEL ---
function updateTourPanelUI() {
    if (!isTourActive || optimizedLocations.length === 0) return;
    
    if (tourTargetIndex < optimizedLocations.length) {
        const nextStop = optimizedLocations[tourTargetIndex];
        
        const nextStopNameEl = document.getElementById('next-stop-name');
        if (nextStopNameEl) {
            nextStopNameEl.textContent = nextStop.name;
        }
        
        const distance = getDistance(userCurrentCoords, nextStop.coordinates);
        const distanceEl = document.getElementById('distance-to-next');
        if (distanceEl) {
            distanceEl.textContent = distance.toFixed(2) + ' km';
        }
    } else {
        const nextStopNameEl = document.getElementById('next-stop-name');
        if (nextStopNameEl) {
            nextStopNameEl.textContent = 'Đã hoàn thành tour!';
        }
        
        const distanceEl = document.getElementById('distance-to-next');
        if (distanceEl) {
            distanceEl.textContent = '-- km';
        }
    }
    
    const currentStopEl = document.getElementById('current-stop-name');
    if (currentStopEl) {
        currentStopEl.textContent = tourTargetIndex + '/' + optimizedLocations.length;
    }
}

// --- VẼ ĐƯỜNG TOUR THEO CON ĐƯỜNG THỰC TẾ ---
async function drawRouteOnMap(startPoint, destinations) {
    loader.style.display = 'flex';
    
    try {
        optimizedLocations = optimizeRouteOrder(startPoint, destinations);

        // reset trạng thái visit để không trigger lại các điểm cũ
        optimizedLocations.forEach(loc => {
            loc._visited = false;
        });

        if (optimizedLocations.length === 0) {
            alert('❌ Không có điểm đến để vẽ route');
            loader.style.display = 'none';
            return;
        }
        
        // Tạo waypoints: điểm đầu + tất cả điểm dừng
        const waypoints = [startPoint, ...optimizedLocations.map(d => d.coordinates)];
        
        // Tạo URL cho Mapbox Directions API
        const coordinates = waypoints.map(w => `${w[0]},${w[1]}`).join(';');
        const directionsUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordinates}?access_token=${mapboxgl.accessToken}&steps=true&geometries=geojson&overview=full`;
        
        console.log('📍 Gọi Directions API...');
        
        // Lấy dữ liệu route từ API
        const response = await fetch(directionsUrl);
        const data = await response.json();
        
        if (!data.routes || data.routes.length === 0) {
            alert('❌ Không tìm được route');
            loader.style.display = 'none';
            return;
        }
        
        const route = data.routes[0];
        const routeCoordinates = route.geometry.coordinates;
        
        console.log(`✅ Route độ dài: ${(route.distance / 1000).toFixed(2)} km`);
        
        // --- XÓA TẤT CẢ LAYER VÀ SOURCE CŨ ---
        if (map.getLayer('route')) {
            map.removeLayer('route');
        }
        
        if (map.getLayer('route-outline')) {
            map.removeLayer('route-outline');
        }
        
        if (map.getSource('route')) {
            map.removeSource('route');
        }
        
        // Xóa tất cả marker điểm dừng cũ
        pointMarkers.forEach(m => m.remove());
        pointMarkers = [];
        
        // --- THÊM SOURCE ROUTE MỚI ---
        map.addSource('route', {
            type: 'geojson',
            data: {
                type: 'Feature',
                geometry: {
                    type: 'LineString',
                    coordinates: routeCoordinates
                }
            }
        });
        
        // --- THÊM LAYER ĐƯỜNG (MÀU XANH) ---
        map.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
                'line-join': 'round',
                'line-cap': 'round'
            },
            paint: {
                'line-color': '#007bff',
                'line-width': 4,
                'line-opacity': 0.8
            }
        });
        
        // --- THÊM LAYER ĐƯỜNG BÓNG (OUTLINE) ---
        map.addLayer({
            id: 'route-outline',
            type: 'line',
            source: 'route',
            layout: {
                'line-join': 'round',
                'line-cap': 'round'
            },
            paint: {
                'line-color': '#ffffff',
                'line-width': 6,
                'line-opacity': 0.5
            }
        }, 'route');
        
        // --- THÊM MARKER CHO CÁC ĐIỂM DỪNG ---
        optimizedLocations.forEach((location, index) => {
            const stopEl = document.createElement('div');
            stopEl.style.width = '35px';
            stopEl.style.height = '35px';
            stopEl.style.backgroundColor = '#FF6B6B';
            stopEl.style.borderRadius = '50%';
            stopEl.style.display = 'flex';
            stopEl.style.alignItems = 'center';
            stopEl.style.justifyContent = 'center';
            stopEl.style.fontSize = '16px';
            stopEl.style.fontWeight = 'bold';
            stopEl.style.color = 'white';
            stopEl.style.border = '3px solid white';
            stopEl.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.4)';
            stopEl.innerHTML = (index + 1).toString();
            stopEl.style.cursor = 'pointer';
            
            const marker = new mapboxgl.Marker(stopEl)
                .setLngLat(location.coordinates)
                .setPopup(new mapboxgl.Popup().setHTML(`<strong>Điểm ${index + 1}: ${location.name}</strong>`))
                .addTo(map);
            
            // Click marker để hiện thông tin
            stopEl.addEventListener('click', () => {
                showLocationInfo(location);
            });
            
            pointMarkers.push(marker);
        });
        
        // --- THÊM MARKER Ô TÔ TẠI VỊ TRÍ HIỆN TẠI ---
        if (userBusMarker) {
            userBusMarker.remove();
        }
        
        const busEl = document.createElement('div');
        busEl.style.width = '40px';
        busEl.style.height = '40px';
        busEl.style.backgroundColor = '#4CAF50';
        busEl.style.borderRadius = '50%';
        busEl.style.display = 'flex';
        busEl.style.alignItems = 'center';
        busEl.style.justifyContent = 'center';
        busEl.style.fontSize = '20px';
        busEl.style.border = '3px solid white';
        busEl.style.boxShadow = '0 4px 15px rgba(76, 175, 80, 0.4)';
        busEl.innerHTML = '🚌';
        
        userBusMarker = new mapboxgl.Marker(busEl)
            .setLngLat(startPoint)
            .setPopup(new mapboxgl.Popup().setHTML('<strong>Vị trí của tôi</strong>'))
            .addTo(map);
        
        // --- ZOOM FIT ---
        const bounds = new mapboxgl.LngLatBounds();
        routeCoordinates.forEach(coord => bounds.extend(coord));
        map.fitBounds(bounds, { padding: 100 });
        
        // --- HIỆN TOUR PANEL ---
        managementPanel.style.display = 'none';
        tourPanel.style.display = 'flex';
        
        isTourActive = true;
        tourTargetIndex = 0;
        userCurrentCoords = startPoint;
        
        updateTourPanelUI();
        
        console.log('✅ Tour bắt đầu thành công!');
        
    } catch (error) {
        console.error('Lỗi vẽ route:', error);
        alert('❌ Lỗi vẽ đường: ' + error.message);
    } finally {
        loader.style.display = 'none';
    }
}

// --- RECALCULATE ROUTE ---
const recalculateBtn = document.getElementById('recalculate-route-btn');
if (recalculateBtn) {
    recalculateBtn.onclick = () => {
        if (userCurrentCoords) {
            console.log('🔄 Tính toán lại route...');
            drawRouteOnMap(userCurrentCoords, locations);
        } else {
            alert('⚠️ Chưa lấy được vị trí hiện tại');
        }
    };
}

// --- HIỂN THỊ TỐC ĐỘ DI CHUYỂN ---
function displaySpeed(speedMps) {
    const speedIndicator = document.getElementById('speed-indicator');
    const speedValue = document.getElementById('speed-value');

    let speedToShowMps = null;

    if (speedMps !== null && speedMps !== undefined && !isNaN(speedMps)) {
        speedToShowMps = speedMps;
    } else if (lastPositionCoords && userCurrentCoords && lastPositionTime) {
        const nowSec = Date.now() / 1000;
        const dt = nowSec - lastPositionTime;
        if (dt > 0) {
            const distKm = getDistance([lastPositionCoords[0], lastPositionCoords[1]], [userCurrentCoords[0], userCurrentCoords[1]]);
            const distMeters = distKm * 1000;
            speedToShowMps = distMeters / dt;
        }
    }

    if (speedToShowMps !== null && !isNaN(speedToShowMps)) {
        const speedKmh = speedToShowMps * 3.6;
        if (speedKmh > 0.5) {
            speedValue.textContent = speedKmh.toFixed(1) + ' km/h';
            if (speedIndicator) speedIndicator.style.display = 'flex';
            return;
        }
    }

    if (speedIndicator) speedIndicator.style.display = 'none';
}

// --- SỬA drawRouteOnMap: reset flag _visited khi bắt đầu tour ---
async function drawRouteOnMap(startPoint, destinations) {
    loader.style.display = 'flex';
    
    try {
        optimizedLocations = optimizeRouteOrder(startPoint, destinations);

        // reset trạng thái visit để không trigger lại các điểm cũ
        optimizedLocations.forEach(loc => {
            loc._visited = false;
        });

        if (optimizedLocations.length === 0) {
            alert('❌ Không có điểm đến để vẽ route');
            loader.style.display = 'none';
            return;
        }
        
        // Tạo waypoints: điểm đầu + tất cả điểm dừng
        const waypoints = [startPoint, ...optimizedLocations.map(d => d.coordinates)];
        
        // Tạo URL cho Mapbox Directions API
        const coordinates = waypoints.map(w => `${w[0]},${w[1]}`).join(';');
        const directionsUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordinates}?access_token=${mapboxgl.accessToken}&steps=true&geometries=geojson&overview=full`;
        
        console.log('📍 Gọi Directions API...');
        
        // Lấy dữ liệu route từ API
        const response = await fetch(directionsUrl);
        const data = await response.json();
        
        if (!data.routes || data.routes.length === 0) {
            alert('❌ Không tìm được route');
            loader.style.display = 'none';
            return;
        }
        
        const route = data.routes[0];
        const routeCoordinates = route.geometry.coordinates;
        
        console.log(`✅ Route độ dài: ${(route.distance / 1000).toFixed(2)} km`);
        
        // --- XÓA TẤT CẢ LAYER VÀ SOURCE CŨ ---
        if (map.getLayer('route')) {
            map.removeLayer('route');
        }
        
        if (map.getLayer('route-outline')) {
            map.removeLayer('route-outline');
        }
        
        if (map.getSource('route')) {
            map.removeSource('route');
        }
        
        // Xóa tất cả marker điểm dừng cũ
        pointMarkers.forEach(m => m.remove());
        pointMarkers = [];
        
        // --- THÊM SOURCE ROUTE MỚI ---
        map.addSource('route', {
            type: 'geojson',
            data: {
                type: 'Feature',
                geometry: {
                    type: 'LineString',
                    coordinates: routeCoordinates
                }
            }
        });
        
        // --- THÊM LAYER ĐƯỜNG (MÀU XANH) ---
        map.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
                'line-join': 'round',
                'line-cap': 'round'
            },
            paint: {
                'line-color': '#007bff',
                'line-width': 4,
                'line-opacity': 0.8
            }
        });
        
        // --- THÊM LAYER ĐƯỜNG BÓNG (OUTLINE) ---
        map.addLayer({
            id: 'route-outline',
            type: 'line',
            source: 'route',
            layout: {
                'line-join': 'round',
                'line-cap': 'round'
            },
            paint: {
                'line-color': '#ffffff',
                'line-width': 6,
                'line-opacity': 0.5
            }
        }, 'route');
        
        // --- THÊM MARKER CHO CÁC ĐIỂM DỪNG ---
        optimizedLocations.forEach((location, index) => {
            const stopEl = document.createElement('div');
            stopEl.style.width = '35px';
            stopEl.style.height = '35px';
            stopEl.style.backgroundColor = '#FF6B6B';
            stopEl.style.borderRadius = '50%';
            stopEl.style.display = 'flex';
            stopEl.style.alignItems = 'center';
            stopEl.style.justifyContent = 'center';
            stopEl.style.fontSize = '16px';
            stopEl.style.fontWeight = 'bold';
            stopEl.style.color = 'white';
            stopEl.style.border = '3px solid white';
            stopEl.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.4)';
            stopEl.innerHTML = (index + 1).toString();
            stopEl.style.cursor = 'pointer';
            
            const marker = new mapboxgl.Marker(stopEl)
                .setLngLat(location.coordinates)
                .setPopup(new mapboxgl.Popup().setHTML(`<strong>Điểm ${index + 1}: ${location.name}</strong>`))
                .addTo(map);
            
            // Click marker để hiện thông tin
            stopEl.addEventListener('click', () => {
                showLocationInfo(location);
            });
            
            pointMarkers.push(marker);
        });
        
        // --- THÊM MARKER Ô TÔ TẠI VỊ TRÍ HIỆN TẠI ---
        if (userBusMarker) {
            userBusMarker.remove();
        }
        
        const busEl = document.createElement('div');
        busEl.style.width = '40px';
        busEl.style.height = '40px';
        busEl.style.backgroundColor = '#4CAF50';
        busEl.style.borderRadius = '50%';
        busEl.style.display = 'flex';
        busEl.style.alignItems = 'center';
        busEl.style.justifyContent = 'center';
        busEl.style.fontSize = '20px';
        busEl.style.border = '3px solid white';
        busEl.style.boxShadow = '0 4px 15px rgba(76, 175, 80, 0.4)';
        busEl.innerHTML = '🚌';
        
        userBusMarker = new mapboxgl.Marker(busEl)
            .setLngLat(startPoint)
            .setPopup(new mapboxgl.Popup().setHTML('<strong>Vị trí của tôi</strong>'))
            .addTo(map);
        
        // --- ZOOM FIT ---
        const bounds = new mapboxgl.LngLatBounds();
        routeCoordinates.forEach(coord => bounds.extend(coord));
        map.fitBounds(bounds, { padding: 100 });
        
        // --- HIỆN TOUR PANEL ---
        managementPanel.style.display = 'none';
        tourPanel.style.display = 'flex';
        
        isTourActive = true;
        tourTargetIndex = 0;
        userCurrentCoords = startPoint;
        
        updateTourPanelUI();
        
        console.log('✅ Tour bắt đầu thành công!');
        
    } catch (error) {
        console.error('Lỗi vẽ route:', error);
        alert('❌ Lỗi vẽ đường: ' + error.message);
    } finally {
        loader.style.display = 'none';
    }
}

// --- SỬA startWatchingPosition / watch handler: hiển thị ảnh và đọc khi tới gần ---
// let geoWatchId = null;
// let isFollowingUser = true;
// const ARRIVAL_THRESHOLD_KM = 0.1;

function startWatchingPosition() {
    if (geoWatchId !== null) {
        navigator.geolocation.clearWatch(geoWatchId);
    }

    geoWatchId = navigator.geolocation.watchPosition(
        (position) => {
            const { latitude, longitude, accuracy, speed } = position.coords;
            userCurrentCoords = [longitude, latitude];

            console.log(`📍 Vị trí cập nhật: ${longitude.toFixed(6)}, ${latitude.toFixed(6)} (Độ chính xác: ${accuracy.toFixed(0)}m)`);
            
            // Hiển thị tốc độ
            if (speed !== null && speed !== undefined) {
                displaySpeed(speed);
            }
            
            // Cập nhật marker
            updateUserMarker([longitude, latitude]);
            
            // Nếu đang tour, kiểm tra khoảng cách tới điểm tiếp theo
            if (isTourActive && optimizedLocations.length > 0) {
                const nextStop = optimizedLocations[tourTargetIndex];

                if (nextStop) {
                    const distance = getDistance([longitude, latitude], nextStop.coordinates);

                    // Nếu gần điểm dừng và chưa được mark visited → trigger
                    if (distance <= ARRIVAL_THRESHOLD_KM && !nextStop._visited) {
                        nextStop._visited = true; // tránh trigger nhiều lần

                        // Hiển thị panel ảnh + mô tả
                        showLocationInfo(nextStop);

                        // Đọc tên và mô tả
                        const textToSpeak = `${nextStop.name}. ${nextStop.description || ''}`;
                        speak(textToSpeak);

                        // Đánh dấu đã qua và tiến tới điểm tiếp theo
                        tourTargetIndex = Math.min(tourTargetIndex + 1, optimizedLocations.length);
                        updateTourPanelUI();

                        console.log(`✅ Đã đến: ${nextStop.name} (khoảng ${distance.toFixed(3)} km)`);
                    }
                }
            }
            
            // Nếu đang tour, cập nhật bản đồ
            if (isFollowingUser && isTourActive) {
                map.flyTo({
                    center: [longitude, latitude],
                    zoom: 16,
                    duration: 500,
                    essential: true
                });
                
                // Cập nhật thông tin tour
                updateTourPanelUI();
            }
            
            // Cập nhật khoảng cách tới điểm tiếp theo
            if (isTourActive && optimizedLocations.length > 0) {
                const nextStop = optimizedLocations[tourTargetIndex];
                if (nextStop) {
                    const distance = getDistance([longitude, latitude], nextStop.coordinates);
                    
                    // Nếu gần điểm dừng (< 100m) thì tự động chuyển sang điểm tiếp theo
                    if (distance < 0.1) {
                        tourTargetIndex++;
                        console.log(`✅ Đến điểm dừng! Chuyển sang điểm tiếp theo.`);
                        updateTourPanelUI();
                        speak(`Bạn đã đến ${nextStop.name}`);
                    }
                }
            }
        },
        (error) => {
            console.error('❌ Lỗi theo dõi vị trí:', error);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 1000
        }
    );
}

// Debug & force-render danh sách nếu renderLocations không chạy
(function debugAndForceRender() {
    try {
        console.log('DEBUG: locations array =', locations);

        const listEl = document.getElementById('locations-list');
        if (!listEl) {
            console.error('DEBUG: Element #locations-list không tìm thấy');
            return;
        }

        // Nếu renderLocations tồn tại, gọi nó; nếu không, cứ vẽ sơ cấp
        if (typeof renderLocations === 'function') {
            console.log('DEBUG: Gọi renderLocations()');
            try { renderLocations(); } catch (e) { console.error('Lỗi khi gọi renderLocations:', e); }
        }

        // Nếu sau khi gọi vẫn rỗng thì force-render đơn giản để kiểm tra nội dung
        if (listEl.children.length === 0) {
            console.log('DEBUG: Force render simple list');
            listEl.innerHTML = locations.map(l => `
                <div class="location-item" data-id="${l.id}">
                    <h4>${l.name}</h4>
                    <p><small>${(l.coordinates||[])[0] || ''}, ${(l.coordinates||[])[1] || ''}</small></p>
                </div>
            `).join('') || '<div class="empty">Không có điểm nào</div>';
        }

        console.log('DEBUG: locations-list childCount =', listEl.children.length);
    } catch (err) {
        console.error('DEBUG fatal:', err);
    }
})();

// Toggle quản lý (ẩn/hiện), lưu setting vào localStorage
(function setupManagementToggle() {
    const toggleBtn = document.getElementById('toggle-management-btn');
    const stateKey = 'tour_hide_management';
    const saved = localStorage.getItem(stateKey);
    if (saved === '1') document.body.classList.add('hide-management');

    if (!toggleBtn) return;
    toggleBtn.addEventListener('click', () => {
        const isHidden = document.body.classList.toggle('hide-management');
        // ensure map redraw
        try { if (map && typeof map.resize === 'function') map.resize(); } catch (e) { console.warn(e); }
        // save preference
        localStorage.setItem(stateKey, isHidden ? '1' : '0');
    });
})();

// Khi mở management (ví dụ nếu muốn tắt hide khi user mở tab), bạn có thể gọi:
// document.body.classList.remove('hide-management'); map.resize();

// Setup compact/expand behavior for tour panel
(function setupTourPanelToggle() {
    const panel = document.getElementById('tour-panel');
    if (!panel) return;

    // inject compact summary container if not present
    let summary = panel.querySelector('.tour-compact-summary');
    if (!summary) {
        summary = document.createElement('div');
        summary.className = 'tour-compact-summary';
        summary.innerHTML = `
            <div class="summary-left">
                <div id="compact-next-name">---</div>
                <div style="font-size:0.75rem;color:#666" id="compact-sub">Tiếp theo</div>
            </div>
            <div class="summary-right">
                <div id="compact-distance">-- km</div>
            </div>
        `;
        // insert at top of sidebar-content
        const content = panel.querySelector('.sidebar-content') || panel;
        content.insertBefore(summary, content.firstChild);
    }

    // create toggle button
    let btn = panel.querySelector('.toggle-expand');
    if (!btn) {
        btn = document.createElement('button');
        btn.className = 'toggle-expand';
        btn.title = 'Mở/Đóng';
        btn.innerHTML = '▾';
        panel.querySelector('.sidebar-header')?.appendChild(btn);
    }

    // initialize compact on mobile
    const applyInitial = () => {
        if (window.innerWidth <= 768) {
            panel.classList.add('compact');
        } else {
            panel.classList.remove('compact');
        }
    };
    applyInitial();
    window.addEventListener('resize', applyInitial);

    // toggle handler
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('compact');
        // flip arrow
        btn.innerHTML = panel.classList.contains('compact') ? '▾' : '▴';
        try { if (map && typeof map.resize === 'function') map.resize(); } catch(e){ }
    });

    // update compact text each time UI updates
    const updateCompactText = () => {
        const next = document.getElementById('next-stop-name')?.textContent || '---';
        const dist = document.getElementById('distance-to-next')?.textContent || '-- km';
        const cn = document.getElementById('compact-next-name'); if (cn) cn.textContent = next;
        const cd = document.getElementById('compact-distance'); if (cd) cd.textContent = dist;
    };

    // patch existing updateTourPanelUI to also refresh compact summary (non-intrusive)
    const originalUpdate = window.updateTourPanelUI;
    if (typeof originalUpdate === 'function') {
        window.updateTourPanelUI = function(...args) {
            originalUpdate.apply(this, args);
            updateCompactText();
        };
    } else {
        // fallback: observe DOM changes
        setInterval(updateCompactText, 1000);
    }
})();
