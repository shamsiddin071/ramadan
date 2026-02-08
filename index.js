// Current date display
function updateCurrentDate() {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const today = new Date();
    document.getElementById('currentDate').textContent = today.toLocaleDateString('uz-UZ', options);
}

// Set default date to today
function setDefaultDate() {
    const today = new Date();
    const dateString = today.toISOString().split('T')[0];
    document.getElementById('dateSelect').value = dateString;
}

// Initialize date on page load
updateCurrentDate();
setDefaultDate();

// Function to fetch and display prayer times
async function fetchPrayerTimes() {
    const citySelect = document.getElementById('citySelect');
    const dateSelect = document.getElementById('dateSelect');
    
    const selectedOption = citySelect.options[citySelect.selectedIndex];
    const city = selectedOption.value;
    const selectedDate = dateSelect.value;
    
    if (!city || !selectedDate) {
        document.getElementById('content').innerHTML = `
            <div class="info-text">
                <p>☝️ Yuqorida viloyat va sanani tanlang, keyin Ramazon oyining saharlik va iftorlik vaqtlarini ko'ring.</p>
            </div>
        `;
        return;
    }

    const lat = selectedOption.dataset.lat;
    const lng = selectedOption.dataset.lng;

    // Show loading spinner
    document.getElementById('content').innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p style="margin-top: 20px;">Ma'lumotlar yuklanmoqda...</p>
        </div>
    `;

    try {
        // Parse selected date
        const date = new Date(selectedDate);
        const day = date.getDate();
        const month = date.getMonth() + 1;
        const year = date.getFullYear();

        // Format date for display
        const dateOptions = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        const formattedDate = date.toLocaleDateString('uz-UZ', dateOptions);

        // Fetch prayer times from Aladhan API
        const response = await fetch(
            `https://api.aladhan.com/v1/timings/${day}-${month}-${year}?latitude=${lat}&longitude=${lng}&method=2`
        );

        if (!response.ok) {
            throw new Error('Ma\'lumotlarni yuklashda xatolik');
        }

        const data = await response.json();
        const timings = data.data.timings;

        // Display prayer times
        document.getElementById('content').innerHTML = `
            <div class="location-info">📍 ${city}</div>
            <div class="location-info" style="font-size: 1.1em; margin-top: -10px;">📅 ${formattedDate}</div>
            <div class="times-grid">
                <div class="time-box">
                    <div class="time-label">Saharlik (Bomdod)</div>
                    <div class="time-value">${timings.Fajr}</div>
                </div>
                <div class="time-box">
                    <div class="time-label">Quyosh chiqishi</div>
                    <div class="time-value">${timings.Sunrise}</div>
                </div>
                <div class="time-box">
                    <div class="time-label">Peshin</div>
                    <div class="time-value">${timings.Dhuhr}</div>
                </div>
                <div class="time-box">
                    <div class="time-label">Asr</div>
                    <div class="time-value">${timings.Asr}</div>
                </div>
                <div class="time-box">
                    <div class="time-label">Iftorlik (Shom)</div>
                    <div class="time-value">${timings.Maghrib}</div>
                </div>
                <div class="time-box">
                    <div class="time-label">Xufton</div>
                    <div class="time-value">${timings.Isha}</div>
                </div>
            </div>
            <div class="info-text">
                <p><strong>Saharlik</strong> - Bomdod namozidan oldin turib ovqatlanish vaqti</p>
                <p><strong>Iftorlik</strong> - Shom namozi bilan ro'zani ochish vaqti</p>
            </div>
        `;

    } catch (error) {
        console.error('Error:', error);
        document.getElementById('content').innerHTML = `
            <div class="error">
                <p>❌ Kechirasiz, ma'lumotlarni yuklashda xatolik yuz berdi.</p>
                <p style="margin-top: 10px; font-size: 0.9em;">Iltimos, internetga ulanganingizni tekshiring va qaytadan urinib ko'ring.</p>
                <p style="margin-top: 10px; font-size: 0.85em; opacity: 0.8;">Xatolik: ${error.message}</p>
            </div>
        `;
    }
}

// Event listeners
document.getElementById('citySelect').addEventListener('change', fetchPrayerTimes);
document.getElementById('dateSelect').addEventListener('change', fetchPrayerTimes);