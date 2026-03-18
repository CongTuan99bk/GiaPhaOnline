// ============ ADMIN PAGE ============
async function renderAdmin() {
  _currentPage = 'admin';
  if (!API.isAdmin()) {
    document.getElementById('mainContent').innerHTML = `<div class="container"><p style="color:#e74c3c;text-align:center;padding:3rem"><i class="fas fa-lock"></i> Bạn không có quyền truy cập trang này</p></div>`;
    return;
  }
  const main = document.getElementById('mainContent');
  main.innerHTML = `<div class="container">
    <div class="page-header">
      <h1 class="page-title">Quản Trị Hệ Thống</h1>
      <div class="page-title-line"></div>
    </div>
    <div class="admin-layout">
      <div class="admin-sidebar">
        <div class="admin-menu-item active" onclick="adminSection('members',this)"><i class="fas fa-users"></i> Thành viên</div>
        <div class="admin-menu-item" onclick="adminSection('news',this)"><i class="fas fa-newspaper"></i> Tin tức</div>
        <div class="admin-menu-item" onclick="adminSection('events',this)"><i class="fas fa-calendar"></i> Sự kiện</div>
        <div class="admin-menu-item" onclick="adminSection('donations',this)"><i class="fas fa-hand-holding-heart"></i> Đóng góp</div>
        <div class="admin-menu-item" onclick="adminSection('users',this)"><i class="fas fa-user-cog"></i> Tài khoản</div>
        <div class="admin-menu-item" onclick="adminSection('stats',this)"><i class="fas fa-chart-bar"></i> Thống kê</div>
        <div class="admin-menu-item" onclick="adminSection('settings',this)"><i class="fas fa-cog"></i> Cài đặt</div>
      </div>
      <div class="admin-content" id="adminContent">
        <div class="spinner"></div>
      </div>
    </div>
  </div>`;
  adminSection('members', document.querySelector('.admin-menu-item'));
}

function adminSection(section, el) {
  _currentAdminSection = section;
  document.querySelectorAll('.admin-menu-item').forEach(i => i.classList.remove('active'));
  if (el) el.classList.add('active');
  const content = document.getElementById('adminContent');
  if (!content) return;
  switch(section) {
    case 'members':   loadAdminMembers(content); break;
    case 'news':      loadAdminNews(content); break;
    case 'events':    loadAdminEvents(content); break;
    case 'donations': loadAdminDonations(content); break;
    case 'users':     loadAdminUsers(content); break;
    case 'stats':     loadAdminStats(content); break;
    case 'settings':  loadAdminSettings(content); break;
  }
}

// ============ ADMIN MEMBERS ============
async function loadAdminMembers(content) {
  content.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
      <h3 style="color:var(--gold2);font-family:'Playfair Display',serif">Quản Lý Thành Viên</h3>
      <div style="display:flex;gap:.6rem">
        <a href="/api/family/export/json" class="btn-secondary btn-sm" style="text-decoration:none"><i class="fas fa-download"></i> Xuất JSON</a>
        <button class="btn-primary btn-sm" onclick="showMemberForm()"><i class="fas fa-plus"></i> Thêm</button>
      </div>
    </div>
    <div class="search-bar mb-2">
      <i class="fas fa-search" style="color:var(--text3)"></i>
      <input type="text" id="adminMemberSearch" placeholder="Tìm kiếm..." onkeydown="if(event.key==='Enter')loadAdminMembersTable()">
      <button onclick="loadAdminMembersTable()">Tìm</button>
    </div>
    <div id="adminMembersTable"><div class="spinner"></div></div>
  `;
  loadAdminMembersTable();
}

async function loadAdminMembersTable() {
  const container = document.getElementById('adminMembersTable');
  if (!container) return;
  container.innerHTML = '<div class="spinner"></div>';
  const search = document.getElementById('adminMemberSearch')?.value || '';
  try {
    const members = await API.get('/members/?limit=500' + (search ? '&search=' + encodeURIComponent(search) : ''));
    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr>
            <th>ID</th><th>Họ tên</th><th>Giới tính</th><th>Đời</th><th>Trạng thái</th><th>Ngày sinh</th><th>Nghề nghiệp</th><th>Thao tác</th>
          </tr></thead>
          <tbody>
            ${members.map(m => `<tr>
              <td style="color:var(--text3)">#${m.id}</td>
              <td>
                <div style="display:flex;align-items:center;gap:.6rem">
                  ${m.avatar ? `<img src="${m.avatar}" style="width:28px;height:28px;border-radius:50%;object-fit:cover">` : `<div style="width:28px;height:28px;border-radius:50%;background:var(--bg3);display:flex;align-items:center;justify-content:center;font-size:.9rem">${m.gender==='female'?'👩':'👨'}</div>`}
                  <span style="color:var(--text)">${m.full_name}</span>
                </div>
              </td>
              <td>${genderText(m.gender)}</td>
              <td>Đời ${m.generation}</td>
              <td>${statusBadge(m.status)}</td>
              <td>${m.birth_date || '—'}</td>
              <td>${m.occupation || '—'}</td>
              <td>
                <div style="display:flex;gap:.3rem">
                  <button class="btn-secondary btn-sm" onclick="showMemberDetail(${m.id})" title="Xem"><i class="fas fa-eye"></i></button>
                  <button class="btn-secondary btn-sm" onclick="showMemberForm(${m.id})" title="Sửa"><i class="fas fa-edit"></i></button>
                  <button class="btn-danger btn-sm" onclick="deleteMember(${m.id})" title="Xóa"><i class="fas fa-trash"></i></button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <p style="color:var(--text3);font-size:.8rem;margin-top:.5rem">Tổng: ${members.length} thành viên</p>
    `;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

// ============ ADMIN NEWS ============
async function loadAdminNews(content) {
  content.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
      <h3 style="color:var(--gold2);font-family:'Playfair Display',serif">Quản Lý Tin Tức</h3>
      <button class="btn-primary btn-sm" onclick="showNewsForm()"><i class="fas fa-plus"></i> Thêm</button>
    </div>
    <div id="adminNewsTable"><div class="spinner"></div></div>
  `;
  loadAdminNewsTable();
}

