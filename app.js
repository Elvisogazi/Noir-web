/* ── Noir Bar — Frontend App ─────────────────────────────────────────────── */

// ── Nav scroll effect ──────────────────────────────────────────────────────
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ── Mobile nav ─────────────────────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
hamburger.addEventListener('click', () => {
  mobileNav.classList.toggle('open');
});
function closeMobileNav() {
  mobileNav.classList.remove('open');
}

// ── Smooth scroll helper ───────────────────────────────────────────────────
function scrollTo(id) {
  document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
}

// ── Set min date for reservation ───────────────────────────────────────────
const today = new Date().toISOString().split('T')[0];
document.getElementById('date').min = today;

// ── API Fetch helpers ──────────────────────────────────────────────────────
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  return res.json();
}

// ── Load Menu ──────────────────────────────────────────────────────────────
let menuData = [];
let activeCategory = 0;

async function loadMenu() {
  try {
    const { data } = await apiFetch('/api/menu');
    menuData = data;
    renderMenuTabs();
    renderMenuItems(data[0].items);
  } catch (e) {
    document.getElementById('menuGrid').innerHTML =
      '<p class="menu-loading">Unable to load menu right now.</p>';
  }
}

function renderMenuTabs() {
  const tabs = document.getElementById('menuTabs');
  tabs.innerHTML = menuData.map((cat, i) => `
    <button class="menu-tab ${i === 0 ? 'active' : ''}" onclick="switchTab(${i})">
      ${cat.category}
    </button>
  `).join('');
}

function switchTab(index) {
  activeCategory = index;
  document.querySelectorAll('.menu-tab').forEach((t, i) => {
    t.classList.toggle('active', i === index);
  });
  renderMenuItems(menuData[index].items);
}

function renderMenuItems(items) {
  const grid = document.getElementById('menuGrid');
  grid.innerHTML = items.map((item, i) => `
    <div class="menu-card" style="animation-delay:${i * 0.06}s">
      <div class="menu-card-top">
        <h3>${item.name}</h3>
        <span class="menu-price">$${item.price}</span>
      </div>
      <p>${item.desc}</p>
    </div>
  `).join('');
}

// ── Load Events ────────────────────────────────────────────────────────────
async function loadEvents() {
  try {
    const { data } = await apiFetch('/api/events');
    const list = document.getElementById('eventsList');
    list.innerHTML = data.map((ev, i) => {
      const d = new Date(ev.date + 'T12:00:00');
      const dayNum = d.getDate();
      const month = d.toLocaleString('default', { month: 'short' }).toUpperCase();
      return `
        <div class="event-item" style="animation-delay:${i * 0.08}s">
          <div class="event-date">
            <span class="event-day">${ev.day} · ${month}</span>
            <span class="event-num">${dayNum}</span>
          </div>
          <div class="event-info">
            <h3>${ev.title}</h3>
            <p>${ev.desc}</p>
          </div>
          <div class="event-time">${ev.time}</div>
        </div>
      `;
    }).join('');
  } catch (e) {
    document.getElementById('eventsList').innerHTML =
      '<p class="menu-loading">Unable to load events.</p>';
  }
}

// ── Reservation Form ───────────────────────────────────────────────────────
document.getElementById('reservationForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const btn = document.getElementById('submitBtn');
  const btnText = document.getElementById('btnText');
  const msg = document.getElementById('formMessage');

  const payload = {
    name:   form.name.value,
    email:  form.email.value,
    date:   form.date.value,
    time:   form.time.value,
    guests: form.guests.value,
    notes:  form.notes.value
  };

  // UI: loading state
  btn.disabled = true;
  btnText.textContent = 'Confirming…';
  msg.className = 'form-message';
  msg.style.display = 'none';

  try {
    const res = await apiFetch('/api/reservations', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (res.success) {
      msg.textContent = res.message;
      msg.className = 'form-message success';
      form.reset();
    } else {
      msg.textContent = res.error || 'Something went wrong. Please try again.';
      msg.className = 'form-message error';
    }
  } catch (err) {
    msg.textContent = 'Network error. Please check your connection and try again.';
    msg.className = 'form-message error';
  } finally {
    btn.disabled = false;
    btnText.textContent = 'Confirm Reservation';
  }
});

// ── Intersection fade-in for cards ─────────────────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

// ── Init ───────────────────────────────────────────────────────────────────
loadMenu();
loadEvents();
