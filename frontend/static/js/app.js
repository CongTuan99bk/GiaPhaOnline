// ============ ROUTER ============
const PAGES = { home:renderHome, tree:renderTree, members:renderMembers, news:renderNews, events:renderEvents, donations:renderDonations, admin:renderAdmin };

// Pages accessible without login
const PUBLIC_PAGES = ['home', 'tree', 'members', 'news', 'events', 'donations'];

// Xóa tất cả modal động (append bởi JS) — không xóa loginModal/changePwModal tĩnh
function closeAllDynamicModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => {
    if (!['loginModal','changePwModal'].includes(m.id)) m.remove();
  });
}

function navigate(page) {
  closeAllDynamicModals();
  if (!API.isLoggedIn() && !PUBLIC_PAGES.includes(page)) {
    showToast('Vui lòng đăng nhập để truy cập trang này', 'error');
    showLogin();
    return;
  }
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  const fn = PAGES[page];
  if (fn) fn();
  window.scrollTo({ top:0, behavior:'smooth' });
}

// ============ AUTH UI ============
function showLogin() {
  document.getElementById('loginModal').classList.remove('hidden');
  setTimeout(() => document.getElementById('loginUser')?.focus(), 100);
}
function closeLogin() {
  document.getElementById('loginModal').classList.add('hidden');
  document.getElementById('loginError').classList.add('hidden');
  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
}

async function doLogin() {
  const username = document.getElementById('loginUser').value.trim();
  const password = document.getElementById('loginPass').value;
  const errEl   = document.getElementById('loginError');
  const btn     = document.querySelector('#loginModal .btn-primary');
  errEl.classList.add('hidden');
  if (!username || !password) {
    errEl.textContent = 'Vui lòng nhập đầy đủ thông tin';
    errEl.classList.remove('hidden');
    return;
  }
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang đăng nhập...'; }
  try {
    await API.login(username, password);
    closeLogin();
    updateAuthUI();
    showToast('Đăng nhập thành công! Xin chào ' + (API.user?.full_name || API.user?.username || username));
    navigate('home');
  } catch(e) {
    errEl.textContent = e.message || 'Sai tên đăng nhập hoặc mật khẩu';
    errEl.classList.remove('hidden');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Đăng Nhập'; }
  }
}


function doLogout() {
  API.logout();
  updateAuthUI();
  showToast('Đã đăng xuất');
  navigate('home');
}

function toggleUserDropdown(e) {
  if (e) e.stopPropagation();
  document.getElementById('userDropdown').classList.toggle('hidden');
}
function closeDropdown() {
  document.getElementById('userDropdown')?.classList.add('hidden');
}

function updateAuthUI() {
  const logged = API.isLoggedIn();
  document.getElementById('loginBtn').classList.toggle('hidden', logged);
  document.getElementById('userMenu').classList.toggle('hidden', !logged);
  if (logged && API.user) {
    document.getElementById('userDisplayName').textContent = API.user.full_name || API.user.username;
    document.getElementById('adminMenuItems').classList.toggle('hidden', !API.isAdmin());
  }
}

function showChangePassword() {
  closeDropdown();
  document.getElementById('changePwModal').classList.remove('hidden');
}
async function doChangePassword() {
  const old  = document.getElementById('oldPw').value;
  const nw   = document.getElementById('newPw').value;
  const cfm  = document.getElementById('confirmPw').value;
  const err  = document.getElementById('pwError');
  err.classList.add('hidden');
  if (nw !== cfm)    { err.textContent = 'Mật khẩu mới không khớp';        err.classList.remove('hidden'); return; }
  if (nw.length < 6) { err.textContent = 'Mật khẩu ít nhất 6 ký tự';      err.classList.remove('hidden'); return; }
  try {
    await API.post('/auth/change-password', { old_password: old, new_password: nw });
    document.getElementById('changePwModal').classList.add('hidden');
    showToast('Đã đổi mật khẩu thành công');
  } catch(e) { err.textContent = e.message; err.classList.remove('hidden'); }
}

function toggleMobileMenu() {
  document.getElementById('mobileNav').classList.toggle('hidden');
}

// ============ SITE SETTINGS ============
async function loadSiteSettings() {
  try {
    const s = await API.get('/settings/');
    if (s.site_name)      { document.querySelectorAll('.js-site-name').forEach(el => el.textContent = s.site_name); document.title = s.site_name; }
    if (s.family_name)    document.querySelectorAll('.js-family-name').forEach(el => el.textContent = s.family_name);
    if (s.description)    { const el = document.getElementById('footerDesc');    if(el) el.textContent = s.description; }
    if (s.contact_phone)  { const el = document.getElementById('footerPhone');   if(el) el.textContent = '📞 ' + s.contact_phone; }
    if (s.contact_email)  { const el = document.getElementById('footerEmail');   if(el) el.textContent = '✉ ' + s.contact_email; }
    if (s.address)        { const el = document.getElementById('footerAddress'); if(el) el.textContent = '📍 ' + s.address; }

    // Banner slider
    let banners = [];
    try { banners = JSON.parse(s.banners || '[]'); } catch(e) {}
    initBannerSlider(banners);
  } catch(e) {}
}

// ============ BANNER SLIDER ============
let _bannerTimer = null;
let _bannerIdx   = 0;
let _banners     = [];

function initBannerSlider(banners) {
  const wrap = document.getElementById('bannerSlider');
  if (!wrap) return;
  _banners = banners || [];
  if (_bannerTimer) { clearInterval(_bannerTimer); _bannerTimer = null; }
  _bannerIdx = 0;

  if (!_banners.length) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = 'block';
  _renderBanner();
  if (_banners.length > 1) {
    _bannerTimer = setInterval(_nextBanner, 4500);
  }
}

function _renderBanner() {
  const wrap = document.getElementById('bannerSlider');
  if (!wrap) return;
  const n = _banners.length;
  wrap.innerHTML =
    _banners.map((b, i) =>
      `<div class="banner-slide ${i===_bannerIdx?'active':''}" style="background-image:url('${b}')"></div>`
    ).join('') +
    '<div class="banner-overlay"></div>' +
    (n > 1 ? `
      <button class="banner-arrow left"  onclick="_goBanner((_bannerIdx-1+${n})%${n})">&#8249;</button>
      <button class="banner-arrow right" onclick="_goBanner((_bannerIdx+1)%${n})">&#8250;</button>
      <div class="banner-dots">${_banners.map((_,i)=>`<span class="banner-dot ${i===_bannerIdx?'active':''}" onclick="_goBanner(${i})"></span>`).join('')}</div>
    ` : '');
}

function _nextBanner() {
  _bannerIdx = (_bannerIdx + 1) % _banners.length;
  _renderBanner();
}

window._goBanner = function(idx) {
  _bannerIdx = idx;
  _renderBanner();
  if (_bannerTimer) clearInterval(_bannerTimer);
  if (_banners.length > 1) _bannerTimer = setInterval(_nextBanner, 4500);
};

// ============ GLOBAL CLICK HANDLER ============
// Only close dropdown — do NOT interfere with modals (they handle themselves via onclick on overlay)
document.addEventListener('click', e => {
  if (!e.target.closest('.user-menu')) closeDropdown();
});

// Escape key — chỉ đóng modal động, không đóng loginModal/changePwModal
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  closeDropdown();
  closeAllDynamicModals();
});

// ============ INIT ============
document.addEventListener('DOMContentLoaded', async () => {
  updateAuthUI();
  await loadSiteSettings();
  navigate('home');
});