async function loadAdminNewsTable() {
  const container = document.getElementById('adminNewsTable');
  if (!container) return;
  container.innerHTML = '<div class="spinner"></div>';
  try {
    const news = await API.get('/news/?all=true&limit=100');
    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Tiêu đề</th><th>Danh mục</th><th>Trạng thái</th><th>Lượt xem</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${news.map(n => `<tr>
              <td style="max-width:250px"><span style="color:var(--text)">${n.title}</span></td>
              <td>${n.category}</td>
              <td>${n.is_published ? '<span class="badge badge-green">Đã xuất bản</span>' : '<span class="badge badge-gray">Nháp</span>'}</td>
              <td>${n.view_count}</td>
              <td>${n.created_at?.slice(0,10)}</td>
              <td>
                <div style="display:flex;gap:.3rem">
                  <button class="btn-secondary btn-sm" onclick="showNewsDetail(${n.id})"><i class="fas fa-eye"></i></button>
                  <button class="btn-secondary btn-sm" onclick="showNewsForm(${n.id})"><i class="fas fa-edit"></i></button>
                  <button class="btn-danger btn-sm" onclick="deleteNews(${n.id})"><i class="fas fa-trash"></i></button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

// ============ ADMIN EVENTS ============
async function loadAdminEvents(content) {
  content.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
      <h3 style="color:var(--gold2);font-family:'Playfair Display',serif">Quản Lý Sự Kiện</h3>
      <button class="btn-primary btn-sm" onclick="showEventForm()"><i class="fas fa-plus"></i> Thêm</button>
    </div>
    <div id="adminEventsTable"><div class="spinner"></div></div>
  `;
  loadAdminEventsTable();
}

async function loadAdminEventsTable() {
  const container = document.getElementById('adminEventsTable');
  if (!container) return;
  container.innerHTML = '<div class="spinner"></div>';
  try {
    const events = await API.get('/events/?limit=200');
    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Sự kiện</th><th>Loại</th><th>Ngày</th><th>Địa điểm</th><th>Hằng năm</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${events.map(e => `<tr>
              <td>${eventTypeIcon(e.event_type)} ${e.title}</td>
              <td>${eventTypeLabel(e.event_type)}</td>
              <td>${e.event_date}</td>
              <td>${e.location || '—'}</td>
              <td>${e.is_recurring ? '✓' : '—'}</td>
              <td>
                <div style="display:flex;gap:.3rem">
                  <button class="btn-secondary btn-sm" onclick="showEventForm(${e.id})"><i class="fas fa-edit"></i></button>
                  <button class="btn-danger btn-sm" onclick="deleteEvent(${e.id})"><i class="fas fa-trash"></i></button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

// ============ ADMIN DONATIONS ============
async function loadAdminDonations(content) {
  content.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
      <h3 style="color:var(--gold2);font-family:'Playfair Display',serif">Quản Lý Đóng Góp</h3>
      <button class="btn-primary btn-sm" onclick="showDonationForm()"><i class="fas fa-plus"></i> Ghi nhận</button>
    </div>
    <div id="adminDonationsTable"><div class="spinner"></div></div>
  `;
  loadAdminDonationsTable();
}

async function loadAdminDonationsTable() {
  const container = document.getElementById('adminDonationsTable');
  if (!container) return;
  container.innerHTML = '<div class="spinner"></div>';
  try {
    const list = await API.get('/donations/?limit=200');
    const total = list.reduce((s, d) => s + d.amount, 0);
    container.innerHTML = `
      <p style="color:var(--gold2);font-family:'Playfair Display',serif;font-size:1.2rem;margin-bottom:1rem">Tổng: ${formatMoney(total)}</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Người đóng góp</th><th>Số tiền</th><th>Ngày</th><th>Mục đích</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${list.map(d => `<tr>
              <td>${d.donor_name}</td>
              <td style="color:var(--gold2)">${formatMoney(d.amount)}</td>
              <td>${d.donation_date}</td>
              <td>${d.purpose || '—'}</td>
              <td>${d.is_verified ? '<span class="badge badge-green">Đã xác nhận</span>' : '<span class="badge badge-gray">Chờ</span>'}</td>
              <td>
                <div style="display:flex;gap:.3rem">
                  ${!d.is_verified ? `<button class="btn-secondary btn-sm" onclick="verifyDonation(${d.id})" title="Xác nhận"><i class="fas fa-check"></i></button>` : ''}
                  <button class="btn-danger btn-sm" onclick="deleteDonation(${d.id})"><i class="fas fa-trash"></i></button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

// ============ ADMIN USERS ============
async function loadAdminUsers(content) {
  content.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
      <h3 style="color:var(--gold2);font-family:'Playfair Display',serif">Quản Lý Tài Khoản</h3>
      <button class="btn-primary btn-sm" onclick="showCreateUserForm()"><i class="fas fa-plus"></i> Tạo tài khoản</button>
    </div>
    <div id="usersTable"><div class="spinner"></div></div>
  `;
  loadUsersTable();
}

async function loadUsersTable() {
  const container = document.getElementById('usersTable');
  if (!container) return;
  container.innerHTML = '<div class="spinner"></div>';
  try {
    const users = await API.get('/auth/users');
    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${users.map(u => `<tr>
              <td style="font-weight:500;color:var(--text)">${u.username}</td>
              <td>${u.full_name || '—'}</td>
              <td>${u.email || '—'}</td>
              <td>${u.role === 'admin' ? '<span class="badge badge-gold"><i class="fas fa-crown"></i> Admin</span>' : '<span class="badge badge-gray">Người dùng</span>'}</td>
              <td>${u.is_active ? '<span class="badge badge-green">Hoạt động</span>' : '<span class="badge badge-red">Vô hiệu</span>'}</td>
              <td>${u.created_at?.slice(0,10)}</td>
              <td>
                <div style="display:flex;gap:.3rem">
                  ${u.username !== 'admin' ? `
                    <button class="btn-secondary btn-sm" onclick="toggleUserRole(${u.id},'${u.role}')" title="${u.role==='admin'?'Hạ xuống user':'Nâng lên admin'}">
                      <i class="fas fa-${u.role==='admin'?'user':'crown'}"></i>
                    </button>
                    <button class="btn-secondary btn-sm" onclick="toggleUserStatus(${u.id},${u.is_active})" title="${u.is_active?'Vô hiệu hóa':'Kích hoạt'}">
                      <i class="fas fa-${u.is_active?'ban':'check'}"></i>
                    </button>
                    <button class="btn-danger btn-sm" onclick="deleteUser(${u.id})"><i class="fas fa-trash"></i></button>
                  ` : '<span style="color:var(--text3);font-size:.8rem">Admin chính</span>'}
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch(e) {
    container.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

async function toggleUserRole(id, currentRole) {
  const newRole = currentRole === 'admin' ? 'user' : 'admin';
  if (!confirm(`Thay đổi vai trò thành ${newRole}?`)) return;
  try {
    await API.put(`/auth/users/${id}`, { role: newRole });
    showToast('Đã thay đổi vai trò');
    loadUsersTable();
  } catch(e) { showToast(e.message, 'error'); }
}

async function toggleUserStatus(id, isActive) {
  try {
    await API.put(`/auth/users/${id}`, { is_active: !isActive });
    showToast(isActive ? 'Đã vô hiệu hóa' : 'Đã kích hoạt');
    loadUsersTable();
  } catch(e) { showToast(e.message, 'error'); }
}

async function deleteUser(id) {
  if (!confirm('Xóa tài khoản này?')) return;
  try {
    await API.delete(`/auth/users/${id}`);
    showToast('Đã xóa tài khoản');
    loadUsersTable();
  } catch(e) { showToast(e.message, 'error'); }
}

function showCreateUserForm() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box" style="max-width:420px">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()"><i class="fas fa-times"></i></button>
      <h3 class="modal-title">Tạo Tài Khoản</h3>
      <div class="field-group"><label>Tên đăng nhập *</label><input id="cuUser"></div>
      <div class="field-group"><label>Họ và tên</label><input id="cuName"></div>
      <div class="field-group"><label>Email</label><input id="cuEmail" type="email"></div>
      <div class="field-group"><label>Mật khẩu *</label><input id="cuPass" type="password"></div>
      <div class="field-group"><label>Vai trò</label>
        <select id="cuRole">
          <option value="user">Người dùng thường</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div id="cuErr" class="error-msg hidden"></div>
      <div style="display:flex;gap:.8rem;justify-content:flex-end;margin-top:1rem">
        <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Hủy</button>
        <button class="btn-primary" onclick="createUser()"><i class="fas fa-save"></i> Tạo</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if(e.target === modal) modal.remove(); });
}

async function createUser() {
  const data = {
    username: document.getElementById('cuUser').value.trim(),
    full_name: document.getElementById('cuName').value.trim() || null,
    email: document.getElementById('cuEmail').value.trim() || null,
    password: document.getElementById('cuPass').value,
  };
  if (!data.username || !data.password) {
    document.getElementById('cuErr').textContent = 'Vui lòng nhập tên đăng nhập và mật khẩu';
    document.getElementById('cuErr').classList.remove('hidden');
    return;
  }
  try {
    await API.post('/auth/register', data);
    const role = document.getElementById('cuRole').value;
    if (role === 'admin') {
      const users = await API.get('/auth/users');
      const newUser = users.find(u => u.username === data.username);
      if (newUser) await API.put(`/auth/users/${newUser.id}`, { role: 'admin' });
    }
    showToast('Đã tạo tài khoản');
    document.querySelector('.modal-overlay')?.remove();
    loadUsersTable();
  } catch(e) {
    document.getElementById('cuErr').textContent = e.message;
    document.getElementById('cuErr').classList.remove('hidden');
  }
}

// ============ ADMIN STATS ============
async function loadAdminStats(content) {
  content.innerHTML = '<div class="spinner"></div>';
  try {
    const stats = await API.get('/members/stats');
    content.innerHTML = `
      <h3 style="color:var(--gold2);font-family:'Playfair Display',serif;margin-bottom:1.5rem">Thống Kê Gia Tộc</h3>
      <div class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:2rem">
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-users"></i></div><div><div class="stat-num">${stats.total_members}</div><div class="stat-label">Tổng thành viên</div></div></div>
        <div class="stat-card"><div class="stat-icon" style="color:#27ae60"><i class="fas fa-heart"></i></div><div><div class="stat-num">${stats.alive}</div><div class="stat-label">Còn sống</div></div></div>
        <div class="stat-card"><div class="stat-icon" style="color:#888"><i class="fas fa-cross"></i></div><div><div class="stat-num">${stats.deceased}</div><div class="stat-label">Đã mất</div></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-mars"></i></div><div><div class="stat-num">${stats.male}</div><div class="stat-label">Nam</div></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-venus"></i></div><div><div class="stat-num">${stats.female}</div><div class="stat-label">Nữ</div></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-layer-group"></i></div><div><div class="stat-num">${stats.generations.length}</div><div class="stat-label">Số đời</div></div></div>
      </div>
      <h4 style="color:var(--gold2);margin-bottom:1rem">Phân bố theo đời</h4>
      <div style="display:flex;flex-direction:column;gap:.8rem">
        ${stats.generations.sort((a,b)=>a.generation-b.generation).map(g => {
          const pct = stats.total_members ? (g.count / stats.total_members * 100).toFixed(1) : 0;
          return `<div>
            <div style="display:flex;justify-content:space-between;margin-bottom:.3rem">
              <span style="color:var(--text2)">Đời thứ ${g.generation}</span>
              <span style="color:var(--gold)">${g.count} người (${pct}%)</span>
            </div>
            <div style="background:var(--border);border-radius:4px;height:12px;overflow:hidden">
              <div style="background:linear-gradient(90deg,var(--gold3),var(--gold));height:100%;width:${pct}%;border-radius:4px"></div>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="mt-3">
        <h4 style="color:var(--gold2);margin-bottom:.8rem">Tổng quỹ đóng góp</h4>
        <div style="font-family:'Playfair Display',serif;font-size:2rem;color:var(--gold2)">${formatMoney(stats.total_donation)}</div>
      </div>
    `;
  } catch(e) {
    content.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

// ============ ADMIN SETTINGS ============
async function loadAdminSettings(content) {
  try {
    const s = await API.get('/settings/');
    content.innerHTML = `
      <h3 style="color:var(--gold2);font-family:'Playfair Display',serif;margin-bottom:1.5rem">Cài Đặt Website</h3>
      <div class="form-row">
        <div class="field-group"><label>Tên website</label><input id="sSiteName" value="${s.site_name||''}"></div>
        <div class="field-group"><label>Tên dòng họ</label><input id="sFamilyName" value="${s.family_name||''}"></div>
      </div>
      <div class="field-group"><label>Giới thiệu</label><textarea id="sDesc" rows="3">${s.description||''}</textarea></div>
      <div class="form-row">
        <div class="field-group"><label>Email liên hệ</label><input id="sEmail" value="${s.contact_email||''}"></div>
        <div class="field-group"><label>Điện thoại</label><input id="sPhone" value="${s.contact_phone||''}"></div>
      </div>
      <div class="field-group"><label>Địa chỉ</label><input id="sAddress" value="${s.address||''}"></div>
      <div class="field-group"><label>Năm thành lập dòng họ</label><input id="sYear" value="${s.founded_year||''}"></div>
      <h4 style="color:var(--gold2);margin:1.5rem 0 1rem;border-top:1px solid var(--border);padding-top:1rem">Thông tin tài khoản đóng góp</h4>
      <div class="form-row">
        <div class="field-group"><label>Tên ngân hàng</label><input id="sBank" value="${s.bank_name||''}"></div>
        <div class="field-group"><label>Số tài khoản</label><input id="sBankAcc" value="${s.bank_account||''}"></div>
      </div>
      <div class="field-group"><label>Chủ tài khoản</label><input id="sBankHolder" value="${s.bank_holder||''}"></div>
      <div id="qrSection">
        <h4 style="color:var(--gold2);margin:1.2rem 0 .8rem;border-top:1px solid var(--border);padding-top:1rem">
          <i class="fas fa-qrcode" style="color:var(--gold)"></i> Mã QR Chuyển Khoản
        </h4>
        ${s.bank_qr ? `
          <div style="display:flex;align-items:flex-start;gap:1rem;margin-bottom:.8rem">
            <img src="${s.bank_qr}" style="width:120px;border-radius:var(--radius);border:1px solid var(--border2)">
            <div>
              <p style="color:var(--text3);font-size:.85rem;margin-bottom:.6rem">Ảnh QR hiện tại</p>
              <button class="btn-danger btn-sm" onclick="deleteQR()"><i class="fas fa-trash"></i> Xóa QR</button>
            </div>
          </div>` : '<p style="color:var(--text3);font-size:.85rem;margin-bottom:.6rem">Chưa có ảnh QR.</p>'}
        <label class="btn-secondary btn-sm" style="cursor:pointer;display:inline-flex;align-items:center;gap:.5rem">
          <i class="fas fa-upload"></i> ${s.bank_qr ? 'Thay ảnh QR' : 'Tải lên ảnh QR'}
          <input type="file" accept="image/*" style="display:none" onchange="uploadQR(this)">
        </label>
      </div>
      <div id="bannerSection"></div>
      <div id="settingsErr" class="error-msg hidden"></div>
      <button class="btn-primary mt-2" onclick="saveSettings()"><i class="fas fa-save"></i> Lưu cài đặt</button>
    `;
    loadBannerSection();
  } catch(e) {
    content.innerHTML = `<p style="color:#e74c3c">${e.message}</p>`;
  }
}

async function saveSettings() {
  const data = {
    site_name: document.getElementById('sSiteName').value,
    family_name: document.getElementById('sFamilyName').value,
    description: document.getElementById('sDesc').value,
    contact_email: document.getElementById('sEmail').value,
    contact_phone: document.getElementById('sPhone').value,
    address: document.getElementById('sAddress').value,
    founded_year: document.getElementById('sYear').value,
    bank_name: document.getElementById('sBank').value,
    bank_account: document.getElementById('sBankAcc').value,
    bank_holder: document.getElementById('sBankHolder').value,
  };
  try {
    await API.put('/settings/', data);
    showToast('Đã lưu cài đặt');
    // Reload header/footer với tên mới
    await loadSiteSettings();
  } catch(e) {
    showToast(e.message, 'error');
  }
}

// ============ BANNER MANAGEMENT (called from loadAdminSettings) ============
async function loadBannerSection() {
  const wrap = document.getElementById('bannerSection');
  if (!wrap) return;
  try {
    const s = await API.get('/settings/');
    let banners = [];
    try { banners = JSON.parse(s.banners || '[]'); } catch(e) {}

    wrap.innerHTML = `
      <h4 style="color:var(--gold2);margin:2rem 0 .8rem;border-top:1px solid var(--border);padding-top:1.5rem">
        <i class="fas fa-images" style="color:var(--gold)"></i> Ảnh Banner Trang Chủ
      </h4>
      <p style="color:var(--text3);font-size:.85rem;margin-bottom:1rem">
        Tải lên ảnh banner hiển thị trên trang chủ. Tối đa 3 ảnh hiện cùng lúc, nhiều hơn sẽ trượt tự động.
      </p>
      <label class="btn-secondary btn-sm" style="cursor:pointer;display:inline-flex;align-items:center;gap:.5rem;margin-bottom:1rem">
        <i class="fas fa-upload"></i> Tải lên ảnh mới
        <input type="file" accept="image/*" multiple style="display:none" onchange="uploadBanners(this)">
      </label>
      <div id="bannerUploading" class="hidden" style="color:var(--text3);font-size:.85rem;margin-bottom:.5rem">
        <i class="fas fa-spinner fa-spin"></i> Đang tải lên...
      </div>
      ${banners.length ? `
        <div class="banner-grid" id="bannerGrid">
          ${banners.map((b, i) => `
            <div class="banner-thumb">
              <img src="${b}" alt="Banner ${i+1}">
              <button class="banner-thumb-del" onclick="deleteBanner('${b}')" title="Xóa ảnh này">
                <i class="fas fa-times"></i>
              </button>
            </div>
          `).join('')}
        </div>
        <p style="color:var(--text3);font-size:.8rem;margin-top:.5rem">${banners.length} ảnh · ${banners.length <= 3 ? 'Hiển thị cùng lúc' : 'Trượt tự động'}</p>
      ` : `<p style="color:var(--text3);font-size:.85rem">Chưa có ảnh banner nào.</p>`}
    `;
  } catch(e) {
    wrap.innerHTML = `<p style="color:#e74c3c">Lỗi tải banner: ${e.message}</p>`;
  }
}

async function uploadBanners(input) {
  const files = Array.from(input.files);
  if (!files.length) return;
  const uploading = document.getElementById('bannerUploading');
  if (uploading) uploading.classList.remove('hidden');
  try {
    for (const file of files) {
      const fd = new FormData();
      fd.append('file', file);
      await API.upload('/settings/upload-banner', fd);
    }
    showToast(`Đã tải lên ${files.length} ảnh banner`);
    await loadBannerSection();
    await loadSiteSettings(); // refresh slider on page
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  } finally {
    if (uploading) uploading.classList.add('hidden');
    input.value = '';
  }
}

async function deleteBanner(url) {
  if (!confirm('Xóa ảnh banner này?')) return;
  try {
    await fetch('/api/settings/banner', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + API.token },
      body: JSON.stringify({ url })
    });
    showToast('Đã xóa banner');
    await loadBannerSection();
    await loadSiteSettings();
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  }
}

// ============ QR MANAGEMENT ============
async function uploadQR(input) {
  const file = input.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  try {
    await API.upload('/settings/upload-qr', fd);
    showToast('Đã cập nhật mã QR');
    adminSection('settings', document.querySelector('.admin-menu-item[onclick*="settings"]'));
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  } finally {
    input.value = '';
  }
}

async function deleteQR() {
  if (!confirm('Xóa ảnh QR này?')) return;
  try {
    await fetch('/api/settings/qr', {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + API.token }
    });
    showToast('Đã xóa ảnh QR');
    adminSection('settings', document.querySelector('.admin-menu-item[onclick*="settings"]'));
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  }
}
