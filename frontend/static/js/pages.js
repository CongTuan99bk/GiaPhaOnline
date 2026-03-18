// ============ RELOAD HELPER ============
// Tracks which page/admin-section is currently visible
let _currentPage = 'home';
let _currentAdminSection = 'members';

function reloadCurrentData() {
  // If admin panel is open, reload the current admin section table
  const adminContent = document.getElementById('adminContent');
  if (adminContent && adminContent.closest('#mainContent')) {
    // We're on admin page - reload the active admin section
    switch (_currentAdminSection) {
      case 'members':   loadAdminMembersTable(); break;
      case 'news':      loadAdminNewsTable(); break;
      case 'events':    loadAdminEventsTable(); break;
      case 'donations': loadAdminDonationsTable(); break;
      case 'users':     loadUsersTable(); break;
    }
  }
  // Also reload the corresponding public list if container exists
  if (document.getElementById('membersList'))    loadMembersList();
  if (document.getElementById('newsList'))       loadNewsList();
  if (document.getElementById('eventsList'))     loadEventsList();
  if (document.getElementById('donationsList'))  loadDonationsList();
  if (document.getElementById('treeSvg'))        drawFamilyTree();
}

// ============ HOME PAGE ============
async function renderHome() {
  _currentPage = 'home';
  const main = document.getElementById('mainContent');
  main.innerHTML = `<div class="loading-page"><div class="spinner"></div></div>`;
  
  try {
    const [stats, events, newsList, settings] = await Promise.allSettled([
      API.get('/members/stats'),
      API.get('/events/upcoming?days=60'),
      API.get('/news/?limit=3'),
      API.get('/settings/')
    ]);

    const s = stats.value || {};
    const upcomingList = (events.value || []).slice(0, 5);
    const news = newsList.value || [];
    const siteSettings = settings.value || {};

    main.innerHTML = `
      <div class="hero-section">
        <span class="hero-emblem">⚜</span>
        <h1 class="hero-title">${siteSettings.site_name || 'Gia Phả Họ Lê'}</h1>
        <p class="hero-sub">${siteSettings.description || 'Lưu giữ và phát huy truyền thống gia tộc'}</p>
        <div class="hero-actions">
          <button class="btn-primary" onclick="navigate('tree')"><i class="fas fa-sitemap"></i> Xem Phả Đồ</button>
          <button class="btn-secondary" onclick="navigate('members')"><i class="fas fa-users"></i> Danh Sách Thành Viên</button>
        </div>
      </div>

      <div class="container">
        ${upcomingList.length ? `
        <div class="upcoming-strip mb-2">
          <span class="upcoming-label"><i class="fas fa-bell"></i> Sắp tới</span>
          ${upcomingList.map(e => `
            <div class="upcoming-item">
              ${eventTypeIcon(e.event_type)}
              <span>${e.title}</span>
              <span class="upcoming-days">${e.days_until === 0 ? 'Hôm nay' : e.days_until + ' ngày'}</span>
            </div>
          `).join('')}
        </div>` : ''}

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-users"></i></div>
            <div><div class="stat-num">${s.total_members || 0}</div><div class="stat-label">Tổng thành viên</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-heart"></i></div>
            <div><div class="stat-num">${s.alive || 0}</div><div class="stat-label">Còn sống</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-layer-group"></i></div>
            <div><div class="stat-num">${(s.generations || []).length}</div><div class="stat-label">Thế hệ</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-hand-holding-heart"></i></div>
            <div><div class="stat-num">${formatMoney(s.total_donation || 0).replace(' ₫','')}</div><div class="stat-label">Đóng góp (₫)</div></div>
          </div>
        </div>

        ${news.length ? `
        <div class="section-divider"><span>✦</span> <span style="color:var(--gold);font-family:'Playfair Display',serif;font-size:1.2rem">Tin Tức Mới Nhất</span> <span>✦</span></div>
        <div class="news-grid">
          ${news.map(n => `
            <div class="card" onclick="showNewsDetail(${n.id})" style="cursor:pointer">
              ${n.thumbnail ? `<img class="card-img" src="${n.thumbnail}" alt="${n.title}">` : `<div class="card-img" style="background:linear-gradient(135deg,#0f0c07,#1a1205);display:flex;align-items:center;justify-content:center;font-size:2.5rem">⚜</div>`}
              <div class="card-body">
                <span class="news-category">${n.category === 'general' ? 'Chung' : n.category}</span>
                <div class="card-title">${n.title}</div>
                <div class="card-meta"><span><i class="fas fa-eye"></i> ${n.view_count}</span><span><i class="fas fa-calendar"></i> ${n.created_at?.slice(0,10)}</span></div>
                ${n.summary ? `<div class="card-summary">${n.summary.slice(0,120)}...</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
        <div class="text-center mt-2">
          <button class="btn-secondary" onclick="navigate('news')">Xem tất cả tin tức <i class="fas fa-arrow-right"></i></button>
        </div>
        ` : ''}

        ${(s.generations || []).length ? `
        <div class="section-divider mt-3"><span>✦</span> <span style="color:var(--gold);font-family:'Playfair Display',serif;font-size:1.2rem">Thống Kê Gia Tộc</span> <span>✦</span></div>
        <div class="two-col">
          <div>
            <h4 style="color:var(--gold2);margin-bottom:1rem;font-family:'Playfair Display',serif">Phân bố theo thế hệ</h4>
            <div style="display:flex;flex-direction:column;gap:.6rem">
              ${(s.generations || []).sort((a,b)=>a.generation-b.generation).map(g => {
                const pct = s.total_members ? Math.round(g.count / s.total_members * 100) : 0;
                return `
                  <div>
                    <div style="display:flex;justify-content:space-between;margin-bottom:.3rem">
                      <span style="color:var(--text2);font-size:.85rem">Đời thứ ${g.generation}</span>
                      <span style="color:var(--gold);font-size:.85rem">${g.count} người</span>
                    </div>
                    <div style="background:var(--border);border-radius:4px;height:8px;overflow:hidden">
                      <div style="background:linear-gradient(90deg,var(--gold3),var(--gold));height:100%;width:${pct}%;border-radius:4px;transition:width .5s"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div>
            <h4 style="color:var(--gold2);margin-bottom:1rem;font-family:'Playfair Display',serif">Tỷ lệ Nam/Nữ</h4>
            <div style="display:flex;gap:1.5rem;justify-content:center;margin:2rem 0">
              <div style="text-align:center">
                <div style="font-size:3rem;color:var(--gold)">👨</div>
                <div style="font-family:'Playfair Display',serif;font-size:2rem;color:var(--gold2)">${s.male || 0}</div>
                <div style="color:var(--text3);font-size:.85rem">Nam</div>
              </div>
              <div style="text-align:center">
                <div style="font-size:3rem;color:var(--gold)">👩</div>
                <div style="font-family:'Playfair Display',serif;font-size:2rem;color:var(--gold2)">${s.female || 0}</div>
                <div style="color:var(--text3);font-size:.85rem">Nữ</div>
              </div>
            </div>
          </div>
        </div>
        ` : ''}
      </div>
    `;
  } catch(e) {
    main.innerHTML = `<div class="container"><p style="color:var(--text3)">Lỗi tải trang: ${e.message}</p></div>`;
  }
}

// ============ MEMBERS PAGE ============
let memberFilter = { status: '', gender: '', gen: '', search: '' };
async function renderMembers() {
  _currentPage = 'members';
  const main = document.getElementById('mainContent');
  main.innerHTML = `<div class="container">
    <div class="page-header">
      <h1 class="page-title">Danh Sách Thành Viên</h1>
      <div class="page-title-line"></div>
    </div>
    ${!API.isLoggedIn() ? `<div class="login-notice"><i class="fas fa-lock"></i> Đăng nhập để xem thông tin chi tiết của từng thành viên. <a href="#" onclick="showLogin();return false;">Đăng nhập ngay</a></div>` : ''}
    <div class="search-bar">
      <i class="fas fa-search" style="color:var(--text3);align-self:center"></i>
      <input type="text" id="memberSearch" placeholder="Tìm kiếm theo tên..." onkeydown="if(event.key==='Enter')searchMembers()">
      <button onclick="searchMembers()">Tìm</button>
    </div>
    <div class="filter-bar" id="filterBar">
      <span class="filter-chip active" onclick="setFilter('status','',this)">Tất cả</span>
      <span class="filter-chip" onclick="setFilter('status','alive',this)">Còn sống</span>
      <span class="filter-chip" onclick="setFilter('status','deceased',this)">Đã mất</span>
      <span class="filter-chip" onclick="setFilter('gender','male',this)">Nam</span>
      <span class="filter-chip" onclick="setFilter('gender','female',this)">Nữ</span>
    </div>
    ${API.isAdmin() ? `<div class="mb-2"><button class="btn-primary" onclick="showMemberForm()"><i class="fas fa-plus"></i> Thêm Thành Viên</button></div>` : ''}
    <div id="membersList"><div class="spinner"></div></div>
  </div>`;
  loadMembersList();
}

function setFilter(key, val, el) {
  memberFilter[key] = val;
  el.closest('.filter-bar').querySelectorAll('.filter-chip').forEach(c => {
    if (c.getAttribute('onclick')?.includes(`'${key}'`)) c.classList.remove('active');
  });
  el.classList.add('active');
  loadMembersList();
}

function searchMembers() {
  memberFilter.search = document.getElementById('memberSearch')?.value || '';
  loadMembersList();
}

async function loadMembersList() {
  const container = document.getElementById('membersList');
  if (!container) return;
  container.innerHTML = '<div class="spinner"></div>';
  try {
    const params = new URLSearchParams({ limit: 200 });
    if (memberFilter.search) params.append('search', memberFilter.search);
    let members = await API.get('/members/?' + params);
    
    if (memberFilter.status) members = members.filter(m => m.status === memberFilter.status);
    if (memberFilter.gender) members = members.filter(m => m.gender === memberFilter.gender);

    if (!members.length) {
      container.innerHTML = '<p style="color:var(--text3);text-align:center;padding:2rem">Không tìm thấy thành viên nào</p>';
      return;
    }

    const loggedIn = API.isLoggedIn();
    container.innerHTML = `
      <p style="color:var(--text3);font-size:.85rem;margin-bottom:1rem">Hiển thị ${members.length} thành viên</p>
      <div class="member-grid">
        ${members.map(m => `
          <div class="member-card" onclick="${loggedIn ? `showMemberDetail(${m.id})` : `showLogin()`}" style="cursor:pointer">
            ${loggedIn && m.avatar
              ? `<img src="${m.avatar}" class="member-avatar" onerror="this.style.display='none'">`
              : `<div class="member-avatar-placeholder">${m.gender === 'female' ? '👩' : '👨'}</div>`
            }
            <div class="member-name">${m.full_name}</div>
            <div class="member-info">
              ${loggedIn && m.birth_date ? `<div><i class="fas fa-birthday-cake"></i> ${m.birth_date}</div>` : ''}
              ${loggedIn && m.occupation ? `<div><i class="fas fa-briefcase"></i> ${m.occupation}</div>` : ''}
              <div>Đời thứ ${m.generation || 1} · ${genderText(m.gender)}</div>
            </div>
            <div style="margin-top:.6rem">${statusBadge(m.status)}</div>
            ${!loggedIn ? `<div style="color:var(--text3);font-size:.75rem;margin-top:.5rem"><i class="fas fa-lock"></i> Đăng nhập để xem chi tiết</div>` : ''}
            ${API.isAdmin() ? `
              <div style="margin-top:.8rem;display:flex;gap:.4rem;justify-content:center" onclick="event.stopPropagation()">
                <button class="btn-secondary btn-sm" onclick="showMemberForm(${m.id})"><i class="fas fa-edit"></i></button>
                <button class="btn-danger btn-sm" onclick="deleteMember(${m.id})"><i class="fas fa-trash"></i></button>
              </div>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

// ============ MEMBER DETAIL ============
async function showMemberDetail(id) {
  if (!API.isLoggedIn()) {
    showLogin();
    return;
  }
  try {
    const [m, allMembers] = await Promise.all([
      API.get(`/members/${id}`),
      API.get('/members/?limit=500')
    ]);
    const membersMap = {};
    allMembers.forEach(x => membersMap[x.id] = x);
    
    const father = m.father_id ? membersMap[m.father_id] : null;
    const mother = m.mother_id ? membersMap[m.mother_id] : null;
    const spouse = m.spouse_id ? membersMap[m.spouse_id] : null;
    const children = allMembers.filter(x => x.father_id === m.id || x.mother_id === m.id);

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-box" style="max-width:750px">
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><i class="fas fa-times"></i></button>
        
        <div class="member-detail-header">
          ${m.avatar 
            ? `<img src="${m.avatar}" class="member-detail-avatar">`
            : `<div class="member-detail-avatar-placeholder">${m.gender === 'female' ? '👩' : '👨'}</div>`
          }
          <div style="flex:1">
            <div class="member-detail-name">${m.full_name}</div>
            ${m.birth_name ? `<div style="color:var(--text3);font-size:.9rem">Tên khai sinh: ${m.birth_name}</div>` : ''}
            <div class="member-detail-meta">
              <span>${genderText(m.gender)}</span>
              <span>Đời thứ ${m.generation}</span>
              ${statusBadge(m.status)}
            </div>
            ${API.isAdmin() ? `
              <div style="margin-top:1rem;display:flex;gap:.6rem;flex-wrap:wrap">
                <button class="btn-secondary btn-sm" onclick="this.closest('.modal-overlay').remove();showMemberForm(${m.id})"><i class="fas fa-edit"></i> Chỉnh sửa</button>
                <label class="btn-secondary btn-sm" style="cursor:pointer"><i class="fas fa-camera"></i> Đổi ảnh<input type="file" accept="image/*" style="display:none" onchange="uploadMemberAvatar(${m.id},this)"></label>
              </div>` : ''}
          </div>
        </div>

        <div class="tabs">
          <div class="tab active" onclick="switchTab(this,'tab-info')">Thông tin</div>
          <div class="tab" onclick="switchTab(this,'tab-family')">Gia đình</div>
          ${m.grave_lat ? `<div class="tab" onclick="switchTab(this,'tab-grave');initGraveMap(${m.grave_lat},${m.grave_lng},'${m.grave_address||''}')">Mộ phần</div>` : ''}
          ${m.biography ? `<div class="tab" onclick="switchTab(this,'tab-bio')">Tiểu sử</div>` : ''}
        </div>

        <div id="tab-info">
          <div class="info-grid">
            <div class="info-item"><div class="info-label">Ngày sinh</div><div class="info-value">${m.birth_date || '—'}</div></div>
            <div class="info-item"><div class="info-label">Nơi sinh</div><div class="info-value">${m.birth_place || '—'}</div></div>
            ${m.status === 'deceased' ? `
            <div class="info-item"><div class="info-label">Ngày mất</div><div class="info-value">${m.death_date || '—'}</div></div>
            <div class="info-item"><div class="info-label">Nơi mất</div><div class="info-value">${m.death_place || '—'}</div></div>` : ''}
            <div class="info-item"><div class="info-label">Địa chỉ</div><div class="info-value">${m.address || '—'}</div></div>
            <div class="info-item"><div class="info-label">Nghề nghiệp</div><div class="info-value">${m.occupation || '—'}</div></div>
            ${m.phone ? `<div class="info-item"><div class="info-label">Điện thoại</div><div class="info-value">${m.phone}</div></div>` : ''}
            ${m.email ? `<div class="info-item"><div class="info-label">Email</div><div class="info-value">${m.email}</div></div>` : ''}
          </div>
        </div>

        <div id="tab-family" class="hidden">
          <div style="display:flex;flex-direction:column;gap:.8rem">
            ${father ? `<div class="info-item" style="cursor:pointer" onclick="this.closest('.modal-overlay').remove();showMemberDetail(${father.id})"><div class="info-label">Cha</div><div class="info-value" style="color:var(--gold)">${father.full_name}</div></div>` : ''}
            ${mother ? `<div class="info-item" style="cursor:pointer" onclick="this.closest('.modal-overlay').remove();showMemberDetail(${mother.id})"><div class="info-label">Mẹ</div><div class="info-value" style="color:var(--gold)">${mother.full_name}</div></div>` : ''}
            ${spouse ? `<div class="info-item" style="cursor:pointer" onclick="this.closest('.modal-overlay').remove();showMemberDetail(${spouse.id})"><div class="info-label">Vợ/Chồng</div><div class="info-value" style="color:var(--gold)">${spouse.full_name}</div></div>` : ''}
            ${children.length ? `
              <div class="info-item">
                <div class="info-label">Con cái (${children.length})</div>
                <div style="display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.4rem">
                  ${children.map(c => `<span style="cursor:pointer;color:var(--gold);font-size:.9rem" onclick="this.closest('.modal-overlay').remove();showMemberDetail(${c.id})">${c.full_name}</span>`).join(', ')}
                </div>
              </div>` : ''}
          </div>
        </div>

        ${m.grave_lat ? `
        <div id="tab-grave" class="hidden">
          <div class="info-item mb-2"><div class="info-label">Địa chỉ mộ phần</div><div class="info-value">${m.grave_address || '—'}</div></div>
          <div id="graveMap"></div>
        </div>` : ''}

        ${m.biography ? `
        <div id="tab-bio" class="hidden">
          <div style="color:var(--text2);line-height:1.9;font-size:.92rem">${m.biography}</div>
        </div>` : ''}
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if(e.target === modal) modal.remove(); });
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  }
}

function switchTab(el, tabId) {
  el.closest('.tabs').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  const parent = el.closest('.modal-box') || document.body;
  parent.querySelectorAll('[id^="tab-"]').forEach(t => t.classList.add('hidden'));
  const target = parent.querySelector('#' + tabId);
  if (target) target.classList.remove('hidden');
}

function initGraveMap(lat, lng, address) {
  setTimeout(() => {
    const mapEl = document.getElementById('graveMap');
    if (!mapEl || mapEl.dataset.initialized) return;
    mapEl.dataset.initialized = '1';
    mapEl.innerHTML = `<iframe src="https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed" width="100%" height="300" style="border:none;border-radius:8px" allowfullscreen></iframe>`;
  }, 100);
}

async function uploadMemberAvatar(id, input) {
  const file = input.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  try {
    await API.upload(`/members/${id}/avatar`, fd);
    showToast('Cập nhật ảnh thành công');
    closeAllDynamicModals();
    reloadCurrentData();
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  }
}

async function deleteMember(id) {
  if (!confirm('Xóa thành viên này?')) return;
  try {
    await API.delete(`/members/${id}`);
    showToast('Đã xóa thành viên');
    reloadCurrentData();
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  }
}

// ============ MEMBER FORM ============
async function showMemberForm(id = null) {
  let member = null;
  let allMembers = [];
  try {
    allMembers = await API.get('/members/?limit=500');
    if (id) member = await API.get(`/members/${id}`);
  } catch(e) {}

  const sel = (fld) => allMembers.map(m => `<option value="${m.id}" ${member?.[fld]==m.id?'selected':''}>${m.full_name} (Đời ${m.generation})</option>`).join('');

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'memberFormModal';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:700px">
      <button class="modal-close" onclick="document.getElementById('memberFormModal').remove()"><i class="fas fa-times"></i></button>
      <h3 class="modal-title">${id ? 'Chỉnh Sửa Thành Viên' : 'Thêm Thành Viên Mới'}</h3>
      
      <div class="form-row">
        <div class="field-group"><label>Họ và tên *</label><input id="mFullName" value="${member?.full_name||''}"></div>
        <div class="field-group"><label>Tên khai sinh</label><input id="mBirthName" value="${member?.birth_name||''}"></div>
      </div>
      <div class="form-row">
        <div class="field-group"><label>Giới tính</label>
          <select id="mGender">
            <option value="male" ${member?.gender==='male'||!member?'selected':''}>Nam</option>
            <option value="female" ${member?.gender==='female'?'selected':''}>Nữ</option>
            <option value="other" ${member?.gender==='other'?'selected':''}>Khác</option>
          </select>
        </div>
        <div class="field-group"><label>Trạng thái</label>
          <select id="mStatus">
            <option value="alive" ${member?.status==='alive'||!member?'selected':''}>Còn sống</option>
            <option value="deceased" ${member?.status==='deceased'?'selected':''}>Đã mất</option>
            <option value="unknown" ${member?.status==='unknown'?'selected':''}>Không rõ</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="field-group"><label>Ngày sinh (VD: 1980-05-15)</label><input id="mBirthDate" value="${member?.birth_date||''}"></div>
        <div class="field-group"><label>Ngày mất</label><input id="mDeathDate" value="${member?.death_date||''}"></div>
      </div>
      <div class="form-row">
        <div class="field-group"><label>Nơi sinh</label><input id="mBirthPlace" value="${member?.birth_place||''}"></div>
        <div class="field-group"><label>Địa chỉ hiện tại</label><input id="mAddress" value="${member?.address||''}"></div>
      </div>
      <div class="form-row">
        <div class="field-group"><label>Nghề nghiệp</label><input id="mOccupation" value="${member?.occupation||''}"></div>
        <div class="field-group"><label>Số điện thoại</label><input id="mPhone" value="${member?.phone||''}"></div>
      </div>
      <div class="form-row">
        <div class="field-group"><label>Thế hệ (đời)</label><input id="mGeneration" type="number" min="1" value="${member?.generation||1}"></div>
        <div class="field-group"><label>Email</label><input id="mEmail" value="${member?.email||''}"></div>
      </div>
      <div class="form-row">
        <div class="field-group"><label>Cha</label>
          <select id="mFather"><option value="">-- Chọn cha --</option>${sel('father_id')}</select>
        </div>
        <div class="field-group"><label>Mẹ</label>
          <select id="mMother"><option value="">-- Chọn mẹ --</option>${sel('mother_id')}</select>
        </div>
      </div>
      <div class="field-group"><label>Vợ/Chồng</label>
        <select id="mSpouse"><option value="">-- Chọn vợ/chồng --</option>${sel('spouse_id')}</select>
      </div>
      <div class="field-group"><label>Địa chỉ mộ phần</label><input id="mGraveAddr" value="${member?.grave_address||''}"></div>
      <div class="form-row">
        <div class="field-group"><label>Tọa độ mộ - Vĩ độ (lat)</label><input id="mGraveLat" value="${member?.grave_lat||''}" placeholder="VD: 21.0285"></div>
        <div class="field-group"><label>Tọa độ mộ - Kinh độ (lng)</label><input id="mGraveLng" value="${member?.grave_lng||''}" placeholder="VD: 105.8542"></div>
      </div>
      <div class="field-group"><label>Tiểu sử</label><textarea id="mBio" rows="4"></textarea></div>
      
      <div id="memberFormErr" class="error-msg hidden"></div>
      <div style="display:flex;gap:.8rem;justify-content:flex-end;margin-top:1rem">
        <button class="btn-secondary" onclick="document.getElementById('memberFormModal').remove()">Hủy</button>
        <button class="btn-primary" onclick="saveMember(${id||'null'})"><i class="fas fa-save"></i> Lưu</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if(e.target === modal) modal.remove(); });
  // Set textarea qua DOM tránh lỗi ký tự đặc biệt
  if (member) document.getElementById('mBio').value = member.biography || '';
}

async function saveMember(id) {
  const idVal = (id === 'null' || id === null || id === undefined) ? null : Number(id);
  const data = {
    full_name: document.getElementById('mFullName').value.trim(),
    birth_name: document.getElementById('mBirthName').value.trim() || null,
    gender: document.getElementById('mGender').value,
    status: document.getElementById('mStatus').value,
    birth_date: document.getElementById('mBirthDate').value || null,
    death_date: document.getElementById('mDeathDate').value || null,
    birth_place: document.getElementById('mBirthPlace').value || null,
    address: document.getElementById('mAddress').value || null,
    occupation: document.getElementById('mOccupation').value || null,
    phone: document.getElementById('mPhone').value || null,
    email: document.getElementById('mEmail').value || null,
    generation: parseInt(document.getElementById('mGeneration').value) || 1,
    father_id: document.getElementById('mFather').value ? parseInt(document.getElementById('mFather').value) : null,
    mother_id: document.getElementById('mMother').value ? parseInt(document.getElementById('mMother').value) : null,
    spouse_id: document.getElementById('mSpouse').value ? parseInt(document.getElementById('mSpouse').value) : null,
    grave_address: document.getElementById('mGraveAddr').value || null,
    grave_lat: document.getElementById('mGraveLat').value ? parseFloat(document.getElementById('mGraveLat').value) : null,
    grave_lng: document.getElementById('mGraveLng').value ? parseFloat(document.getElementById('mGraveLng').value) : null,
    biography: document.getElementById('mBio').value || null,
  };
  if (!data.full_name) {
    document.getElementById('memberFormErr').textContent = 'Vui lòng nhập họ tên';
    document.getElementById('memberFormErr').classList.remove('hidden');
    return;
  }
  try {
    if (idVal) await API.put(`/members/${idVal}`, data);
    else await API.post('/members/', data);
    showToast(idVal ? 'Đã cập nhật thành viên' : 'Đã thêm thành viên mới');
    const fm = document.getElementById('memberFormModal');
    if (fm) fm.remove();
    reloadCurrentData();
  } catch(e) {
    document.getElementById('memberFormErr').textContent = e.message;
    document.getElementById('memberFormErr').classList.remove('hidden');
  }
}

// ============ NEWS PAGE ============
async function renderNews() {
  _currentPage = 'news';
  const main = document.getElementById('mainContent');
  main.innerHTML = `<div class="container">
    <div class="page-header">
      <h1 class="page-title">Tin Tức & Bài Viết</h1>
      <div class="page-title-line"></div>
    </div>
    ${API.isAdmin() ? `<div class="mb-2"><button class="btn-primary" onclick="showNewsForm()"><i class="fas fa-plus"></i> Thêm Bài Viết</button></div>` : ''}
    <div id="newsList"><div class="spinner"></div></div>
  </div>`;
  loadNewsList();
}

async function loadNewsList() {
  const container = document.getElementById('newsList');
  if (!container) return;
  try {
    const news = await API.get('/news/?' + (API.isAdmin() ? 'all=true&' : '') + 'limit=50');
    if (!news.length) {
      container.innerHTML = '<p style="color:var(--text3);text-align:center;padding:3rem">Chưa có bài viết nào</p>';
      return;
    }
    container.innerHTML = `<div class="news-grid">
      ${news.map(n => `
        <div class="card" style="cursor:pointer" onclick="showNewsDetail(${n.id})">
          ${n.thumbnail ? `<img class="card-img" src="${n.thumbnail}" alt="">` : `<div class="card-img" style="background:linear-gradient(135deg,#0f0c07,#1a1205);display:flex;align-items:center;justify-content:center;font-size:3rem">⚜</div>`}
          <div class="card-body">
            <span class="news-category">${n.category}</span>
            ${!n.is_published ? '<span class="badge badge-gray" style="margin-left:.4rem">Nháp</span>' : ''}
            <div class="card-title">${n.title}</div>
            <div class="card-meta">
              <span><i class="fas fa-eye"></i> ${n.view_count}</span>
              <span><i class="fas fa-calendar"></i> ${n.created_at?.slice(0,10)}</span>
            </div>
            ${n.summary ? `<div class="card-summary">${n.summary.slice(0,100)}...</div>` : ''}
            ${API.isAdmin() ? `
              <div style="margin-top:.8rem;display:flex;gap:.5rem" onclick="event.stopPropagation()">
                <button class="btn-secondary btn-sm" onclick="showNewsForm(${n.id})"><i class="fas fa-edit"></i> Sửa</button>
                <button class="btn-danger btn-sm" onclick="deleteNews(${n.id})"><i class="fas fa-trash"></i></button>
              </div>` : ''}
          </div>
        </div>
      `).join('')}
    </div>`;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

async function showNewsDetail(id) {
  try {
    const n = await API.get(`/news/${id}`);
    if (!n || !n.title) { showToast('Không tìm thấy bài viết', 'error'); return; }
    const categoryLabels = { general: 'Chung', ancestry: 'Gia tộc', event: 'Sự kiện', memorial: 'Tưởng niệm' };
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-box" style="max-width:800px">
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><i class="fas fa-times"></i></button>
        ${n.thumbnail ? `<img src="${n.thumbnail}" style="width:100%;max-height:300px;object-fit:cover;border-radius:var(--radius);margin-bottom:1rem">` : ''}
        <span class="news-category">${categoryLabels[n.category] || n.category || 'Chung'}</span>
        <h2 style="font-family:'Playfair Display',serif;font-size:1.8rem;color:var(--text);margin:1rem 0 .5rem">${n.title || ''}</h2>
        <div style="color:var(--text3);font-size:.82rem;margin-bottom:1.5rem">
          <i class="fas fa-eye"></i> ${n.view_count ?? 0} lượt xem · <i class="fas fa-calendar"></i> ${n.created_at ? n.created_at.slice(0,10) : '—'}
        </div>
        <div class="news-detail-content" id="newsDetailContent"></div>
      </div>
    `;
    document.body.appendChild(modal);
    // Set content qua DOM để tránh lỗi ký tự đặc biệt trong innerHTML
    document.getElementById('newsDetailContent').innerHTML = n.content || '';
    modal.addEventListener('click', e => { if(e.target === modal) modal.remove(); });
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  }
}

async function showNewsForm(id = null) {
  let news = null;
  if (id) {
    try {
      // Lấy từ list để không tăng view_count
      const list = await API.get('/news/?all=true&limit=1000');
      news = list.find(n => n.id == id) || null;
    } catch(e) {}
  }

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'newsFormModal';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:700px">
      <button class="modal-close" onclick="document.getElementById('newsFormModal').remove()"><i class="fas fa-times"></i></button>
      <h3 class="modal-title">${id ? 'Sửa Bài Viết' : 'Thêm Bài Viết Mới'}</h3>
      <div class="field-group"><label>Tiêu đề *</label><input id="nTitle"></div>
      <div class="field-group"><label>Tóm tắt</label><textarea id="nSummary" rows="2"></textarea></div>
      <div class="field-group"><label>Nội dung *</label><textarea id="nContent" rows="10"></textarea></div>
      <div class="form-row">
        <div class="field-group"><label>Danh mục</label>
          <select id="nCategory">
            <option value="general">Chung</option>
            <option value="ancestry">Gia tộc</option>
            <option value="event">Sự kiện</option>
            <option value="memorial">Tưởng niệm</option>
          </select>
        </div>
        <div class="field-group"><label>Trạng thái</label>
          <select id="nPublished">
            <option value="true">Đã xuất bản</option>
            <option value="false">Nháp</option>
          </select>
        </div>
      </div>
      <div class="field-group"><label>Ảnh bìa</label>
        <input type="file" id="nThumbInput" accept="image/*" style="color:var(--text2)">
        <div id="nThumbPreview">${id && news?.thumbnail ? `<img src="${news.thumbnail}" style="max-height:100px;margin-top:.5rem;border-radius:4px;display:block">` : ''}</div>
        ${!id ? `<small style="color:var(--text3)">Ảnh sẽ được upload khi lưu bài viết.</small>` : ''}
      </div>
      <div id="newsFormErr" class="error-msg hidden"></div>
      <div style="display:flex;gap:.8rem;justify-content:flex-end;margin-top:1rem">
        <button class="btn-secondary" onclick="document.getElementById('newsFormModal').remove()">Hủy</button>
        <button class="btn-primary" onclick="saveNews(${id||'null'})"><i class="fas fa-save"></i> Lưu</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if(e.target === modal) modal.remove(); });
  // Set values qua DOM sau khi modal đã append — tránh lỗi ký tự đặc biệt
  if (news) {
    document.getElementById('nTitle').value     = news.title   || '';
    document.getElementById('nSummary').value   = news.summary || '';
    document.getElementById('nContent').value   = news.content || '';
    document.getElementById('nCategory').value  = news.category || 'general';
    document.getElementById('nPublished').value = news.is_published === false ? 'false' : 'true';
  }
}

async function saveNews(id) {
  const idVal = (id === 'null' || id === null || id === undefined) ? null : Number(id);
  const data = {
    title: document.getElementById('nTitle').value.trim(),
    summary: document.getElementById('nSummary').value || null,
    content: document.getElementById('nContent').value,
    category: document.getElementById('nCategory').value,
    is_published: document.getElementById('nPublished').value === 'true'
  };
  if (!data.title || !data.content) {
    document.getElementById('newsFormErr').textContent = 'Vui lòng nhập tiêu đề và nội dung';
    document.getElementById('newsFormErr').classList.remove('hidden');
    return;
  }
  try {
    let saved;
    if (idVal) saved = await API.put(`/news/${idVal}`, data);
    else saved = await API.post('/news/', data);
    // Upload ảnh nếu có file được chọn
    const thumbInput = document.getElementById('nThumbInput');
    if (thumbInput && thumbInput.files && thumbInput.files[0]) {
      const fd = new FormData();
      fd.append('file', thumbInput.files[0]);
      await API.upload(`/news/${saved.id}/thumbnail`, fd);
    }
    showToast('Đã lưu bài viết');
    const fm = document.getElementById('newsFormModal');
    if (fm) fm.remove();
    reloadCurrentData();
  } catch(e) {
    document.getElementById('newsFormErr').textContent = e.message;
    document.getElementById('newsFormErr').classList.remove('hidden');
  }
}

async function uploadNewsThumbnail(id, input) {
  const file = input.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  try {
    const res = await API.upload(`/news/${id}/thumbnail`, fd);
    const preview = document.getElementById('nThumbPreview');
    if (preview && res.thumbnail) {
      preview.innerHTML = `<img src="${res.thumbnail}?t=${Date.now()}" style="max-height:100px;margin-top:.5rem;border-radius:4px;display:block">`;
    }
    showToast('Đã cập nhật ảnh bìa');
    reloadCurrentData();
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  }
}

async function deleteNews(id) {
  if (!confirm('Xóa bài viết này?')) return;
  try {
    await API.delete(`/news/${id}`);
    showToast('Đã xóa bài viết');
    reloadCurrentData();  // ← reload đúng trang
  } catch(e) {
    showToast(e.message, 'error');
  }
}

// ============ EVENTS PAGE ============
async function renderEvents() {
  _currentPage = 'events';
  const main = document.getElementById('mainContent');
  main.innerHTML = `<div class="container">
    <div class="page-header">
      <h1 class="page-title">Sự Kiện & Lịch Dòng Họ</h1>
      <div class="page-title-line"></div>
    </div>
    ${API.isAdmin() ? `<div class="mb-2"><button class="btn-primary" onclick="showEventForm()"><i class="fas fa-plus"></i> Thêm Sự Kiện</button></div>` : ''}
    <div id="eventsList"><div class="spinner"></div></div>
  </div>`;
  loadEventsList();
}

async function loadEventsList() {
  const container = document.getElementById('eventsList');
  if (!container) return;
  try {
    const [events, upcoming] = await Promise.all([
      API.get('/events/?limit=100'),
      API.get('/events/upcoming?days=365')
    ]);
    
    if (!events.length) {
      container.innerHTML = '<p style="color:var(--text3);text-align:center;padding:3rem">Chưa có sự kiện nào</p>';
      return;
    }

    const upcomingIds = new Set(upcoming.map(e => e.id));
    container.innerHTML = `
      ${upcoming.length ? `
        <h3 style="color:var(--gold2);font-family:'Playfair Display',serif;margin-bottom:1rem"><i class="fas fa-bell" style="color:var(--gold)"></i> Sắp diễn ra</h3>
        <div class="event-list mb-3">
          ${upcoming.slice(0,10).map(e => renderEventItem(e, true)).join('')}
        </div>
      ` : ''}
      <h3 style="color:var(--gold2);font-family:'Playfair Display',serif;margin-bottom:1rem">Tất cả sự kiện</h3>
      <div class="event-list">
        ${events.map(e => renderEventItem(e, false, upcomingIds.has(e.id))).join('')}
      </div>
    `;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

function renderEventItem(e, showDays = false, highlight = false) {
  const parts = (e.event_date || '').split('-');
  const day = parts[2] || '--';
  const month = parts[1] ? `Tháng ${parseInt(parts[1])}` : '';
  return `
    <div class="event-item">
      <div class="event-date-box">
        <div class="event-day">${day}</div>
        <div class="event-month">${month}</div>
      </div>
      <div style="flex:1">
        <div class="event-name">${e.title}</div>
        <div class="event-detail">
          ${e.location ? `<i class="fas fa-map-marker-alt"></i> ${e.location} · ` : ''}
          ${e.lunar_date ? `Âm lịch: ${e.lunar_date} · ` : ''}
          ${eventTypeLabel(e.event_type)}
          ${showDays && e.days_until !== undefined ? `<span class="upcoming-days" style="margin-left:.5rem">${e.days_until === 0 ? 'Hôm nay' : e.days_until + ' ngày nữa'}</span>` : ''}
        </div>
      </div>
      <div class="event-type-icon">${eventTypeIcon(e.event_type)}</div>
      ${API.isAdmin() ? `
        <div style="display:flex;flex-direction:column;gap:.3rem">
          <button class="btn-secondary btn-sm" onclick="showEventForm(${e.id})"><i class="fas fa-edit"></i></button>
          <button class="btn-danger btn-sm" onclick="deleteEvent(${e.id})"><i class="fas fa-trash"></i></button>
        </div>` : ''}
    </div>
  `;
}

async function showEventForm(id = null) {
  let ev = null;
  if (id) try { ev = (await API.get('/events/?limit=200')).find(e => e.id == id); } catch(e) {}
  const members = await API.get('/members/?limit=500');

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'eventFormModal';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:550px">
      <button class="modal-close" onclick="document.getElementById('eventFormModal').remove()"><i class="fas fa-times"></i></button>
      <h3 class="modal-title">${id ? 'Sửa Sự Kiện' : 'Thêm Sự Kiện'}</h3>
      <div class="field-group"><label>Tên sự kiện *</label><input id="evTitle" value="${ev?.title||''}"></div>
      <div class="form-row">
        <div class="field-group"><label>Loại sự kiện</label>
          <select id="evType">
            <option value="death_anniversary" ${ev?.event_type==='death_anniversary'?'selected':''}>Ngày giỗ</option>
            <option value="birthday" ${ev?.event_type==='birthday'?'selected':''}>Sinh nhật</option>
            <option value="wedding" ${ev?.event_type==='wedding'?'selected':''}>Đám cưới</option>
            <option value="anniversary" ${ev?.event_type==='anniversary'?'selected':''}>Kỷ niệm</option>
            <option value="other" ${ev?.event_type==='other'||!ev?.event_type?'selected':''}>Khác</option>
          </select>
        </div>
        <div class="field-group"><label>Ngày (dương lịch)</label><input id="evDate" value="${ev?.event_date||''}" placeholder="YYYY-MM-DD hoặc --MM-DD"></div>
      </div>
      <div class="form-row">
        <div class="field-group"><label>Âm lịch (tùy chọn)</label><input id="evLunar" value="${ev?.lunar_date||''}" placeholder="VD: 15/07"></div>
        <div class="field-group"><label>Địa điểm</label><input id="evLocation" value="${ev?.location||''}"></div>
      </div>
      <div class="field-group"><label>Liên quan đến thành viên</label>
        <select id="evMember">
          <option value="">-- Không chọn --</option>
          ${members.map(m => `<option value="${m.id}" ${ev?.member_id==m.id?'selected':''}>${m.full_name}</option>`).join('')}
        </select>
      </div>
      <div class="field-group"><label>Mô tả</label><textarea id="evDesc" rows="3"></textarea></div>
      <div class="field-group">
        <label><input type="checkbox" id="evRecurring" ${ev?.is_recurring!==false?'checked':''}> Hằng năm</label>
      </div>
      <div id="evErr" class="error-msg hidden"></div>
      <div style="display:flex;gap:.8rem;justify-content:flex-end;margin-top:1rem">
        <button class="btn-secondary" onclick="document.getElementById('eventFormModal').remove()">Hủy</button>
        <button class="btn-primary" onclick="saveEvent(${id||'null'})"><i class="fas fa-save"></i> Lưu</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if(e.target === modal) modal.remove(); });
  if (ev) document.getElementById('evDesc').value = ev.description || '';
}

async function saveEvent(id) {
  const idVal = (id === 'null' || id === null || id === undefined) ? null : Number(id);
  const data = {
    title: document.getElementById('evTitle').value.trim(),
    event_type: document.getElementById('evType').value,
    event_date: document.getElementById('evDate').value,
    lunar_date: document.getElementById('evLunar').value || null,
    location: document.getElementById('evLocation').value || null,
    member_id: document.getElementById('evMember').value ? parseInt(document.getElementById('evMember').value) : null,
    description: document.getElementById('evDesc').value || null,
    is_recurring: document.getElementById('evRecurring').checked,
  };
  if (!data.title || !data.event_date) {
    document.getElementById('evErr').textContent = 'Vui lòng nhập tên và ngày sự kiện';
    document.getElementById('evErr').classList.remove('hidden');
    return;
  }
  try {
    if (idVal) await API.put(`/events/${idVal}`, data);
    else await API.post('/events/', data);
    showToast('Đã lưu sự kiện');
    const fm = document.getElementById('eventFormModal');
    if (fm) fm.remove();
    reloadCurrentData();
  } catch(e) {
    document.getElementById('evErr').textContent = e.message;
    document.getElementById('evErr').classList.remove('hidden');
  }
}

async function deleteEvent(id) {
  if (!confirm('Xóa sự kiện này?')) return;
  try {
    await API.delete(`/events/${id}`);
    showToast('Đã xóa');
    reloadCurrentData();  // ← reload đúng trang
  } catch(e) {
    showToast(e.message, 'error');
  }
}

// ============ DONATIONS PAGE ============
async function renderDonations() {
  _currentPage = 'donations';
  const main = document.getElementById('mainContent');
  main.innerHTML = `<div class="container">
    <div class="page-header">
      <h1 class="page-title">Đóng Góp Quỹ Dòng Họ</h1>
      <div class="page-title-line"></div>
    </div>
    <div id="donationStats"></div>
    <div id="bankInfoBox"></div>
    ${API.isAdmin() ? `<div class="mb-2"><button class="btn-primary" onclick="showDonationForm()"><i class="fas fa-plus"></i> Ghi Nhận Đóng Góp</button></div>` : ''}
    <div id="donationsList"><div class="spinner"></div></div>
  </div>`;
  loadDonationsList();
  loadBankInfo();
}

async function loadBankInfo() {
  const box = document.getElementById('bankInfoBox');
  if (!box) return;
  try {
    const s = await API.get('/settings/');
    const hasBank = s.bank_name || s.bank_account || s.bank_holder;
    if (!hasBank && !s.bank_qr) return;
    box.innerHTML = `
      <div class="bank-info-card">
        <div class="bank-info-header">
          <i class="fas fa-university"></i>
          <span>Thông Tin Tài Khoản Đóng Góp</span>
        </div>
        <div class="bank-info-body">
          <div class="bank-details">
            ${s.bank_name ? `
              <div class="bank-row">
                <span class="bank-label">Ngân hàng</span>
                <span class="bank-value">${s.bank_name}</span>
              </div>` : ''}
            ${s.bank_account ? `
              <div class="bank-row">
                <span class="bank-label">Số tài khoản</span>
                <span class="bank-value bank-account-num">
                  ${s.bank_account}
                  <button class="copy-btn" onclick="copyText('${s.bank_account}',this)" title="Sao chép">
                    <i class="fas fa-copy"></i>
                  </button>
                </span>
              </div>` : ''}
            ${s.bank_holder ? `
              <div class="bank-row">
                <span class="bank-label">Chủ tài khoản</span>
                <span class="bank-value">${s.bank_holder}</span>
              </div>` : ''}
            <div class="bank-note">
              <i class="fas fa-info-circle"></i>
              Vui lòng ghi rõ họ tên và mục đích khi chuyển khoản.
            </div>
          </div>
          ${s.bank_qr ? `
            <div class="bank-qr">
              <img src="${s.bank_qr}" alt="QR Code" onclick="showQRFull('${s.bank_qr}')">
              <div style="color:var(--text3);font-size:.75rem;margin-top:.4rem;text-align:center">Quét để chuyển khoản</div>
            </div>` : ''}
        </div>
      </div>
    `;
  } catch(e) {}
}

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const icon = btn.querySelector('i');
    icon.className = 'fas fa-check';
    btn.style.color = 'var(--gold)';
    setTimeout(() => { icon.className = 'fas fa-copy'; btn.style.color = ''; }, 1800);
  });
}

function showQRFull(url) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:360px;text-align:center;padding:1.5rem">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><i class="fas fa-times"></i></button>
      <p style="color:var(--gold2);font-family:'Playfair Display',serif;font-size:1.1rem;margin-bottom:1rem">Quét QR để chuyển khoản</p>
      <img src="${url}" style="width:100%;border-radius:var(--radius);border:2px solid var(--gold3)">
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if(e.target===modal) modal.remove(); });
}

async function loadDonationsList() {
  const container = document.getElementById('donationsList');
  if (!container) return;
  const statsEl = document.getElementById('donationStats');
  try {
    const list = await API.get('/donations/?limit=100');
    const total = list.reduce((s, d) => s + d.amount, 0);
    const verified = list.filter(d => d.is_verified).reduce((s, d) => s + d.amount, 0);
    
    const loggedIn = API.isLoggedIn();
    if (statsEl) {
      statsEl.innerHTML = loggedIn ? `
        <div class="stats-grid mb-2" style="grid-template-columns:repeat(3,1fr)">
          <div class="stat-card"><div class="stat-icon"><i class="fas fa-donate"></i></div><div><div class="stat-num">${list.length}</div><div class="stat-label">Lượt đóng góp</div></div></div>
          <div class="stat-card"><div class="stat-icon"><i class="fas fa-coins"></i></div><div><div class="stat-num" style="font-size:1.2rem">${formatMoney(total)}</div><div class="stat-label">Tổng cộng</div></div></div>
          <div class="stat-card"><div class="stat-icon"><i class="fas fa-check-circle"></i></div><div><div class="stat-num" style="font-size:1.2rem">${formatMoney(verified)}</div><div class="stat-label">Đã xác nhận</div></div></div>
        </div>
      ` : `
        <div class="stats-grid mb-2" style="grid-template-columns:repeat(1,1fr)">
          <div class="stat-card"><div class="stat-icon"><i class="fas fa-donate"></i></div><div><div class="stat-num">${list.length}</div><div class="stat-label">Lượt đóng góp</div></div></div>
        </div>
        <div class="login-notice"><i class="fas fa-lock"></i> Đăng nhập để xem tổng số tiền đóng góp. <a href="#" onclick="showLogin();return false;">Đăng nhập ngay</a></div>
      `;
    }

    if (!list.length) {
      container.innerHTML = '<p style="color:var(--text3);text-align:center;padding:3rem">Chưa có dữ liệu đóng góp</p>';
      return;
    }
    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:.7rem">
        ${list.map(d => `
          <div class="donation-card">
            <div>
              <div style="font-weight:600;color:var(--text)">${d.donor_name}</div>
              <div style="color:var(--text3);font-size:.82rem">${d.donation_date} · ${d.purpose || 'Đóng góp quỹ'}</div>
              ${loggedIn && d.note ? `<div style="color:var(--text3);font-size:.8rem;margin-top:.2rem">${d.note}</div>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:1rem">
              ${loggedIn
                ? `<div class="donation-amount">${formatMoney(d.amount)}</div>
                   ${d.is_verified ? '<span class="badge badge-green"><i class="fas fa-check"></i> Xác nhận</span>' : '<span class="badge badge-gray">Chờ xác nhận</span>'}`
                : `<div style="color:var(--text3);font-size:.85rem"><i class="fas fa-lock"></i> Đăng nhập để xem</div>`
              }
              ${API.isAdmin() ? `
                <div style="display:flex;gap:.4rem">
                  ${!d.is_verified ? `<button class="btn-secondary btn-sm" onclick="verifyDonation(${d.id})"><i class="fas fa-check"></i></button>` : ''}
                  <button class="btn-danger btn-sm" onclick="deleteDonation(${d.id})"><i class="fas fa-trash"></i></button>
                </div>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

async function showDonationForm() {
  const members = await API.get('/members/?limit=500');
  const today = new Date().toISOString().slice(0,10);
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'donationFormModal';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:480px">
      <button class="modal-close" onclick="document.getElementById('donationFormModal').remove()"><i class="fas fa-times"></i></button>
      <h3 class="modal-title">Ghi Nhận Đóng Góp</h3>
      <div class="field-group"><label>Tên người đóng góp *</label><input id="dName" placeholder="Họ và tên"></div>
      <div class="form-row">
        <div class="field-group"><label>Số tiền (₫) *</label><input id="dAmount" type="number" placeholder="500000"></div>
        <div class="field-group"><label>Ngày đóng góp</label><input id="dDate" value="${today}"></div>
      </div>
      <div class="field-group"><label>Thành viên liên quan</label>
        <select id="dMember"><option value="">-- Không chọn --</option>
          ${members.map(m => `<option value="${m.id}">${m.full_name}</option>`).join('')}
        </select>
      </div>
      <div class="field-group"><label>Mục đích</label><input id="dPurpose" placeholder="VD: Quỹ xây từ đường"></div>
      <div class="field-group"><label>Ghi chú</label><textarea id="dNote" rows="2"></textarea></div>
      <div id="dErr" class="error-msg hidden"></div>
      <div style="display:flex;gap:.8rem;justify-content:flex-end;margin-top:1rem">
        <button class="btn-secondary" onclick="document.getElementById('donationFormModal').remove()">Hủy</button>
        <button class="btn-primary" onclick="saveDonation()"><i class="fas fa-save"></i> Lưu</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if(e.target === modal) modal.remove(); });
}

async function saveDonation() {
  const data = {
    donor_name: document.getElementById('dName').value.trim(),
    amount: parseFloat(document.getElementById('dAmount').value),
    donation_date: document.getElementById('dDate').value,
    member_id: document.getElementById('dMember').value ? parseInt(document.getElementById('dMember').value) : null,
    purpose: document.getElementById('dPurpose').value || null,
    note: document.getElementById('dNote').value || null,
  };
  if (!data.donor_name || !data.amount) {
    document.getElementById('dErr').textContent = 'Vui lòng nhập đủ thông tin';
    document.getElementById('dErr').classList.remove('hidden');
    return;
  }
  try {
    await API.post('/donations/', data);
    showToast('Đã ghi nhận đóng góp');
    const fm = document.getElementById('donationFormModal');
    if (fm) fm.remove();
    reloadCurrentData();
  } catch(e) {
    document.getElementById('dErr').textContent = e.message;
    document.getElementById('dErr').classList.remove('hidden');
  }
}

async function verifyDonation(id) {
  try {
    await API.put(`/donations/${id}/verify`, {});
    showToast('Đã xác nhận');
    reloadCurrentData();  // ← reload đúng trang
  } catch(e) {
    showToast(e.message, 'error');
  }
}

async function deleteDonation(id) {
  if (!confirm('Xóa khoản đóng góp này?')) return;
  try {
    await API.delete(`/donations/${id}`);
    showToast('Đã xóa');
    reloadCurrentData();  // ← reload đúng trang
  } catch(e) {
    showToast(e.message, 'error');
  }
}
