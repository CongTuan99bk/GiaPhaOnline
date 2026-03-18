// API Helper
const API = {
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),

  headers() {
    const h = { 'Content-Type': 'application/json' };
    if (this.token) h['Authorization'] = 'Bearer ' + this.token;
    return h;
  },

  async request(method, path, body = null, isFormData = false) {
    const opts = { method, headers: this.token ? { 'Authorization': 'Bearer ' + this.token } : {} };
    if (body && !isFormData) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    } else if (body && isFormData) {
      opts.body = body;
    }
    const res = await fetch('/api' + path, opts);
    if (res.status === 401) {
      this.logout();
      showLogin();
      throw new Error('Phiên đăng nhập hết hạn');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || 'Lỗi không xác định');
    return data;
  },

  get(path) { return this.request('GET', path); },
  post(path, body) { return this.request('POST', path, body); },
  put(path, body) { return this.request('PUT', path, body); },
  delete(path) { return this.request('DELETE', path); },
  upload(path, formData) { return this.request('POST', path, formData, true); },

  async login(username, password) {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Đăng nhập thất bại');
    this.token = data.access_token;
    this.user = { username: data.username, role: data.role, full_name: data.full_name };
    localStorage.setItem('token', this.token);
    localStorage.setItem('user', JSON.stringify(this.user));
    return data;
  },

  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  isAdmin() { return this.user && this.user.role === 'admin'; },
  isLoggedIn() { return !!this.token; }
};

// Toast notifications
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type}`;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 3500);
}

// Format date
function formatDate(d) {
  if (!d) return '—';
  return d;
}

// Format money
function formatMoney(n) {
  return new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
}

// Generate avatar placeholder
function avatarHtml(member, size = 60) {
  const icon = member.gender === 'female' ? '👩' : '👨';
  if (member.avatar) {
    return `<img src="${member.avatar}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:2px solid var(--gold3);" onerror="this.replaceWith(makePlaceholderDiv(${size},'${icon}'))">`;
  }
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;border:2px solid var(--gold3);background:var(--bg3);display:flex;align-items:center;justify-content:center;font-size:${size*0.4}px;flex-shrink:0">${icon}</div>`;
}

function statusBadge(status) {
  if (status === 'alive') return '<span class="badge badge-green">Còn sống</span>';
  if (status === 'deceased') return '<span class="badge badge-gray">Đã mất</span>';
  return '<span class="badge badge-gold">Không rõ</span>';
}

function genderText(g) {
  return g === 'male' ? 'Nam' : g === 'female' ? 'Nữ' : 'Khác';
}

function eventTypeIcon(t) {
  const icons = { birthday: '🎂', death_anniversary: '🕯️', wedding: '💍', anniversary: '🎊', other: '📅' };
  return icons[t] || '📅';
}

function eventTypeLabel(t) {
  const labels = { birthday: 'Sinh nhật', death_anniversary: 'Ngày giỗ', wedding: 'Đám cưới', anniversary: 'Kỷ niệm', other: 'Khác' };
  return labels[t] || 'Sự kiện';
}
