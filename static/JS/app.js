
const CONDITION_EMOJI = {
  Clear:        '☀️',
  Clouds:       '☁️',
  Rain:         '🌧️',
  Drizzle:      '🌦️',
  Thunderstorm: '⛈️',
  Snow:         '❄️',
  Mist:         '🌫️',
  Fog:          '🌫️',
  Haze:         '🌫️',
  Dust:         '💨',
  Sand:         '💨',
  Smoke:        '💨',
  Tornado:      '🌪️',
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

let currentCity = 'London';

// ——— Utility ———
function fmtTime(unix) {
  const d = new Date(unix * 1000);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
}
function fmtDay(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return DAY_NAMES[d.getDay()];
}
function getEmoji(condition) {
  return CONDITION_EMOJI[condition] || '🌡️';
}

// ——— Toast ———
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ——— Sun Arc Canvas ———
function drawSunArc(sunriseUnix, sunsetUnix) {
  const canvas = document.getElementById('sunArc');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const now = Date.now() / 1000;
  const total = sunsetUnix - sunriseUnix;
  const elapsed = Math.min(Math.max(now - sunriseUnix, 0), total);
  const progress = elapsed / total;

  // Arc path
  const cx = W / 2, cy = H + 10, r = H - 10;
  const startAngle = Math.PI;
  const endAngle   = 0;

  // Track (dashed)
  ctx.beginPath();
  ctx.arc(cx, cy, r, startAngle, endAngle);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Progress arc
  const progressAngle = Math.PI + progress * Math.PI;
  const grad = ctx.createLinearGradient(0, H, W, H);
  grad.addColorStop(0,   '#f59e0b');
  grad.addColorStop(1,   '#fb923c');
  ctx.beginPath();
  ctx.arc(cx, cy, r, startAngle, progressAngle);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Sun dot
  const angle = Math.PI + progress * Math.PI;
  const sx = cx + r * Math.cos(angle);
  const sy = cy + r * Math.sin(angle);
  ctx.beginPath();
  ctx.arc(sx, sy, 7, 0, 2 * Math.PI);
  ctx.fillStyle = '#fbbf24';
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.shadowBlur = 0;
}

// ——— Render Weather ———
function renderWeather(d) {
  document.getElementById('cityName').textContent    = d.city;
  document.getElementById('countryName').textContent = d.country;
  document.getElementById('tempMain').textContent    = d.temp;
  document.getElementById('feelsLike').textContent   = `Feels like ${d.feels_like}°C`;
  document.getElementById('tempHi').textContent      = `${d.temp_max}°`;
  document.getElementById('tempLo').textContent      = `${d.temp_min}°`;
  document.getElementById('humidity').textContent    = `${d.humidity}%`;
  document.getElementById('wind').textContent        = `${d.wind_speed} km/h`;
  document.getElementById('visibility').textContent  = `${d.visibility} km`;
  document.getElementById('pressure').textContent    = `${d.pressure} hPa`;
  document.getElementById('conditionBadge').textContent = d.description;
  document.getElementById('weatherEmoji').textContent   = getEmoji(d.condition);

  // Sun
  document.getElementById('sunrise').textContent = fmtTime(d.sunrise);
  document.getElementById('sunset').textContent  = fmtTime(d.sunset);
  drawSunArc(d.sunrise, d.sunset);

  // Progress bars
  const cloudFill = document.getElementById('cloudFill');
  const humidFill = document.getElementById('humidFill');
  const cloudPct  = document.getElementById('cloudPct');
  const humidPct  = document.getElementById('humidPct');

  setTimeout(() => {
    cloudFill.style.width = `${d.clouds}%`;
    humidFill.style.width = `${d.humidity}%`;
  }, 200);
  cloudPct.textContent = `${d.clouds}%`;
  humidPct.textContent = `${d.humidity}%`;

  // Dynamic bg tint based on condition
  updateBgTone(d.condition);
}

// ——— Render Forecast ———
function renderForecast(days) {
  const strip = document.getElementById('forecastStrip');
  strip.innerHTML = '';

  days.forEach((day, i) => {
    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.style.animationDelay = `${i * 0.07}s`;
    card.innerHTML = `
      <div class="fc-day">${i === 0 ? 'Today' : fmtDay(day.date)}</div>
      <span class="fc-icon">${getEmoji(day.condition)}</span>
      <div class="fc-desc">${day.description}</div>
      <div class="fc-temps">
        <span class="fc-hi">${day.temp_max}°</span>
        <span class="fc-lo">${day.temp_min}°</span>
      </div>
    `;
    strip.appendChild(card);
  });
}

// ——— Background tone shift ———
function updateBgTone(condition) {
  const map = {
    Clear: '#1a2a4a',
    Clouds: '#1a1e2a',
    Rain: '#111928',
    Thunderstorm: '#110f1e',
    Snow: '#1a2030',
  };
  const col = map[condition] || '#090c14';
  document.body.style.transition = 'background-color 1s ease';
  // We only shift subtly — real bg stays in CSS
}

// ——— Fetch ———
async function fetchWeather(city) {
  try {
    const [wRes, fRes] = await Promise.all([
      fetch(`/api/weather?city=${encodeURIComponent(city)}`),
      fetch(`/api/forecast?city=${encodeURIComponent(city)}`)
    ]);

    if (!wRes.ok) {
      const err = await wRes.json();
      showToast(`⚠️ ${err.error || 'City not found'}`);
      return;
    }

    const [weather, forecast] = await Promise.all([wRes.json(), fRes.json()]);
    renderWeather(weather);
    renderForecast(forecast);
    currentCity = city;
  } catch (err) {
    showToast('⚠️ Failed to fetch weather data');
    console.error(err);
  }
}

// ——— Search ———
function handleSearch() {
  const val = document.getElementById('searchInput').value.trim();
  if (!val) return;
  fetchWeather(val);
  document.getElementById('searchInput').value = '';
  document.getElementById('searchInput').blur();
}

document.getElementById('searchBtn').addEventListener('click', handleSearch);
document.getElementById('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleSearch();
});

// ——— Init ———
fetchWeather(currentCity);
