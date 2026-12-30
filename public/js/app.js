/* ============================================================================
   ระบบแลกชั่วโมงสอน / จัดสอนแทน / สอนชดเชย — SPA Controller
   มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ (โทนสีกรมท่า - สีทอง)
   ============================================================================ */
(function () {
  const LEVELS = ['ปวช.', 'ปวส.', 'ปริญญาตรี ภาคปกติ', 'ปริญญาตรี ภาคสมทบ'];
  const DAY_NAMES = ['', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'];
  const TYPE_LABELS = {
    substitute: 'จัดสอนแทน (ลาหยุดราชการ)',
    official_trip: 'แลกชั่วโมง/ชดเชย (ไปราชการ)',
    cancel_reason: 'งดสอนเหตุจำเป็น (ภาคสมทบ)'
  };
  const STATUS_LABELS = {
    draft: 'ฉบับร่าง',
    submitted: 'รอพิจารณา',
    approved: 'อนุมัติแล้ว',
    rejected: 'ไม่อนุมัติ'
  };

  const ICONS = {
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    room: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9h.01M9 13h.01M9 17h.01"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    report: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
  };

  const state = {
    user: null,
    settings: {},
    semesters: [],
    courses: [],
    rooms: [],
    sections: [],
    users: [],
    schedules: [],
    requests: [],
    activeView: '',
    reportFilter: { semester_id: '', request_type: '', status: '' },
    scheduleSemesterId: '',
    adminScheduleInstructorId: '',
    instRequestFilter: { semester_id: '', status: '' },
    currentPdfRequest: null,
    editingForm: null
  };

  // ---------- Helpers ----------
  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function activeSemester() {
    return state.semesters.find((s) => s.is_active) || state.semesters[0] || null;
  }

  function semesterName(id) {
    const found = state.semesters.find((s) => s.id === id);
    return found ? `${found.term_code} (${found.term_name})` : 'ทุกภาคการศึกษา';
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  function openModal({ title, bodyHtml, footerHtml = '', size = '' }) {
    const box = document.getElementById('genericModalBox');
    box.className = `modal-box ${size}`;
    document.getElementById('genericModalTitle').textContent = title;
    document.getElementById('genericModalBody').innerHTML = bodyHtml;
    document.getElementById('genericModalFooter').innerHTML = footerHtml;
    document.getElementById('genericModal').classList.remove('hidden');
  }

  function closeModal(id = 'genericModal') {
    document.getElementById(id).classList.add('hidden');
  }

  function statusBadge(status) {
    return `<span class="badge badge-${esc(status)}">${esc(STATUS_LABELS[status] || status)}</span>`;
  }

  function setHeader(title, subtitle, actionsHtml = '') {
    document.getElementById('pageTitle').textContent = title;
    document.getElementById('pageSubtitle').textContent = subtitle || `${state.settings.faculty_name || 'คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ'} ${state.settings.university_name || 'มทร.สุวรรณภูมิ'}`;
    document.getElementById('topbarActions').innerHTML = actionsHtml;
  }

  function formatFullName(u) {
    if (!u) return '-';
    return `${u.title_prefix || ''}${u.full_name || ''}`.trim();
  }

  function timeToHour(str) {
    if (!str) return 8;
    const [h, m] = String(str).split(':').map(Number);
    return (Number.isFinite(h) ? h : 8) + ((Number.isFinite(m) ? m : 0) / 60);
  }

  // ---------- Boot & Auth ----------
  async function loadMasterData() {
    const [settings, semesters, courses, rooms, sections, users] = await Promise.all([
      API.get('/api/settings'),
      API.get('/api/semesters'),
      API.get('/api/courses'),
      API.get('/api/rooms'),
      API.get('/api/sections'),
      API.get('/api/users')
    ]);
    state.settings = settings || {};
    state.semesters = semesters || [];
    state.courses = courses || [];
    state.rooms = rooms || [];
    state.sections = sections || [];
    state.users = users || [];

    const activeSem = activeSemester();
    if (!state.reportFilter.semester_id && activeSem) state.reportFilter.semester_id = activeSem.id;
    if (!state.scheduleSemesterId && activeSem) state.scheduleSemesterId = activeSem.id;
    if (!state.instRequestFilter.semester_id && activeSem) state.instRequestFilter.semester_id = '';
    if (!state.adminScheduleInstructorId) {
      const firstInst = state.users.find((u) => u.role === 'instructor');
      if (firstInst) state.adminScheduleInstructorId = firstInst.id;
    }

    const [schedules, requests] = await Promise.all([
      API.get('/api/schedules'),
      API.get('/api/requests')
    ]);
    state.schedules = schedules || [];
    state.requests = requests || [];
  }

  function updateConnectionUI(health) {
    const pill = document.getElementById('connectionPill');
    const txt = document.getElementById('connectionPillText');
    const banner = document.getElementById('demoBanner');
    if (health.mode === 'supabase') {
      pill.className = 'connection-pill supabase';
      txt.textContent = 'เชื่อมต่อฐานข้อมูล Supabase แล้ว';
      banner.classList.add('hidden');
    } else {
      pill.className = 'connection-pill demo';
      txt.textContent = 'โหมดตัวอย่างข้อมูล (พร้อมทดสอบทันที)';
      banner.classList.remove('hidden');
    }
  }

  function setAuthTab(tab, focusInput = false) {
    const isRegister = tab === 'register';
    const card = document.getElementById('authCard');
    const tabLogin = document.getElementById('tabLoginBtn');
    const tabReg = document.getElementById('tabRegisterBtn');
    const loginForm = document.getElementById('loginForm');
    const regForm = document.getElementById('registerForm');
    const demoBox = document.getElementById('demoAccountsBox');
    const heading = document.getElementById('authHeading');
    const subtitle = document.getElementById('authSubtitle');
    const loginErr = document.getElementById('loginError');
    const regErr = document.getElementById('registerError');

    if (card) card.classList.toggle('is-register', isRegister);
    if (tabLogin) {
      tabLogin.classList.toggle('active', !isRegister);
      tabLogin.setAttribute('aria-selected', String(!isRegister));
    }
    if (tabReg) {
      tabReg.classList.toggle('active', isRegister);
      tabReg.setAttribute('aria-selected', String(isRegister));
    }
    if (loginForm) loginForm.classList.toggle('hidden', isRegister);
    if (regForm) regForm.classList.toggle('hidden', !isRegister);
    if (demoBox) demoBox.classList.toggle('hidden', isRegister);
    if (heading) heading.textContent = isRegister ? 'สมัครสมาชิกอาจารย์ผู้สอน' : 'เข้าสู่ระบบ';
    if (subtitle) {
      subtitle.textContent = isRegister
        ? 'กรอกข้อมูลเพื่อสร้างบัญชีใหม่และเข้าใช้งานระบบได้ทันที'
        : 'กรอกชื่อผู้ใช้และรหัสผ่านเพื่อเข้าใช้งานระบบ';
    }
    if (loginErr) loginErr.classList.add('hidden');
    if (regErr) regErr.classList.add('hidden');

    if (focusInput) {
      const targetId = isRegister ? 'regFullName' : 'loginUsername';
      const targetEl = document.getElementById(targetId);
      if (targetEl) targetEl.focus();
    }
  }

  function showLogin(tab = 'login') {
    document.getElementById('loginView').classList.remove('hidden');
    document.getElementById('appShell').classList.add('hidden');
    setAuthTab(tab, false);
  }

  async function enterApp(user) {
    state.user = user;
    document.getElementById('loginView').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    document.getElementById('userFullName').textContent = formatFullName(user);
    document.getElementById('userRoleLabel').textContent = user.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'อาจารย์ผู้สอน';
    document.getElementById('userAvatar').textContent = (user.full_name || 'U').slice(0, 1);

    await loadMasterData();
    buildSidebar();
    if (user.role === 'admin') {
      navigate('admin-dashboard');
    } else {
      navigate('inst-dashboard');
    }
  }

  function buildSidebar() {
    const nav = document.getElementById('sidebarNav');
    const adminItems = [
      { section: 'ภาพรวมระบบ' },
      { id: 'admin-dashboard', label: 'แดชบอร์ดผู้ดูแลระบบ', icon: ICONS.dashboard },
      { section: 'จัดการข้อมูลหลัก' },
      { id: 'admin-courses', label: 'จัดการรายวิชา', icon: ICONS.book },
      { id: 'admin-rooms', label: 'จัดการห้องเรียน', icon: ICONS.room },
      { id: 'admin-sections', label: 'จัดการห้องนักศึกษา (Sec.)', icon: ICONS.users },
      { id: 'admin-schedules', label: 'จัดตารางสอนอาจารย์', icon: ICONS.calendar },
      { section: 'รายงานและเอกสาร' },
      { id: 'admin-reports', label: 'รายงานสอนชดเชยตามภาค', icon: ICONS.report },
      { id: 'admin-settings', label: 'ตั้งค่า & บัญชีผู้ใช้', icon: ICONS.settings }
    ];
    const instItems = [
      { section: 'สำหรับอาจารย์ผู้สอน' },
      { id: 'inst-dashboard', label: 'แดชบอร์ดของฉัน', icon: ICONS.dashboard },
      { id: 'inst-requests', label: 'แบบฟอร์มขอสอนชดเชย', icon: ICONS.file },
      { id: 'inst-form', label: 'ยื่นแบบฟอร์มใหม่', icon: ICONS.plus },
      { id: 'inst-schedule', label: 'ตารางสอนประจำสัปดาห์', icon: ICONS.calendar }
    ];
    const items = state.user.role === 'admin' ? adminItems : instItems;
    nav.innerHTML = items.map((it) => {
      if (it.section) return `<div class="nav-section-label">${it.section}</div>`;
      return `<button type="button" class="nav-item" data-view="${it.id}">${it.icon}<span>${it.label}</span></button>`;
    }).join('');
    nav.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        document.getElementById('sidebar').classList.remove('open');
        document.getElementById('sidebarOverlay').classList.remove('open');
        if (view === 'inst-form') {
          openFormEditor(null);
        } else {
          navigate(view);
        }
      });
    });
  }

  function highlightNav(view) {
    document.querySelectorAll('.nav-item').forEach((el) => {
      el.classList.toggle('active', el.dataset.view === view);
    });
  }

  async function navigate(view) {
    state.activeView = view;
    highlightNav(view);
    const el = document.getElementById('contentContainer');
    el.innerHTML = '<div class="empty-state">กำลังโหลดข้อมูล...</div>';
    try {
      if (view === 'admin-dashboard') await renderAdminDashboard(el);
      else if (view === 'admin-courses') await renderAdminCourses(el);
      else if (view === 'admin-rooms') await renderAdminRooms(el);
      else if (view === 'admin-sections') await renderAdminSections(el);
      else if (view === 'admin-schedules') await renderAdminSchedules(el);
      else if (view === 'admin-reports') await renderAdminReports(el);
      else if (view === 'admin-settings') await renderAdminSettings(el);
      else if (view === 'inst-dashboard') await renderInstDashboard(el);
      else if (view === 'inst-requests') await renderInstRequests(el);
      else if (view === 'inst-form') await renderFormEditor(el);
      else if (view === 'inst-schedule') await renderInstSchedule(el);
    } catch (err) {
      el.innerHTML = `<div class="callout danger">เกิดข้อผิดพลาด: ${esc(err.message)}</div>`;
      showToast(err.message, 'error');
    }
  }

  // ============================================================================
  // PDF PREVIEW MODAL
  // ============================================================================
  async function openRequestPdf(requestId) {
    try {
      const req = await API.get(`/api/requests/${requestId}`);
      state.currentPdfRequest = req;
      document.getElementById('pdfModalTitle').textContent = `เอกสาร ${req.doc_no || ''} — ${req.requester_prefix || ''}${req.requester_name || ''}`;
      const html = PdfExport.buildOfficialFormHtml(req, state.settings);
      document.getElementById('pdfPreviewStage').innerHTML = html;
      document.getElementById('pdfModal').classList.remove('hidden');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ============================================================================
  // ADMIN: 1. DASHBOARD
  // ============================================================================
  async function renderAdminDashboard(el) {
    state.requests = await API.get('/api/requests');
    const activeSem = activeSemester();
    setHeader(
      'แดชบอร์ดผู้ดูแลระบบ',
      `ภาคการศึกษาปัจจุบัน: ${activeSem ? activeSem.term_code : '-'} · ${state.settings.faculty_name || ''}`,
      `<button class="btn btn-gold" id="goReportsQuick">ออกรายงานตามภาคการศึกษา</button>`
    );
    document.getElementById('goReportsQuick').onclick = () => navigate('admin-reports');

    const pendingCount = state.requests.filter((r) => r.status === 'submitted').length;
    const byType = { substitute: 0, official_trip: 0, cancel_reason: 0 };
    const instHours = {};
    state.requests.forEach((r) => {
      byType[r.request_type] = (byType[r.request_type] || 0) + 1;
      const nm = `${r.requester_prefix || ''}${r.requester_name || ''}`.trim();
      const hrs = (r.items || []).reduce((a, it) => a + (Number(it.original_hours) || 0), 0);
      instHours[nm] = (instHours[nm] || 0) + hrs;
    });

    const recent = state.requests.slice(0, 6);
    el.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div>
            <div class="kpi-label">รายวิชาทั้งหมด</div>
            <div class="kpi-value">${state.courses.length}</div>
            <div class="kpi-note">พร้อมใช้งานในตารางสอน</div>
          </div>
          <div class="kpi-icon">${ICONS.book}</div>
        </div>
        <div class="kpi-card gold">
          <div>
            <div class="kpi-label">ห้องเรียนทั้งหมด</div>
            <div class="kpi-value">${state.rooms.length}</div>
            <div class="kpi-note">บรรยายและปฏิบัติการ</div>
          </div>
          <div class="kpi-icon">${ICONS.room}</div>
        </div>
        <div class="kpi-card success">
          <div>
            <div class="kpi-label">ห้องนักศึกษา (Sec.)</div>
            <div class="kpi-value">${state.sections.length}</div>
            <div class="kpi-note">ปวช. / ปวส. / ป.ตรี</div>
          </div>
          <div class="kpi-icon">${ICONS.users}</div>
        </div>
        <div class="kpi-card warning">
          <div>
            <div class="kpi-label">คำขอรอพิจารณา</div>
            <div class="kpi-value">${pendingCount}</div>
            <div class="kpi-note">จากทั้งหมด ${state.requests.length} คำขอ</div>
          </div>
          <div class="kpi-icon">${ICONS.file}</div>
        </div>
      </div>

      <div class="two-col-grid">
        <div class="card card-navy-top">
          <div class="card-header">
            <div class="card-title">ชั่วโมงสอนชดเชยรวมตามอาจารย์</div>
          </div>
          <div class="card-body" id="adminDashBars"></div>
        </div>
        <div class="card card-gold-top">
          <div class="card-header">
            <div class="card-title">สัดส่วนประเภทคำขอ</div>
          </div>
          <div class="card-body" id="adminDashDonut"></div>
        </div>
      </div>

      <div class="card card-gold-top">
        <div class="card-header">
          <div class="card-title">คำขอแลกชั่วโมง/จัดสอนแทน/สอนชดเชยล่าสุด</div>
          <button class="btn btn-sm btn-outline" id="btnViewAllReq">ดูทั้งหมดในหน้ารายงาน</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>เลขที่เอกสาร</th>
                <th>ภาคเรียน</th>
                <th>อาจารย์ผู้ขอ</th>
                <th>ประเภทคำขอ</th>
                <th>ระดับ</th>
                <th>สถานะ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              ${recent.length ? recent.map((r) => `
                <tr>
                  <td><strong>${esc(r.doc_no)}</strong></td>
                  <td>${esc(r.semester ? r.semester.term_code : '-')}</td>
                  <td>${esc(`${r.requester_prefix || ''}${r.requester_name || ''}`)}</td>
                  <td>${esc(TYPE_LABELS[r.request_type] || r.request_type)}</td>
                  <td><span class="badge badge-navy">${esc(r.education_level)}</span></td>
                  <td>${statusBadge(r.status)}</td>
                  <td>
                    <div class="table-actions">
                      <button class="btn btn-sm btn-outline-gold" data-pdf="${r.id}">PDF</button>
                      <button class="btn btn-sm btn-primary" data-review="${r.id}">พิจารณา</button>
                    </div>
                  </td>
                </tr>
              `).join('') : '<tr><td colspan="7" class="empty-state">ยังไม่มีคำขอในระบบ</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    Charts.renderBars(
      document.getElementById('adminDashBars'),
      Object.entries(instHours).map(([label, value], i) => ({
        label,
        value,
        unit: ' ชม.',
        colorClass: i % 2 === 1 ? 'gold' : ''
      })).sort((a, b) => b.value - a.value)
    );
    Charts.renderDonut(document.getElementById('adminDashDonut'), [
      { label: 'ไปราชการ', value: byType.official_trip || 0, color: '#0B1F3A' },
      { label: 'จัดสอนแทน', value: byType.substitute || 0, color: '#C9A227' },
      { label: 'งดสอนเหตุจำเป็น', value: byType.cancel_reason || 0, color: '#29538E' }
    ]);

    document.getElementById('btnViewAllReq').onclick = () => navigate('admin-reports');
    el.querySelectorAll('[data-pdf]').forEach((b) => b.addEventListener('click', () => openRequestPdf(b.dataset.pdf)));
    el.querySelectorAll('[data-review]').forEach((b) => b.addEventListener('click', () => openReviewModal(b.dataset.review)));
  }

  // ============================================================================
  // ADMIN: 2. COURSES CRUD
  // ============================================================================
  async function renderAdminCourses(el) {
    state.courses = await API.get('/api/courses');
    setHeader(
      'จัดการรายวิชา',
      'เพิ่ม แก้ไข ลบ และค้นหารายวิชาสำหรับใช้ในตารางสอนและแบบฟอร์มสอนชดเชย',
      `<button class="btn btn-gold" id="addCourseBtn">+ เพิ่มรายวิชาใหม่</button>`
    );

    el.innerHTML = `
      <div class="card card-gold-top">
        <div class="card-body">
          <div class="toolbar">
            <input type="text" id="courseSearch" class="form-control search-box" placeholder="ค้นหารหัสวิชา ชื่อวิชา หรือสาขาวิชา..." />
            <span class="badge badge-navy" id="courseCount">ทั้งหมด ${state.courses.length} รายวิชา</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>รหัสวิชา</th>
                  <th>ชื่อวิชา</th>
                  <th>หน่วยกิต</th>
                  <th>บรรยาย/ปฏิบัติ</th>
                  <th>สาขาวิชา</th>
                  <th style="width:150px;">จัดการ</th>
                </tr>
              </thead>
              <tbody id="courseTableBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const draw = () => {
      const q = document.getElementById('courseSearch').value.toLowerCase().trim();
      const rows = state.courses.filter((c) => !q || `${c.course_code} ${c.course_name} ${c.department}`.toLowerCase().includes(q));
      document.getElementById('courseCount').textContent = `แสดง ${rows.length} รายวิชา`;
      document.getElementById('courseTableBody').innerHTML = rows.length ? rows.map((c) => `
        <tr>
          <td><strong style="color:#0B1F3A;">${esc(c.course_code)}</strong></td>
          <td>${esc(c.course_name)}</td>
          <td><span class="badge badge-gold">${esc(c.credits)}</span></td>
          <td>${esc(c.lecture_hours)} / ${esc(c.lab_hours)} ชม.</td>
          <td>${esc(c.department || '-')}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-sm btn-outline" data-edit="${c.id}">แก้ไข</button>
              <button class="btn btn-sm btn-danger-outline" data-del="${c.id}">ลบ</button>
            </div>
          </td>
        </tr>
      `).join('') : '<tr><td colspan="6" class="empty-state">ไม่พบรายวิชาที่ค้นหา</td></tr>';

      el.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => openCourseModal(state.courses.find((x) => x.id === b.dataset.edit)));
      el.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => {
        if (!confirm('ยืนยันการลบรายวิชานี้?')) return;
        try {
          await API.del(`/api/courses/${b.dataset.del}`);
          showToast('ลบรายวิชาเรียบร้อยแล้ว', 'success');
          renderAdminCourses(el);
        } catch (err) { showToast(err.message, 'error'); }
      });
    };

    document.getElementById('courseSearch').oninput = draw;
    document.getElementById('addCourseBtn').onclick = () => openCourseModal(null);
    draw();
  }

  function openCourseModal(item) {
    const isEdit = Boolean(item);
    openModal({
      title: isEdit ? 'แก้ไขรายวิชา' : 'เพิ่มรายวิชาใหม่',
      bodyHtml: `
        <form id="courseForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">รหัสวิชา <span class="req">*</span></label>
              <input name="course_code" class="form-control" required value="${esc(item?.course_code || '')}" placeholder="เช่น 01-311-201" />
            </div>
            <div class="form-group">
              <label class="form-label">หน่วยกิต</label>
              <input name="credits" class="form-control" value="${esc(item?.credits || '3(2-2-5)')}" placeholder="เช่น 3(2-2-5)" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">ชื่อวิชา <span class="req">*</span></label>
            <input name="course_name" class="form-control" required value="${esc(item?.course_name || '')}" placeholder="ชื่อรายวิชาภาษาไทย" />
          </div>
          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label">ชม. บรรยาย</label>
              <input name="lecture_hours" type="number" step="0.5" min="0" class="form-control" value="${esc(item?.lecture_hours ?? 2)}" />
            </div>
            <div class="form-group">
              <label class="form-label">ชม. ปฏิบัติ</label>
              <input name="lab_hours" type="number" step="0.5" min="0" class="form-control" value="${esc(item?.lab_hours ?? 2)}" />
            </div>
            <div class="form-group">
              <label class="form-label">สาขาวิชา</label>
              <input name="department" class="form-control" value="${esc(item?.department || 'สาขาวิชาระบบสารสนเทศ')}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">คำอธิบายรายวิชา</label>
            <textarea name="description" class="form-control" rows="2">${esc(item?.description || '')}</textarea>
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-outline" data-close-modal="genericModal">ยกเลิก</button>
        <button class="btn btn-gold" id="saveCourseBtn">${isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มรายวิชา'}</button>
      `
    });
    document.getElementById('saveCourseBtn').onclick = async () => {
      const f = document.getElementById('courseForm');
      if (!f.reportValidity()) return;
      const data = Object.fromEntries(new FormData(f).entries());
      data.lecture_hours = Number(data.lecture_hours) || 0;
      data.lab_hours = Number(data.lab_hours) || 0;
      try {
        if (isEdit) await API.put(`/api/courses/${item.id}`, data);
        else await API.post('/api/courses', data);
        closeModal();
        showToast(isEdit ? 'อัปเดตรายวิชาแล้ว' : 'เพิ่มรายวิชาใหม่แล้ว', 'success');
        renderAdminCourses(document.getElementById('contentContainer'));
      } catch (err) { showToast(err.message, 'error'); }
    };
  }

  // ============================================================================
  // ADMIN: 3. ROOMS CRUD
  // ============================================================================
  async function renderAdminRooms(el) {
    state.rooms = await API.get('/api/rooms');
    setHeader(
      'จัดการห้องเรียน',
      'บริหารข้อมูลห้องบรรยายและห้องปฏิบัติการ สำหรับใช้จัดตารางสอนและสอนชดเชย',
      `<button class="btn btn-gold" id="addRoomBtn">+ เพิ่มห้องเรียนใหม่</button>`
    );

    el.innerHTML = `
      <div class="card card-gold-top">
        <div class="card-body">
          <div class="toolbar">
            <input type="text" id="roomSearch" class="form-control search-box" placeholder="ค้นหารหัสห้อง อาคาร หรือประเภทห้อง..." />
            <span class="badge badge-navy" id="roomCount">ทั้งหมด ${state.rooms.length} ห้อง</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>รหัสห้อง</th>
                  <th>ชื่อห้องเรียน</th>
                  <th>อาคาร / ชั้น</th>
                  <th>ประเภทห้อง</th>
                  <th>ความจุ</th>
                  <th style="width:150px;">จัดการ</th>
                </tr>
              </thead>
              <tbody id="roomTableBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const draw = () => {
      const q = document.getElementById('roomSearch').value.toLowerCase().trim();
      const rows = state.rooms.filter((r) => !q || `${r.room_code} ${r.room_name} ${r.building} ${r.room_type}`.toLowerCase().includes(q));
      document.getElementById('roomCount').textContent = `แสดง ${rows.length} ห้อง`;
      document.getElementById('roomTableBody').innerHTML = rows.length ? rows.map((r) => `
        <tr>
          <td><strong style="color:#0B1F3A;">${esc(r.room_code)}</strong></td>
          <td>${esc(r.room_name)}</td>
          <td>${esc(r.building || '-')}${r.floor ? ` (ชั้น ${esc(r.floor)})` : ''}</td>
          <td><span class="badge badge-navy">${esc(r.room_type)}</span></td>
          <td>${esc(r.capacity)} ที่นั่ง</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-sm btn-outline" data-edit="${r.id}">แก้ไข</button>
              <button class="btn btn-sm btn-danger-outline" data-del="${r.id}">ลบ</button>
            </div>
          </td>
        </tr>
      `).join('') : '<tr><td colspan="6" class="empty-state">ไม่พบห้องเรียนที่ค้นหา</td></tr>';

      el.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => openRoomModal(state.rooms.find((x) => x.id === b.dataset.edit)));
      el.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => {
        if (!confirm('ยืนยันการลบห้องเรียนนี้?')) return;
        try {
          await API.del(`/api/rooms/${b.dataset.del}`);
          showToast('ลบห้องเรียนเรียบร้อยแล้ว', 'success');
          renderAdminRooms(el);
        } catch (err) { showToast(err.message, 'error'); }
      });
    };

    document.getElementById('roomSearch').oninput = draw;
    document.getElementById('addRoomBtn').onclick = () => openRoomModal(null);
    draw();
  }

  function openRoomModal(item) {
    const isEdit = Boolean(item);
    openModal({
      title: isEdit ? 'แก้ไขห้องเรียน' : 'เพิ่มห้องเรียนใหม่',
      bodyHtml: `
        <form id="roomForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">รหัสห้อง <span class="req">*</span></label>
              <input name="room_code" class="form-control" required value="${esc(item?.room_code || '')}" placeholder="เช่น 19-402" />
            </div>
            <div class="form-group">
              <label class="form-label">ประเภทห้อง</label>
              <select name="room_type" class="form-control">
                ${['ห้องบรรยาย', 'ห้องปฏิบัติการคอมพิวเตอร์', 'ห้องปฏิบัติการบัญชี/การตลาด', 'ห้องประชุม/สัมมนา'].map((t) => `<option value="${t}" ${item?.room_type === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">ชื่อห้องเรียน <span class="req">*</span></label>
            <input name="room_name" class="form-control" required value="${esc(item?.room_name || '')}" placeholder="เช่น ห้องปฏิบัติการคอมพิวเตอร์ 2" />
          </div>
          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label">อาคาร</label>
              <input name="building" class="form-control" value="${esc(item?.building || 'อาคาร 19 คณะบริหารธุรกิจฯ')}" />
            </div>
            <div class="form-group">
              <label class="form-label">ชั้น</label>
              <input name="floor" class="form-control" value="${esc(item?.floor || '')}" placeholder="เช่น 4" />
            </div>
            <div class="form-group">
              <label class="form-label">ความจุ (ที่นั่ง)</label>
              <input name="capacity" type="number" min="1" class="form-control" value="${esc(item?.capacity ?? 40)}" />
            </div>
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-outline" data-close-modal="genericModal">ยกเลิก</button>
        <button class="btn btn-gold" id="saveRoomBtn">${isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มห้องเรียน'}</button>
      `
    });
    document.getElementById('saveRoomBtn').onclick = async () => {
      const f = document.getElementById('roomForm');
      if (!f.reportValidity()) return;
      const data = Object.fromEntries(new FormData(f).entries());
      data.capacity = Number(data.capacity) || 40;
      try {
        if (isEdit) await API.put(`/api/rooms/${item.id}`, data);
        else await API.post('/api/rooms', data);
        closeModal();
        showToast(isEdit ? 'อัปเดตห้องเรียนแล้ว' : 'เพิ่มห้องเรียนใหม่แล้ว', 'success');
        renderAdminRooms(document.getElementById('contentContainer'));
      } catch (err) { showToast(err.message, 'error'); }
    };
  }

  // ============================================================================
  // ADMIN: 4. SECTIONS (Sec.) CRUD
  // ============================================================================
  async function renderAdminSections(el) {
    state.sections = await API.get('/api/sections');
    setHeader(
      'จัดการห้องนักศึกษา (Sec.)',
      'จัดการกลุ่มเรียนแยกตามระดับ ปวช. / ปวส. / ปริญญาตรี ภาคปกติ / ปริญญาตรี ภาคสมทบ',
      `<button class="btn btn-gold" id="addSectionBtn">+ เพิ่มห้องนักศึกษา (Sec.)</button>`
    );

    el.innerHTML = `
      <div class="card card-gold-top">
        <div class="card-body">
          <div class="toolbar">
            <input type="text" id="secSearch" class="form-control search-box" placeholder="ค้นหารหัส Sec. สาขา หรืออาจารย์ที่ปรึกษา..." />
            <select id="secLevelFilter" class="form-control" style="max-width:220px;">
              <option value="">ทุกระดับการศึกษา</option>
              ${LEVELS.map((l) => `<option value="${l}">${l}</option>`).join('')}
            </select>
            <span class="badge badge-navy" id="secCount">ทั้งหมด ${state.sections.length} กลุ่ม</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>รหัส Sec.</th>
                  <th>ระดับการศึกษา</th>
                  <th>สาขาวิชา</th>
                  <th>ชั้นปี</th>
                  <th>จำนวนนักศึกษา</th>
                  <th>อาจารย์ที่ปรึกษา</th>
                  <th style="width:150px;">จัดการ</th>
                </tr>
              </thead>
              <tbody id="secTableBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const draw = () => {
      const q = document.getElementById('secSearch').value.toLowerCase().trim();
      const lv = document.getElementById('secLevelFilter').value;
      const rows = state.sections.filter((s) => {
        if (lv && s.education_level !== lv) return false;
        return !q || `${s.section_code} ${s.major} ${s.advisor_name}`.toLowerCase().includes(q);
      });
      document.getElementById('secCount').textContent = `แสดง ${rows.length} กลุ่ม`;
      document.getElementById('secTableBody').innerHTML = rows.length ? rows.map((s) => `
        <tr>
          <td><strong style="color:#0B1F3A;">${esc(s.section_code)}</strong></td>
          <td><span class="badge ${s.education_level.includes('สมทบ') ? 'badge-gold' : 'badge-navy'}">${esc(s.education_level)}</span></td>
          <td>${esc(s.major)}</td>
          <td>ปี ${esc(s.year_level)}</td>
          <td>${esc(s.student_count)} คน</td>
          <td>${esc(s.advisor_name || '-')}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-sm btn-outline" data-edit="${s.id}">แก้ไข</button>
              <button class="btn btn-sm btn-danger-outline" data-del="${s.id}">ลบ</button>
            </div>
          </td>
        </tr>
      `).join('') : '<tr><td colspan="7" class="empty-state">ไม่พบข้อมูลห้องนักศึกษา</td></tr>';

      el.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => openSectionModal(state.sections.find((x) => x.id === b.dataset.edit)));
      el.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => {
        if (!confirm('ยืนยันการลบห้องนักศึกษา (Sec.) นี้?')) return;
        try {
          await API.del(`/api/sections/${b.dataset.del}`);
          showToast('ลบข้อมูลเรียบร้อยแล้ว', 'success');
          renderAdminSections(el);
        } catch (err) { showToast(err.message, 'error'); }
      });
    };

    document.getElementById('secSearch').oninput = draw;
    document.getElementById('secLevelFilter').onchange = draw;
    document.getElementById('addSectionBtn').onclick = () => openSectionModal(null);
    draw();
  }

  function openSectionModal(item) {
    const isEdit = Boolean(item);
    openModal({
      title: isEdit ? 'แก้ไขห้องนักศึกษา (Sec.)' : 'เพิ่มห้องนักศึกษา (Sec.)',
      bodyHtml: `
        <form id="secForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">รหัส Sec. <span class="req">*</span></label>
              <input name="section_code" class="form-control" required value="${esc(item?.section_code || '')}" placeholder="เช่น IS681N" />
            </div>
            <div class="form-group">
              <label class="form-label">ระดับการศึกษา <span class="req">*</span></label>
              <select name="education_level" class="form-control" required>
                ${LEVELS.map((l) => `<option value="${l}" ${item?.education_level === l ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">สาขาวิชา <span class="req">*</span></label>
            <input name="major" class="form-control" required value="${esc(item?.major || '')}" placeholder="เช่น ระบบสารสนเทศ" />
          </div>
          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label">ชั้นปี</label>
              <input name="year_level" type="number" min="1" max="5" class="form-control" value="${esc(item?.year_level ?? 1)}" />
            </div>
            <div class="form-group">
              <label class="form-label">จำนวนนักศึกษา</label>
              <input name="student_count" type="number" min="1" class="form-control" value="${esc(item?.student_count ?? 30)}" />
            </div>
            <div class="form-group">
              <label class="form-label">อาจารย์ที่ปรึกษา</label>
              <input name="advisor_name" class="form-control" value="${esc(item?.advisor_name || '')}" />
            </div>
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-outline" data-close-modal="genericModal">ยกเลิก</button>
        <button class="btn btn-gold" id="saveSecBtn">${isEdit ? 'บันทึกการแก้ไข' : 'เพิ่ม Sec.'}</button>
      `
    });
    document.getElementById('saveSecBtn').onclick = async () => {
      const f = document.getElementById('secForm');
      if (!f.reportValidity()) return;
      const data = Object.fromEntries(new FormData(f).entries());
      data.year_level = Number(data.year_level) || 1;
      data.student_count = Number(data.student_count) || 30;
      try {
        if (isEdit) await API.put(`/api/sections/${item.id}`, data);
        else await API.post('/api/sections', data);
        closeModal();
        showToast(isEdit ? 'อัปเดต Sec. เรียบร้อยแล้ว' : 'เพิ่ม Sec. ใหม่แล้ว', 'success');
        renderAdminSections(document.getElementById('contentContainer'));
      } catch (err) { showToast(err.message, 'error'); }
    };
  }

  // ============================================================================
  // ADMIN: 5. SCHEDULES MANAGEMENT (เพื่อให้ตารางสอนอาจารย์ใช้งานได้จริง)
  // ============================================================================
  async function renderAdminSchedules(el) {
    const instructors = state.users.filter((u) => u.role === 'instructor');
    if (!state.scheduleSemesterId && activeSemester()) state.scheduleSemesterId = activeSemester().id;
    if (!state.adminScheduleInstructorId && instructors[0]) state.adminScheduleInstructorId = instructors[0].id;

    const query = new URLSearchParams();
    if (state.scheduleSemesterId) query.set('semester_id', state.scheduleSemesterId);
    if (state.adminScheduleInstructorId) query.set('instructor_id', state.adminScheduleInstructorId);
    const list = await API.get(`/api/schedules?${query.toString()}`);

    setHeader(
      'จัดตารางสอนอาจารย์',
      'กำหนดตารางสอนประจำสัปดาห์ให้อาจารย์แต่ละท่าน เพื่อเชื่อมโยงกับแบบฟอร์มขอสอนชดเชย',
      `<button class="btn btn-gold" id="addScheduleBtn">+ เพิ่มคาบสอน</button>`
    );

    el.innerHTML = `
      <div class="card card-gold-top">
        <div class="card-body">
          <div class="toolbar">
            <select id="admSchSem" class="form-control" style="max-width:250px;">
              ${state.semesters.map((s) => `<option value="${s.id}" ${s.id === state.scheduleSemesterId ? 'selected' : ''}>${esc(s.term_code)} - ${esc(s.term_name)}</option>`).join('')}
            </select>
            <select id="admSchInst" class="form-control" style="max-width:260px;">
              <option value="">อาจารย์ทั้งหมด</option>
              ${instructors.map((u) => `<option value="${u.id}" ${u.id === state.adminScheduleInstructorId ? 'selected' : ''}>${esc(formatFullName(u))}</option>`).join('')}
            </select>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>วัน</th>
                  <th>เวลา</th>
                  <th>อาจารย์ผู้สอน</th>
                  <th>รายวิชา</th>
                  <th>Sec.</th>
                  <th>ห้องเรียน</th>
                  <th>ชม.</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                ${list.length ? list.map((s) => `
                  <tr>
                    <td><span class="badge ${s.day_of_week >= 6 ? 'badge-gold' : 'badge-navy'}">${DAY_NAMES[s.day_of_week]}</span></td>
                    <td><strong>${esc(s.start_time)} - ${esc(s.end_time)}</strong></td>
                    <td>${esc(formatFullName(s.instructor))}</td>
                    <td>${esc(s.course ? `${s.course.course_code} ${s.course.course_name}` : '-')}</td>
                    <td>${esc(s.section ? s.section.section_code : '-')}</td>
                    <td>${esc(s.room ? s.room.room_code : '-')}</td>
                    <td>${esc(s.hours)}</td>
                    <td><button class="btn btn-sm btn-danger-outline" data-del="${s.id}">ลบ</button></td>
                  </tr>
                `).join('') : '<tr><td colspan="8" class="empty-state">ยังไม่มีคาบสอนที่เลือก</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById('admSchSem').onchange = (e) => { state.scheduleSemesterId = e.target.value; renderAdminSchedules(el); };
    document.getElementById('admSchInst').onchange = (e) => { state.adminScheduleInstructorId = e.target.value; renderAdminSchedules(el); };
    document.getElementById('addScheduleBtn').onclick = () => openAddScheduleModal();
    el.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => {
      if (!confirm('ลบคาบสอนนี้ออกจากตาราง?')) return;
      try {
        await API.del(`/api/schedules/${b.dataset.del}`);
        showToast('ลบคาบสอนแล้ว', 'success');
        renderAdminSchedules(el);
      } catch (err) { showToast(err.message, 'error'); }
    });
  }

  function openAddScheduleModal() {
    const instructors = state.users.filter((u) => u.role === 'instructor');
    openModal({
      title: 'เพิ่มคาบสอนประจำสัปดาห์',
      bodyHtml: `
        <form id="schForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ภาคการศึกษา</label>
              <select name="semester_id" class="form-control" required>
                ${state.semesters.map((s) => `<option value="${s.id}" ${s.id === state.scheduleSemesterId ? 'selected' : ''}>${esc(s.term_code)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">อาจารย์ผู้สอน</label>
              <select name="instructor_id" class="form-control" required>
                ${instructors.map((u) => `<option value="${u.id}" ${u.id === state.adminScheduleInstructorId ? 'selected' : ''}>${esc(formatFullName(u))}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">รายวิชา</label>
            <select name="course_id" class="form-control" required>
              ${state.courses.map((c) => `<option value="${c.id}">${esc(c.course_code)} — ${esc(c.course_name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ห้องนักศึกษา (Sec.)</label>
              <select name="section_id" class="form-control" required>
                ${state.sections.map((s) => `<option value="${s.id}">${esc(s.section_code)} (${esc(s.education_level)})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">ห้องเรียน</label>
              <select name="room_id" class="form-control" required>
                ${state.rooms.map((r) => `<option value="${r.id}">${esc(r.room_code)} — ${esc(r.room_name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row-4">
            <div class="form-group">
              <label class="form-label">วัน</label>
              <select name="day_of_week" class="form-control">
                ${[1,2,3,4,5,6,7].map((d) => `<option value="${d}">${DAY_NAMES[d]}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">เวลาเริ่ม</label>
              <input name="start_time" type="time" class="form-control" value="09:00" required />
            </div>
            <div class="form-group">
              <label class="form-label">เวลาสิ้นสุด</label>
              <input name="end_time" type="time" class="form-control" value="12:00" required />
            </div>
            <div class="form-group">
              <label class="form-label">จำนวน ชม.</label>
              <input name="hours" type="number" step="0.5" min="1" class="form-control" value="3" required />
            </div>
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-outline" data-close-modal="genericModal">ยกเลิก</button>
        <button class="btn btn-gold" id="saveSchBtn">บันทึกคาบสอน</button>
      `
    });
    document.getElementById('saveSchBtn').onclick = async () => {
      const f = document.getElementById('schForm');
      if (!f.reportValidity()) return;
      const data = Object.fromEntries(new FormData(f).entries());
      data.day_of_week = Number(data.day_of_week);
      data.hours = Number(data.hours) || 3;
      try {
        await API.post('/api/schedules', data);
        closeModal();
        showToast('เพิ่มคาบสอนแล้ว', 'success');
        renderAdminSchedules(document.getElementById('contentContainer'));
      } catch (err) { showToast(err.message, 'error'); }
    };
  }

  // ============================================================================
  // ADMIN: 6. REPORTS BY SEMESTER & APPROVAL
  // ============================================================================
  async function renderAdminReports(el) {
    const f = state.reportFilter;
    const qp = new URLSearchParams();
    if (f.semester_id) qp.set('semester_id', f.semester_id);
    if (f.request_type) qp.set('request_type', f.request_type);
    if (f.status) qp.set('status', f.status);

    const report = await API.get(`/api/reports/summary?${qp.toString()}`);
    const semLabel = f.semester_id ? semesterName(f.semester_id) : 'ทุกภาคการศึกษา';

    setHeader(
      'รายงานผู้ขอสอนชดเชย แยกตามภาคการศึกษา',
      `สรุปข้อมูลประจำ ${semLabel}`,
      `
        <button class="btn btn-outline-gold" id="exportCsvBtn">Export CSV (Excel)</button>
        <button class="btn btn-gold" id="printReportBtn">พิมพ์รายงาน PDF</button>
      `
    );

    el.innerHTML = `
      <div class="card card-navy-top">
        <div class="card-body">
          <div class="toolbar" style="margin-bottom:0;">
            <div style="min-width:230px;flex:1;">
              <label class="form-label" style="font-size:0.76rem;">ภาคการศึกษา</label>
              <select id="repSemester" class="form-control">
                <option value="">— ทุกภาคการศึกษา —</option>
                ${state.semesters.map((s) => `<option value="${s.id}" ${s.id === f.semester_id ? 'selected' : ''}>${esc(s.term_code)} · ${esc(s.term_name)}</option>`).join('')}
              </select>
            </div>
            <div style="min-width:210px;">
              <label class="form-label" style="font-size:0.76rem;">ประเภทคำขอ</label>
              <select id="repType" class="form-control">
                <option value="">ทุกประเภท</option>
                <option value="substitute" ${f.request_type === 'substitute' ? 'selected' : ''}>จัดสอนแทน (ลาหยุดราชการ)</option>
                <option value="official_trip" ${f.request_type === 'official_trip' ? 'selected' : ''}>แลกชั่วโมง/ชดเชย (ไปราชการ)</option>
                <option value="cancel_reason" ${f.request_type === 'cancel_reason' ? 'selected' : ''}>งดสอนเหตุจำเป็น (สมทบ)</option>
              </select>
            </div>
            <div style="min-width:170px;">
              <label class="form-label" style="font-size:0.76rem;">สถานะ</label>
              <select id="repStatus" class="form-control">
                <option value="">ทุกสถานะ</option>
                ${Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}" ${f.status === k ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div>
            <div class="kpi-label">คำขอทั้งหมด</div>
            <div class="kpi-value">${report.totalRequests}</div>
            <div class="kpi-note">${esc(semLabel)}</div>
          </div>
          <div class="kpi-icon">${ICONS.file}</div>
        </div>
        <div class="kpi-card gold">
          <div>
            <div class="kpi-label">ชั่วโมงสอนที่ขอเปลี่ยน</div>
            <div class="kpi-value">${report.totalOriginalHours}</div>
            <div class="kpi-note">ชั่วโมงสอนเดิมรวม</div>
          </div>
          <div class="kpi-icon">${ICONS.calendar}</div>
        </div>
        <div class="kpi-card success">
          <div>
            <div class="kpi-label">อนุมัติแล้ว</div>
            <div class="kpi-value">${report.byStatus.approved || 0}</div>
            <div class="kpi-note">เอกสารผ่านการพิจารณา</div>
          </div>
          <div class="kpi-icon">${ICONS.report}</div>
        </div>
        <div class="kpi-card warning">
          <div>
            <div class="kpi-label">รอพิจารณา</div>
            <div class="kpi-value">${report.byStatus.submitted || 0}</div>
            <div class="kpi-note">รอลงนามอนุมัติ</div>
          </div>
          <div class="kpi-icon">${ICONS.users}</div>
        </div>
      </div>

      <div class="two-col-grid">
        <div class="card">
          <div class="card-header"><div class="card-title">สรุปจำนวนคำขอรายบุคคล</div></div>
          <div class="card-body" id="repInstBars"></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">สรุปแยกตามประเภทคำขอ</div></div>
          <div class="card-body" id="repTypeDonut"></div>
        </div>
      </div>

      <div class="card card-gold-top">
        <div class="card-header"><div class="card-title">รายละเอียดผู้ขอสอนชดเชย (${report.requests.length} รายการ)</div></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>เลขที่เอกสาร</th>
                <th>ภาคเรียน</th>
                <th>วันที่ยื่น</th>
                <th>อาจารย์ผู้ขอ</th>
                <th>ระดับ</th>
                <th>ประเภทคำขอ</th>
                <th>ชั่วโมง</th>
                <th>สถานะ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              ${report.requests.length ? report.requests.map((r) => {
                const hrs = (r.items || []).reduce((a, it) => a + (Number(it.original_hours) || 0), 0);
                return `
                  <tr>
                    <td><strong>${esc(r.doc_no)}</strong></td>
                    <td>${esc(r.semester ? r.semester.term_code : '-')}</td>
                    <td>${esc(PdfExport.parseThaiDate(r.doc_date).short)}</td>
                    <td>${esc(`${r.requester_prefix || ''}${r.requester_name || ''}`)}</td>
                    <td><span class="badge badge-navy">${esc(r.education_level)}</span></td>
                    <td>${esc(TYPE_LABELS[r.request_type] || r.request_type)}</td>
                    <td>${hrs} ชม.</td>
                    <td>${statusBadge(r.status)}</td>
                    <td>
                      <div class="table-actions">
                        <button class="btn btn-sm btn-outline-gold" data-pdf="${r.id}">PDF</button>
                        <button class="btn btn-sm btn-primary" data-review="${r.id}">พิจารณา</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('') : '<tr><td colspan="9" class="empty-state">ไม่พบข้อมูลคำขอตามเงื่อนไขที่เลือก</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    Charts.renderBars(
      document.getElementById('repInstBars'),
      (report.byInstructor || []).map((x, i) => ({
        label: x.name,
        value: x.count,
        unit: ` ครั้ง`,
        colorClass: i % 2 === 1 ? 'gold' : ''
      }))
    );
    Charts.renderDonut(document.getElementById('repTypeDonut'), [
      { label: 'ไปราชการ', value: report.byType.official_trip || 0, color: '#0B1F3A' },
      { label: 'จัดสอนแทน', value: report.byType.substitute || 0, color: '#C9A227' },
      { label: 'งดสอนเหตุจำเป็น', value: report.byType.cancel_reason || 0, color: '#29538E' }
    ]);

    document.getElementById('repSemester').onchange = (e) => { state.reportFilter.semester_id = e.target.value; renderAdminReports(el); };
    document.getElementById('repType').onchange = (e) => { state.reportFilter.request_type = e.target.value; renderAdminReports(el); };
    document.getElementById('repStatus').onchange = (e) => { state.reportFilter.status = e.target.value; renderAdminReports(el); };
    document.getElementById('exportCsvBtn').onclick = () => PdfExport.exportReportCsv(report.requests, semLabel);
    document.getElementById('printReportBtn').onclick = () => {
      const html = PdfExport.buildReportPrintHtml(report, semLabel, state.settings);
      PdfExport.printHtml(html, 'landscape');
    };
    el.querySelectorAll('[data-pdf]').forEach((b) => b.onclick = () => openRequestPdf(b.dataset.pdf));
    el.querySelectorAll('[data-review]').forEach((b) => b.onclick = () => openReviewModal(b.dataset.review));
  }

  async function openReviewModal(requestId) {
    try {
      const req = await API.get(`/api/requests/${requestId}`);
      openModal({
        title: `พิจารณาอนุมัติเอกสาร ${req.doc_no}`,
        bodyHtml: `
          <div class="callout gold">
            <div>
              <strong>${esc(`${req.requester_prefix || ''}${req.requester_name || ''}`)}</strong> · ${esc(req.education_level)}<br>
              ประเภท: ${esc(TYPE_LABELS[req.request_type])} · รายการสอน ${(req.items || []).length} รายการ
            </div>
          </div>
          <form id="reviewForm">
            <div class="form-group">
              <label class="form-label">สถานะการพิจารณา</label>
              <select name="status" class="form-control">
                ${Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}" ${req.status === k ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">ชื่อหัวหน้าสาขาวิชา</label>
                <input name="dept_head_name" class="form-control" value="${esc(req.dept_head_name || state.settings.default_dept_head_name || '')}" />
              </div>
              <div class="form-group">
                <label class="form-label">วันที่หัวหน้าสาขาลงนาม</label>
                <input name="dept_head_approved_date" type="date" class="form-control" value="${esc(req.dept_head_approved_date || '')}" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">ชื่อรองคณบดีผู้ลงนาม</label>
                <input name="vice_dean_name" class="form-control" value="${esc(req.vice_dean_name || state.settings.vice_dean_name || 'นางสาวอโณทัย ทิพเนตร')}" />
              </div>
              <div class="form-group">
                <label class="form-label">วันที่รองคณบดีลงนาม</label>
                <input name="vice_dean_approved_date" type="date" class="form-control" value="${esc(req.vice_dean_approved_date || '')}" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">หมายเหตุผู้พิจารณา</label>
              <textarea name="review_note" class="form-control" rows="2">${esc(req.review_note || '')}</textarea>
            </div>
          </form>
        `,
        footerHtml: `
          <button class="btn btn-outline-gold" id="revPdfBtn" style="margin-right:auto;">ดูตัวอย่าง PDF</button>
          <button class="btn btn-outline" data-close-modal="genericModal">ยกเลิก</button>
          <button class="btn btn-gold" id="saveReviewBtn">บันทึกผลการพิจารณา</button>
        `
      });
      document.getElementById('revPdfBtn').onclick = () => { closeModal(); openRequestPdf(req.id); };
      document.getElementById('saveReviewBtn').onclick = async () => {
        const data = Object.fromEntries(new FormData(document.getElementById('reviewForm')).entries());
        try {
          await API.patch(`/api/requests/${req.id}/status`, data);
          closeModal();
          showToast('บันทึกผลการพิจารณาเรียบร้อยแล้ว', 'success');
          navigate(state.activeView);
        } catch (err) { showToast(err.message, 'error'); }
      };
    } catch (err) { showToast(err.message, 'error'); }
  }

  // ============================================================================
  // ADMIN: 7. SETTINGS, SEMESTERS & USERS
  // ============================================================================
  async function renderAdminSettings(el) {
    setHeader('ตั้งค่าเอกสารราชการ ภาคการศึกษา และผู้ใช้', 'กำหนดชื่อรองคณบดี ภาคการศึกษาปัจจุบัน และจัดการบัญชีอาจารย์');
    el.innerHTML = `
      <div class="card card-gold-top">
        <div class="card-header"><div class="card-title">ตั้งค่าหัวเอกสารและผู้ลงนาม (แสดงในไฟล์ PDF)</div></div>
        <div class="card-body">
          <form id="settingsForm">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">ชื่อมหาวิทยาลัย</label>
                <input name="university_name" class="form-control" value="${esc(state.settings.university_name || '')}" />
              </div>
              <div class="form-group">
                <label class="form-label">ชื่อคณะ</label>
                <input name="faculty_name" class="form-control" value="${esc(state.settings.faculty_name || '')}" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">เรียน (ผู้รับหนังสือ)</label>
              <input name="recipient_title" class="form-control" value="${esc(state.settings.recipient_title || '')}" />
            </div>
            <div class="form-row-3">
              <div class="form-group">
                <label class="form-label">ชื่อรองคณบดี</label>
                <input name="vice_dean_name" class="form-control" value="${esc(state.settings.vice_dean_name || 'นางสาวอโณทัย ทิพเนตร')}" />
              </div>
              <div class="form-group">
                <label class="form-label">ตำแหน่งผู้ลงนาม</label>
                <input name="vice_dean_position" class="form-control" value="${esc(state.settings.vice_dean_position || 'รองคณบดี')}" />
              </div>
              <div class="form-group">
                <label class="form-label">หัวหน้าสาขาวิชา (ค่าเริ่มต้น)</label>
                <input name="default_dept_head_name" class="form-control" value="${esc(state.settings.default_dept_head_name || '')}" />
              </div>
            </div>
            <button type="submit" class="btn btn-gold">บันทึกการตั้งค่าเอกสาร</button>
          </form>
        </div>
      </div>

      <div class="card card-navy-top">
        <div class="card-header">
          <div class="card-title">ภาคการศึกษา</div>
          <button class="btn btn-sm btn-gold" id="addSemBtn">+ เพิ่มภาคการศึกษา</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>รหัสภาค</th><th>ชื่อภาคการศึกษา</th><th>ช่วงวันที่</th><th>สถานะ</th><th>จัดการ</th></tr>
            </thead>
            <tbody>
              ${state.semesters.map((s) => `
                <tr>
                  <td><strong>${esc(s.term_code)}</strong></td>
                  <td>${esc(s.term_name)}</td>
                  <td>${esc(s.start_date || '-')} ถึง ${esc(s.end_date || '-')}</td>
                  <td>${s.is_active ? '<span class="badge badge-approved">ใช้งานปัจจุบัน</span>' : '<span class="badge badge-draft">ปิด/ที่ผ่านมา</span>'}</td>
                  <td>
                    <div class="table-actions">
                      ${!s.is_active ? `<button class="btn btn-sm btn-outline-gold" data-act-sem="${s.id}">ตั้งเป็นปัจจุบัน</button>` : ''}
                      <button class="btn btn-sm btn-danger-outline" data-del-sem="${s.id}">ลบ</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card card-gold-top">
        <div class="card-header">
          <div class="card-title">บัญชีผู้ดูแลระบบและอาจารย์</div>
          <button class="btn btn-sm btn-gold" id="addUserBtn">+ เพิ่มบัญชีผู้ใช้</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Username</th><th>ชื่อ-นามสกุล</th><th>สาขาวิชา</th><th>สิทธิ์</th><th>อีเมล</th><th>จัดการ</th></tr>
            </thead>
            <tbody>
              ${state.users.map((u) => `
                <tr>
                  <td><strong>${esc(u.username)}</strong></td>
                  <td>${esc(formatFullName(u))}</td>
                  <td>${esc(u.department || '-')}</td>
                  <td><span class="badge ${u.role === 'admin' ? 'badge-gold' : 'badge-navy'}">${u.role === 'admin' ? 'ผู้ดูแลระบบ' : 'อาจารย์'}</span></td>
                  <td>${esc(u.email || '-')}</td>
                  <td>
                    <button class="btn btn-sm btn-danger-outline" data-del-usr="${u.id}" ${u.id === state.user.id ? 'disabled' : ''}>ลบ</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('settingsForm').onsubmit = async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target).entries());
      try {
        state.settings = await API.put('/api/settings', data);
        showToast('บันทึกการตั้งค่าเอกสารเรียบร้อยแล้ว', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    };

    document.getElementById('addSemBtn').onclick = () => {
      openModal({
        title: 'เพิ่มภาคการศึกษาใหม่',
        bodyHtml: `
          <form id="semForm">
            <div class="form-row">
              <div class="form-group"><label class="form-label">รหัสภาคเรียน *</label><input name="term_code" class="form-control" required placeholder="เช่น 1/2570" /></div>
              <div class="form-group"><label class="form-label">ปีการศึกษา (พ.ศ.)</label><input name="academic_year" type="number" class="form-control" value="2570" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">ชื่อภาคการศึกษา *</label><input name="term_name" class="form-control" required placeholder="ภาคการศึกษาที่ 1 ปีการศึกษา 2570" /></div>
              <div class="form-group"><label class="form-label">ภาคที่</label><select name="term_number" class="form-control"><option value="1">1</option><option value="2">2</option><option value="3">3 (ฤดูร้อน)</option></select></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">วันเปิดภาค</label><input name="start_date" type="date" class="form-control" /></div>
              <div class="form-group"><label class="form-label">วันปิดภาค</label><input name="end_date" type="date" class="form-control" /></div>
            </div>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" name="is_active" /> ตั้งเป็นภาคการศึกษาปัจจุบัน</label>
          </form>
        `,
        footerHtml: `<button class="btn btn-outline" data-close-modal="genericModal">ยกเลิก</button><button class="btn btn-gold" id="saveSemBtn">บันทึก</button>`
      });
      document.getElementById('saveSemBtn').onclick = async () => {
        const f = document.getElementById('semForm');
        if (!f.reportValidity()) return;
        const fd = new FormData(f);
        try {
          await API.post('/api/semesters', {
            term_code: fd.get('term_code'),
            term_name: fd.get('term_name'),
            academic_year: Number(fd.get('academic_year')),
            term_number: Number(fd.get('term_number')),
            start_date: fd.get('start_date'),
            end_date: fd.get('end_date'),
            is_active: fd.get('is_active') === 'on'
          });
          state.semesters = await API.get('/api/semesters');
          closeModal();
          showToast('เพิ่มภาคการศึกษาแล้ว', 'success');
          renderAdminSettings(el);
        } catch (err) { showToast(err.message, 'error'); }
      };
    };

    el.querySelectorAll('[data-act-sem]').forEach((b) => b.onclick = async () => {
      const s = state.semesters.find((x) => x.id === b.dataset.actSem);
      await API.put(`/api/semesters/${s.id}`, { ...s, is_active: true });
      state.semesters = await API.get('/api/semesters');
      showToast(`ตั้ง ${s.term_code} เป็นภาคปัจจุบันแล้ว`, 'success');
      renderAdminSettings(el);
    });
    el.querySelectorAll('[data-del-sem]').forEach((b) => b.onclick = async () => {
      if (!confirm('ยืนยันลบภาคการศึกษานี้?')) return;
      try {
        await API.del(`/api/semesters/${b.dataset.delSem}`);
        state.semesters = await API.get('/api/semesters');
        renderAdminSettings(el);
      } catch (err) { showToast(err.message, 'error'); }
    });

    document.getElementById('addUserBtn').onclick = () => {
      openModal({
        title: 'เพิ่มบัญชีผู้ใช้ / อาจารย์',
        bodyHtml: `
          <form id="usrForm">
            <div class="form-row">
              <div class="form-group"><label class="form-label">Username *</label><input name="username" class="form-control" required /></div>
              <div class="form-group"><label class="form-label">รหัสผ่าน *</label><input name="password" type="password" minlength="6" class="form-control" required placeholder="อย่างน้อย 6 ตัวอักษร" /></div>
            </div>
            <div class="form-row-3">
              <div class="form-group"><label class="form-label">คำนำหน้า</label><select name="title_prefix" class="form-control"><option>นาย</option><option>นาง</option><option>นางสาว</option><option>ดร.</option><option>ผศ.</option><option>ผศ.ดร.</option><option>รศ.ดร.</option></select></div>
              <div class="form-group" style="grid-column:span 2;"><label class="form-label">ชื่อ-นามสกุล *</label><input name="full_name" class="form-control" required /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">สาขาวิชา</label><input name="department" class="form-control" value="สาขาวิชาระบบสารสนเทศ" /></div>
              <div class="form-group"><label class="form-label">สิทธิ์การใช้งาน</label><select name="role" class="form-control"><option value="instructor">อาจารย์ผู้สอน</option><option value="admin">ผู้ดูแลระบบ (Admin)</option></select></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">อีเมล</label><input name="email" type="email" class="form-control" /></div>
              <div class="form-group"><label class="form-label">โทรศัพท์</label><input name="phone" class="form-control" /></div>
            </div>
          </form>
        `,
        footerHtml: `<button class="btn btn-outline" data-close-modal="genericModal">ยกเลิก</button><button class="btn btn-gold" id="saveUsrBtn">สร้างบัญชี</button>`
      });
      document.getElementById('saveUsrBtn').onclick = async () => {
        const f = document.getElementById('usrForm');
        if (!f.reportValidity()) return;
        const data = Object.fromEntries(new FormData(f).entries());
        try {
          await API.post('/api/users', data);
          state.users = await API.get('/api/users');
          closeModal();
          showToast('สร้างบัญชีผู้ใช้เรียบร้อยแล้ว', 'success');
          renderAdminSettings(el);
        } catch (err) { showToast(err.message, 'error'); }
      };
    };

    el.querySelectorAll('[data-del-usr]').forEach((b) => b.onclick = async () => {
      if (!confirm('ยืนยันการลบบัญชีผู้ใช้นี้?')) return;
      try {
        await API.del(`/api/users/${b.dataset.delUsr}`);
        state.users = await API.get('/api/users');
        renderAdminSettings(el);
      } catch (err) { showToast(err.message, 'error'); }
    });
  }

  // ============================================================================
  // INSTRUCTOR: 1. DASHBOARD
  // ============================================================================
  async function renderInstDashboard(el) {
    const [requests, schedules] = await Promise.all([
      API.get('/api/requests'),
      API.get(`/api/schedules?semester_id=${encodeURIComponent(state.scheduleSemesterId || '')}`)
    ]);
    state.requests = requests;
    state.schedules = schedules;

    const weeklyHours = schedules.reduce((acc, s) => acc + (Number(s.hours) || 0), 0);
    const submittedCount = requests.filter((r) => r.status === 'submitted').length;
    const approvedCount = requests.filter((r) => r.status === 'approved').length;

    setHeader(
      `สวัสดี ${formatFullName(state.user)}`,
      `${state.user.department || ''} · ภาคการศึกษา ${activeSemester()?.term_code || '-'}`,
      `
        <button class="btn btn-outline" id="goMySch">ดูตารางสอน</button>
        <button class="btn btn-gold" id="goNewForm">+ สร้างแบบฟอร์มสอนชดเชย</button>
      `
    );
    document.getElementById('goMySch').onclick = () => navigate('inst-schedule');
    document.getElementById('goNewForm').onclick = () => openFormEditor(null);

    el.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div>
            <div class="kpi-label">แบบฟอร์มของฉัน</div>
            <div class="kpi-value">${requests.length}</div>
            <div class="kpi-note">รวมทุกภาคการศึกษา</div>
          </div>
          <div class="kpi-icon">${ICONS.file}</div>
        </div>
        <div class="kpi-card warning">
          <div>
            <div class="kpi-label">รอพิจารณาอนุมัติ</div>
            <div class="kpi-value">${submittedCount}</div>
            <div class="kpi-note">อยู่ระหว่างดำเนินการ</div>
          </div>
          <div class="kpi-icon">${ICONS.report}</div>
        </div>
        <div class="kpi-card success">
          <div>
            <div class="kpi-label">อนุมัติแล้ว</div>
            <div class="kpi-value">${approvedCount}</div>
            <div class="kpi-note">พร้อมพิมพ์เอกสาร PDF</div>
          </div>
          <div class="kpi-icon">${ICONS.book}</div>
        </div>
        <div class="kpi-card gold">
          <div>
            <div class="kpi-label">ภาระสอนต่อสัปดาห์</div>
            <div class="kpi-value">${weeklyHours}</div>
            <div class="kpi-note">ชั่วโมง / สัปดาห์ (${schedules.length} คาบ)</div>
          </div>
          <div class="kpi-icon">${ICONS.calendar}</div>
        </div>
      </div>

      <div class="callout gold">
        <div>
          <strong>ข้อกำหนดสำคัญในการยื่นเอกสาร:</strong> ต้องยื่นเอกสารแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย <strong>ล่วงหน้าก่อนวันทำการสอน</strong> ห้ามทำการแลกชั่วโมงย้อนหลัง และกรณีไปราชการหรือวันหยุดนักขัตฤกษ์ให้แนบหลักฐานประกอบ
        </div>
      </div>

      <div class="card card-gold-top">
        <div class="card-header">
          <div class="card-title">แบบฟอร์มล่าสุดของฉัน</div>
          <button class="btn btn-sm btn-outline" id="btnAllMyReq">จัดการทั้งหมด</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>เลขที่เอกสาร</th><th>ภาคเรียน</th><th>วันที่ยื่น</th><th>ประเภท</th><th>สถานะ</th><th>จัดการ</th></tr>
            </thead>
            <tbody>
              ${requests.length ? requests.slice(0, 5).map((r) => `
                <tr>
                  <td><strong>${esc(r.doc_no)}</strong></td>
                  <td>${esc(r.semester ? r.semester.term_code : '-')}</td>
                  <td>${esc(PdfExport.parseThaiDate(r.doc_date).short)}</td>
                  <td>${esc(TYPE_LABELS[r.request_type])}</td>
                  <td>${statusBadge(r.status)}</td>
                  <td>
                    <div class="table-actions">
                      <button class="btn btn-sm btn-outline-gold" data-pdf="${r.id}">Export PDF</button>
                      ${r.status !== 'approved' ? `<button class="btn btn-sm btn-outline" data-edit="${r.id}">แก้ไข</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('') : '<tr><td colspan="6" class="empty-state">ยังไม่มีแบบฟอร์ม — กดปุ่ม "สร้างแบบฟอร์มสอนชดเชย" เพื่อเริ่มต้น</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btnAllMyReq').onclick = () => navigate('inst-requests');
    el.querySelectorAll('[data-pdf]').forEach((b) => b.onclick = () => openRequestPdf(b.dataset.pdf));
    el.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => openFormEditor(b.dataset.edit));
  }

  // ============================================================================
  // INSTRUCTOR: 2. REQUESTS LIST
  // ============================================================================
  async function renderInstRequests(el) {
    const qp = new URLSearchParams();
    if (state.instRequestFilter.semester_id) qp.set('semester_id', state.instRequestFilter.semester_id);
    if (state.instRequestFilter.status) qp.set('status', state.instRequestFilter.status);
    state.requests = await API.get(`/api/requests?${qp.toString()}`);

    setHeader(
      'แบบฟอร์มขอสอนชดเชยของฉัน',
      'จัดการ แก้ไข ลบ และส่งออกไฟล์เอกสารราชการเป็น PDF',
      `<button class="btn btn-gold" id="newReqBtn">+ สร้างแบบฟอร์มใหม่</button>`
    );
    document.getElementById('newReqBtn').onclick = () => openFormEditor(null);

    el.innerHTML = `
      <div class="card card-gold-top">
        <div class="card-body">
          <div class="toolbar">
            <select id="instFilterSem" class="form-control" style="max-width:240px;">
              <option value="">ทุกภาคการศึกษา</option>
              ${state.semesters.map((s) => `<option value="${s.id}" ${s.id === state.instRequestFilter.semester_id ? 'selected' : ''}>${esc(s.term_code)} · ${esc(s.term_name)}</option>`).join('')}
            </select>
            <select id="instFilterStatus" class="form-control" style="max-width:190px;">
              <option value="">ทุกสถานะ</option>
              ${Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}" ${k === state.instRequestFilter.status ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>เลขที่เอกสาร</th>
                  <th>ภาคเรียน</th>
                  <th>วันที่ยื่น</th>
                  <th>ระดับการศึกษา</th>
                  <th>ประเภทคำขอ</th>
                  <th>ชั่วโมงรวม</th>
                  <th>สถานะ</th>
                  <th>จัดการ / ส่งออก PDF</th>
                </tr>
              </thead>
              <tbody>
                ${state.requests.length ? state.requests.map((r) => {
                  const hrs = (r.items || []).reduce((a, it) => a + (Number(it.original_hours) || 0), 0);
                  return `
                    <tr>
                      <td><strong>${esc(r.doc_no)}</strong></td>
                      <td>${esc(r.semester ? r.semester.term_code : '-')}</td>
                      <td>${esc(PdfExport.parseThaiDate(r.doc_date).short)}</td>
                      <td><span class="badge badge-navy">${esc(r.education_level)}</span></td>
                      <td>${esc(TYPE_LABELS[r.request_type])}</td>
                      <td>${hrs} ชม.</td>
                      <td>${statusBadge(r.status)}</td>
                      <td>
                        <div class="table-actions">
                          <button class="btn btn-sm btn-gold" data-pdf="${r.id}">Export PDF</button>
                          ${r.status !== 'approved' ? `<button class="btn btn-sm btn-outline" data-edit="${r.id}">แก้ไข</button>` : ''}
                          ${r.status !== 'approved' ? `<button class="btn btn-sm btn-danger-outline" data-del="${r.id}">ลบ</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') : '<tr><td colspan="8" class="empty-state">ไม่พบแบบฟอร์มที่บันทึกไว้</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById('instFilterSem').onchange = (e) => { state.instRequestFilter.semester_id = e.target.value; renderInstRequests(el); };
    document.getElementById('instFilterStatus').onchange = (e) => { state.instRequestFilter.status = e.target.value; renderInstRequests(el); };
    el.querySelectorAll('[data-pdf]').forEach((b) => b.onclick = () => openRequestPdf(b.dataset.pdf));
    el.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => openFormEditor(b.dataset.edit));
    el.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => {
      if (!confirm('ยืนยันการลบแบบฟอร์มนี้?')) return;
      try {
        await API.del(`/api/requests/${b.dataset.del}`);
        showToast('ลบแบบฟอร์มเรียบร้อยแล้ว', 'success');
        renderInstRequests(el);
      } catch (err) { showToast(err.message, 'error'); }
    });
  }

  // ============================================================================
  // INSTRUCTOR: 3. OFFICIAL FORM EDITOR (Exact RMUTSB Paper Form Structure)
  // ============================================================================
  function createEmptyItem(blockIndex) {
    return {
      block_index: blockIndex,
      section_id: '',
      section_code: '',
      room_id: '',
      room_code: '',
      original_time: '',
      original_hours: '',
      course_id: '',
      course_name: '',
      substitute_name: formatFullName(state.user),
      substitute_signature: '',
      makeup_date: '',
      makeup_time: '',
      makeup_hours: '',
      makeup_room_id: '',
      makeup_room_code: ''
    };
  }

  async function openFormEditor(requestId, prefillSchedule = null) {
    if (requestId) {
      const existing = await API.get(`/api/requests/${requestId}`);
      state.editingForm = {
        ...existing,
        items: (existing.items && existing.items.length) ? existing.items : [createEmptyItem(1)]
      };
    } else {
      const sem = activeSemester();
      const firstItems = [];
      if (prefillSchedule) {
        firstItems.push({
          block_index: 1,
          section_id: prefillSchedule.section_id || '',
          section_code: prefillSchedule.section?.section_code || '',
          room_id: prefillSchedule.room_id || '',
          room_code: prefillSchedule.room?.room_code || '',
          original_time: `${prefillSchedule.start_time}-${prefillSchedule.end_time}`,
          original_hours: prefillSchedule.hours || 3,
          course_id: prefillSchedule.course_id || '',
          course_name: prefillSchedule.course?.course_name || '',
          substitute_name: formatFullName(state.user),
          substitute_signature: '',
          makeup_date: '',
          makeup_time: `${prefillSchedule.start_time}-${prefillSchedule.end_time}`,
          makeup_hours: prefillSchedule.hours || 3,
          makeup_room_id: prefillSchedule.room_id || '',
          makeup_room_code: prefillSchedule.room?.room_code || ''
        });
      } else {
        firstItems.push(createEmptyItem(1));
      }
      state.editingForm = {
        id: null,
        semester_id: sem ? sem.id : '',
        doc_date: todayIso(),
        recipient_title: state.settings.recipient_title || 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
        requester_prefix: state.user.title_prefix || '',
        requester_name: state.user.full_name || '',
        education_level: prefillSchedule?.section?.education_level || 'ปริญญาตรี ภาคปกติ',
        request_type: 'official_trip',
        leave_person_name: '',
        leave_days: '',
        trip_topic: '',
        trip_evidence_note: '',
        trip_location: '',
        trip_days: '',
        cancel_reason_text: '',
        detail_level: prefillSchedule?.section?.education_level || 'ปริญญาตรี ภาคปกติ',
        block1_date: '',
        block2_date: '',
        dept_head_name: state.settings.default_dept_head_name || '',
        vice_dean_name: state.settings.vice_dean_name || 'นางสาวอโณทัย ทิพเนตร',
        status: 'submitted',
        items: firstItems
      };
    }
    navigate('inst-form');
  }

  function renderItemRowHtml(it, idx) {
    const secOpts = state.sections.map((s) => `<option value="${s.section_code}" ${s.section_code === it.section_code ? 'selected' : ''}>${esc(s.section_code)}</option>`).join('');
    const roomOpts = state.rooms.map((r) => `<option value="${r.room_code}" ${r.room_code === it.room_code ? 'selected' : ''}>${esc(r.room_code)}</option>`).join('');
    const mkRoomOpts = state.rooms.map((r) => `<option value="${r.room_code}" ${r.room_code === it.makeup_room_code ? 'selected' : ''}>${esc(r.room_code)}</option>`).join('');
    const courseListOpts = state.courses.map((c) => `<option value="${c.course_name}"></option>`).join('');
    return `
      <tr data-row-idx="${idx}">
        <td>
          <select class="form-control item-field" data-idx="${idx}" data-field="section_code">
            <option value="">เลือก</option>${secOpts}
          </select>
        </td>
        <td>
          <select class="form-control item-field" data-idx="${idx}" data-field="room_code">
            <option value="">เลือก</option>${roomOpts}
          </select>
        </td>
        <td><input class="form-control item-field" data-idx="${idx}" data-field="original_time" value="${esc(it.original_time)}" placeholder="09:00-12:00" /></td>
        <td><input type="number" step="0.5" min="0" class="form-control item-field" data-idx="${idx}" data-field="original_hours" value="${esc(it.original_hours)}" placeholder="3" /></td>
        <td>
          <input list="courseDatalist-${idx}" class="form-control item-field" data-idx="${idx}" data-field="course_name" value="${esc(it.course_name)}" placeholder="เลือก/พิมพ์ชื่อวิชา" />
          <datalist id="courseDatalist-${idx}">${courseListOpts}</datalist>
        </td>
        <td><input class="form-control item-field" data-idx="${idx}" data-field="substitute_name" value="${esc(it.substitute_name)}" placeholder="ชื่ออาจารย์" /></td>
        <td><input class="form-control item-field" data-idx="${idx}" data-field="substitute_signature" value="${esc(it.substitute_signature)}" placeholder="เว้นว่างได้" /></td>
        <td><input type="date" class="form-control item-field" data-idx="${idx}" data-field="makeup_date" value="${esc(it.makeup_date || '')}" /></td>
        <td><input class="form-control item-field" data-idx="${idx}" data-field="makeup_time" value="${esc(it.makeup_time)}" placeholder="16:30-19:30" /></td>
        <td><input type="number" step="0.5" min="0" class="form-control item-field" data-idx="${idx}" data-field="makeup_hours" value="${esc(it.makeup_hours ?? '')}" placeholder="3" /></td>
        <td>
          <select class="form-control item-field" data-idx="${idx}" data-field="makeup_room_code">
            <option value="">เลือก</option>${mkRoomOpts}
          </select>
        </td>
        <td style="text-align:center;">
          <button type="button" class="btn btn-sm btn-danger-outline" data-rm-item="${idx}" title="ลบแถว">&times;</button>
        </td>
      </tr>
    `;
  }

  function renderBlockCard(blockNum, title, dateVal) {
    const rows = state.editingForm.items
      .map((it, idx) => ({ it, idx }))
      .filter((x) => Number(x.it.block_index) === blockNum);

    return `
      <div class="form-block-card">
        <div class="form-block-header">
          <div class="form-block-title">${title}</div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label style="font-size:0.8rem;color:#EED57E;">วันที่งด/ขอแลกสอน:</label>
            <input type="date" class="form-control" style="width:160px;padding:5px 8px;" id="blockDate${blockNum}" value="${esc(dateVal || '')}" />
            <button type="button" class="btn btn-sm btn-outline-gold" data-pick-sch="${blockNum}">+ ดึงจากตารางสอน</button>
            <button type="button" class="btn btn-sm btn-gold" data-add-item="${blockNum}">+ เพิ่มแถว</button>
          </div>
        </div>
        <div class="form-block-body">
          <div class="table-wrap">
            <table class="item-editor-table">
              <thead>
                <tr>
                  <th rowspan="2" style="width:82px;">Sec.</th>
                  <th rowspan="2" style="width:82px;">ห้องเรียน</th>
                  <th rowspan="2" style="width:94px;">เวลาสอน</th>
                  <th rowspan="2" style="width:58px;">ชม.</th>
                  <th rowspan="2" style="min-width:165px;">ชื่อวิชา</th>
                  <th colspan="2" class="group-sub">ผู้สอนแทน/ชดเชย</th>
                  <th colspan="4" class="group-sub">ผู้ขอแลกจะสอน</th>
                  <th rowspan="2" style="width:42px;">ลบ</th>
                </tr>
                <tr>
                  <th style="width:130px;">ชื่อ</th>
                  <th style="width:76px;">ลายเซ็น</th>
                  <th style="width:128px;">วัน/เดือน/ปี</th>
                  <th style="width:94px;">เวลาสอน</th>
                  <th style="width:58px;">ชม.</th>
                  <th style="width:82px;">ห้องเรียน</th>
                </tr>
              </thead>
              <tbody>
                ${rows.length ? rows.map((x) => renderItemRowHtml(x.it, x.idx)).join('') : `<tr><td colspan="12" style="text-align:center;color:#64748B;padding:16px;">ยังไม่มีรายการในช่วงวันที่ ${blockNum} — กดปุ่ม "+ เพิ่มแถว" หรือ "+ ดึงจากตารางสอน"</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  async function renderFormEditor(el) {
    if (!state.editingForm) return openFormEditor(null);
    const fm = state.editingForm;
    setHeader(
      fm.id ? `แก้ไขแบบฟอร์ม ${fm.doc_no || ''}` : 'สร้างแบบฟอร์มขอแลกชั่วโมงสอน / จัดสอนแทน / สอนชดเชย',
      'โครงสร้างตรงตามแบบฟอร์มทางการ คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ มทร.สุวรรณภูมิ',
      `<button class="btn btn-outline" id="backToReqBtn">กลับหน้ารายการ</button>`
    );
    document.getElementById('backToReqBtn').onclick = () => navigate('inst-requests');

    const today = todayIso();
    const isBackward = (fm.block1_date && fm.block1_date < today) || (fm.block2_date && fm.block2_date < today);

    el.innerHTML = `
      <div id="backwardWarning" class="callout danger ${isBackward ? '' : 'hidden'}">
        <div><strong>แจ้งเตือนตามหมายเหตุข้อ 1:</strong> วันที่ที่เลือกเป็นวันที่ผ่านมาแล้ว (ย้อนหลัง) — เอกสารต้องยื่นล่วงหน้าก่อนวันทำการสอน ห้ามทำการแลกชั่วโมงย้อนหลัง</div>
      </div>

      <div class="card card-gold-top">
        <div class="card-header">
          <div class="card-title">ส่วนที่ 1: ข้อมูลผู้ขอและหัวหนังสือราชการ</div>
          ${fm.id ? `<button type="button" class="btn btn-sm btn-outline-gold" id="previewExistingPdf">ดูตัวอย่าง PDF</button>` : ''}
        </div>
        <div class="card-body">
          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label">ภาคการศึกษา <span class="req">*</span></label>
              <select id="fmSemester" class="form-control">
                ${state.semesters.map((s) => `<option value="${s.id}" ${s.id === fm.semester_id ? 'selected' : ''}>${esc(s.term_code)} · ${esc(s.term_name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">วันที่ยื่นเอกสาร <span class="req">*</span></label>
              <input type="date" id="fmDocDate" class="form-control" value="${esc(fm.doc_date || today)}" />
            </div>
            <div class="form-group">
              <label class="form-label">ระดับการศึกษา <span class="req">*</span></label>
              <select id="fmLevel" class="form-control">
                ${LEVELS.map((l) => `<option value="${l}" ${l === fm.education_level ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">เรียน (ผู้รับหนังสือ)</label>
            <input type="text" id="fmRecipient" class="form-control" value="${esc(fm.recipient_title || '')}" />
          </div>

          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label">คำนำหน้า</label>
              <input type="text" id="fmPrefix" class="form-control" value="${esc(fm.requester_prefix || '')}" placeholder="นาย/นาง/นางสาว/ผศ.ดร." />
            </div>
            <div class="form-group" style="grid-column:span 2;">
              <label class="form-label">ชื่อ-นามสกุล ผู้ขอ <span class="req">*</span></label>
              <input type="text" id="fmReqName" class="form-control" value="${esc(fm.requester_name || '')}" />
            </div>
          </div>

          <label class="form-label">มีความประสงค์ขออนุญาต <span class="req">*</span></label>
          <div class="radio-card-grid">
            <label class="radio-card ${fm.request_type === 'substitute' ? 'selected' : ''}">
              <input type="radio" name="reqType" value="substitute" ${fm.request_type === 'substitute' ? 'checked' : ''} />
              <div>
                <div class="rc-title">จัดสอนแทน</div>
                <div class="rc-desc">เนื่องจากลาหยุดราชการ (ต้องเป็นหัวหน้าสาขาวิชาเป็นผู้เขียน)</div>
              </div>
            </label>
            <label class="radio-card ${fm.request_type === 'official_trip' ? 'selected' : ''}">
              <input type="radio" name="reqType" value="official_trip" ${fm.request_type === 'official_trip' ? 'checked' : ''} />
              <div>
                <div class="rc-title">แลกชั่วโมง/ชดเชย (ไปราชการ)</div>
                <div class="rc-desc">ระบุเรื่อง สถานที่ จำนวนวัน และแนบหลักฐาน</div>
              </div>
            </label>
            <label class="radio-card ${fm.request_type === 'cancel_reason' ? 'selected' : ''}">
              <input type="radio" name="reqType" value="cancel_reason" ${fm.request_type === 'cancel_reason' ? 'checked' : ''} />
              <div>
                <div class="rc-title">งดสอนเหตุจำเป็น (ภาคสมทบ)</div>
                <div class="rc-desc">ไม่สามารถแลกชั่วโมงสอนได้ตามตารางสอน ป.ตรี ภาคสมทบ</div>
              </div>
            </label>
          </div>

          <div id="reasonSubstituteBox" class="reason-box ${fm.request_type === 'substitute' ? '' : 'hidden'}">
            <div class="form-row">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">จัดสอนแทนเนื่องจาก นาย/นาง/นางสาว (ผู้ลา)</label>
                <input id="fmLeavePerson" class="form-control" value="${esc(fm.leave_person_name || '')}" placeholder="ชื่อ-นามสกุล อาจารย์ที่ลาหยุดราชการ" />
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">ลาหยุดราชการจำนวน (วัน)</label>
                <input id="fmLeaveDays" type="number" step="0.5" min="0.5" class="form-control" value="${esc(fm.leave_days ?? '')}" placeholder="เช่น 1" />
              </div>
            </div>
          </div>

          <div id="reasonTripBox" class="reason-box ${fm.request_type === 'official_trip' ? '' : 'hidden'}">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">เรื่องที่ไปราชการ</label>
                <input id="fmTripTopic" class="form-control" value="${esc(fm.trip_topic || '')}" placeholder="ระบุชื่อโครงการ/ประชุม/อบรม" />
              </div>
              <div class="form-group">
                <label class="form-label">หลักฐานที่แนบ</label>
                <input id="fmTripEvidence" class="form-control" value="${esc(fm.trip_evidence_note || '')}" placeholder="เช่น แนบหนังสือเชิญ / คำสั่งไปราชการ" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">สถานที่</label>
                <input id="fmTripLocation" class="form-control" value="${esc(fm.trip_location || '')}" placeholder="สถานที่ไปราชการ" />
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">จำนวน (วัน)</label>
                <input id="fmTripDays" type="number" step="0.5" min="0.5" class="form-control" value="${esc(fm.trip_days ?? '')}" placeholder="เช่น 2" />
              </div>
            </div>
          </div>

          <div id="reasonCancelBox" class="reason-box ${fm.request_type === 'cancel_reason' ? '' : 'hidden'}">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">ระบุเหตุจำเป็น (ที่ไม่สามารถแลกชั่วโมงสอนได้ตามกำหนดในตารางสอนปริญญาตรีภาคสมทบ)</label>
              <textarea id="fmCancelReason" class="form-control" rows="2" placeholder="ระบุเหตุผลความจำเป็น...">${esc(fm.cancel_reason_text || '')}</textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="card card-navy-top">
        <div class="card-header">
          <div class="card-title">ส่วนที่ 2: รายละเอียดตารางแลกชั่วโมงสอน / จัดสอนแทน / สอนชดเชย</div>
          <div style="display:flex;align-items:center;gap:8px;">
            <label style="font-size:0.82rem;font-weight:600;">รายละเอียดระดับ:</label>
            <select id="fmDetailLevel" class="form-control" style="width:190px;padding:6px 10px;">
              ${LEVELS.map((l) => `<option value="${l}" ${l === (fm.detail_level || fm.education_level) ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="card-body">
          ${renderBlockCard(1, 'ตารางวันที่ 1 (Block 1)', fm.block1_date)}
          ${renderBlockCard(2, 'ตารางวันที่ 2 (Block 2 — ถ้ามี)', fm.block2_date)}

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ชื่อหัวหน้าสาขาวิชา (สำหรับแสดงบนใบคำขอ)</label>
              <input id="fmDeptHead" class="form-control" value="${esc(fm.dept_head_name || '')}" />
            </div>
            <div class="form-group">
              <label class="form-label">ชื่อรองคณบดีผู้ลงนาม</label>
              <input id="fmViceDean" class="form-control" value="${esc(fm.vice_dean_name || state.settings.vice_dean_name || 'นางสาวอโณทัย ทิพเนตร')}" />
            </div>
          </div>

          <div class="notes-box">
            <strong>หมายเหตุ (ตามแบบฟอร์มต้นฉบับ):</strong>
            <ol>
              <li>การแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ต้องยื่นล่วงหน้าก่อนวันทำการสอน ห้ามทำการแลกชั่วโมงย้อนหลัง</li>
              <li>หากมีการแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ควรได้รับการอนุญาตก่อนวันทำการสอน</li>
              <li>กรณีมีการจัดสอนแทนต้องเป็นหัวหน้าสาขาวิชาเป็นผู้เขียนจัดสอนแทนเท่านั้น</li>
              <li>กรณีไปราชการ หรือวันหยุดนักขัตฤกษ์ ต้องยื่นเอกสารการแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ก่อนล่วงหน้า</li>
            </ol>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:20px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline" id="btnPreviewDraftPdf">ดูตัวอย่าง PDF ก่อนบันทึก</button>
            <button type="button" class="btn btn-outline-gold" id="btnSaveDraft">บันทึกฉบับร่าง</button>
            <button type="button" class="btn btn-gold" id="btnSubmitForm">บันทึกและส่งแบบฟอร์ม</button>
          </div>
        </div>
      </div>
    `;

    // Sync header inputs back to state.editingForm
    const syncHeader = () => {
      fm.semester_id = document.getElementById('fmSemester').value;
      fm.doc_date = document.getElementById('fmDocDate').value;
      fm.education_level = document.getElementById('fmLevel').value;
      fm.detail_level = document.getElementById('fmDetailLevel').value;
      fm.recipient_title = document.getElementById('fmRecipient').value;
      fm.requester_prefix = document.getElementById('fmPrefix').value;
      fm.requester_name = document.getElementById('fmReqName').value;
      fm.leave_person_name = document.getElementById('fmLeavePerson').value;
      fm.leave_days = document.getElementById('fmLeaveDays').value;
      fm.trip_topic = document.getElementById('fmTripTopic').value;
      fm.trip_evidence_note = document.getElementById('fmTripEvidence').value;
      fm.trip_location = document.getElementById('fmTripLocation').value;
      fm.trip_days = document.getElementById('fmTripDays').value;
      fm.cancel_reason_text = document.getElementById('fmCancelReason').value;
      fm.block1_date = document.getElementById('blockDate1')?.value || '';
      fm.block2_date = document.getElementById('blockDate2')?.value || '';
      fm.dept_head_name = document.getElementById('fmDeptHead').value;
      fm.vice_dean_name = document.getElementById('fmViceDean').value;
    };

    ['blockDate1', 'blockDate2'].forEach((id) => {
      const inp = document.getElementById(id);
      if (inp) inp.onchange = () => {
        syncHeader();
        const warn = (fm.block1_date && fm.block1_date < today) || (fm.block2_date && fm.block2_date < today);
        document.getElementById('backwardWarning').classList.toggle('hidden', !warn);
      };
    });

    el.querySelectorAll('input[name="reqType"]').forEach((r) => {
      r.onchange = () => {
        syncHeader();
        fm.request_type = r.value;
        el.querySelectorAll('.radio-card').forEach((c) => c.classList.remove('selected'));
        r.closest('.radio-card').classList.add('selected');
        document.getElementById('reasonSubstituteBox').classList.toggle('hidden', r.value !== 'substitute');
        document.getElementById('reasonTripBox').classList.toggle('hidden', r.value !== 'official_trip');
        document.getElementById('reasonCancelBox').classList.toggle('hidden', r.value !== 'cancel_reason');
      };
    });

    el.querySelectorAll('.item-field').forEach((inp) => {
      inp.oninput = inp.onchange = () => {
        const idx = Number(inp.dataset.idx);
        const field = inp.dataset.field;
        if (!fm.items[idx]) return;
        fm.items[idx][field] = inp.value;
        // จับคู่ id ฐานข้อมูลอัตโนมัติ
        if (field === 'section_code') {
          const s = state.sections.find((x) => x.section_code === inp.value);
          fm.items[idx].section_id = s ? s.id : '';
        } else if (field === 'room_code') {
          const rm = state.rooms.find((x) => x.room_code === inp.value);
          fm.items[idx].room_id = rm ? rm.id : '';
        } else if (field === 'makeup_room_code') {
          const rm = state.rooms.find((x) => x.room_code === inp.value);
          fm.items[idx].makeup_room_id = rm ? rm.id : '';
        } else if (field === 'course_name') {
          const c = state.courses.find((x) => x.course_name === inp.value);
          fm.items[idx].course_id = c ? c.id : '';
        }
      };
    });

    el.querySelectorAll('[data-add-item]').forEach((btn) => {
      btn.onclick = () => {
        syncHeader();
        fm.items.push(createEmptyItem(Number(btn.dataset.addItem)));
        renderFormEditor(el);
      };
    });

    el.querySelectorAll('[data-rm-item]').forEach((btn) => {
      btn.onclick = () => {
        syncHeader();
        fm.items.splice(Number(btn.dataset.rmItem), 1);
        renderFormEditor(el);
      };
    });

    el.querySelectorAll('[data-pick-sch]').forEach((btn) => {
      btn.onclick = async () => {
        syncHeader();
        const blockNum = Number(btn.dataset.pickSch);
        const mySchedules = await API.get(`/api/schedules?semester_id=${encodeURIComponent(fm.semester_id || '')}`);
        openModal({
          title: 'เลือกคาบสอนจากตารางสอนของฉัน',
          bodyHtml: mySchedules.length ? `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${mySchedules.map((s) => `
                <button type="button" class="demo-quick-btn" data-choose-sch="${s.id}" style="padding:12px 14px;">
                  <strong>วัน${DAY_NAMES[s.day_of_week]} ${esc(s.start_time)}-${esc(s.end_time)} · ${esc(s.course?.course_code || '')} ${esc(s.course?.course_name || '')}</strong>
                  <span>Sec. ${esc(s.section?.section_code || '-')} · ห้อง ${esc(s.room?.room_code || '-')} · ${esc(s.hours)} ชม.</span>
                </button>
              `).join('')}
            </div>
          ` : '<div class="empty-state">ไม่พบคาบสอนในภาคการศึกษานี้</div>',
          footerHtml: `<button class="btn btn-outline" data-close-modal="genericModal">ปิด</button>`
        });
        document.querySelectorAll('[data-choose-sch]').forEach((cb) => {
          cb.onclick = () => {
            const s = mySchedules.find((x) => x.id === cb.dataset.chooseSch);
            fm.items.push({
              block_index: blockNum,
              section_id: s.section_id || '',
              section_code: s.section?.section_code || '',
              room_id: s.room_id || '',
              room_code: s.room?.room_code || '',
              original_time: `${s.start_time}-${s.end_time}`,
              original_hours: s.hours || 3,
              course_id: s.course_id || '',
              course_name: s.course?.course_name || '',
              substitute_name: formatFullName(state.user),
              substitute_signature: '',
              makeup_date: '',
              makeup_time: `${s.start_time}-${s.end_time}`,
              makeup_hours: s.hours || 3,
              makeup_room_id: s.room_id || '',
              makeup_room_code: s.room?.room_code || ''
            });
            closeModal();
            renderFormEditor(el);
          };
        });
      };
    });

    const previewBtn = document.getElementById('previewExistingPdf');
    if (previewBtn) previewBtn.onclick = () => openRequestPdf(fm.id);

    document.getElementById('btnPreviewDraftPdf').onclick = () => {
      syncHeader();
      state.currentPdfRequest = fm;
      document.getElementById('pdfModalTitle').textContent = `ตัวอย่างเอกสาร A4 ${fm.doc_no || '(ยังไม่บันทึก)'}`;
      document.getElementById('pdfPreviewStage').innerHTML = PdfExport.buildOfficialFormHtml(fm, state.settings);
      document.getElementById('pdfModal').classList.remove('hidden');
    };

    const submitForm = async (status) => {
      syncHeader();
      if (!fm.semester_id) return showToast('กรุณาเลือกภาคการศึกษา', 'error');
      if (!fm.requester_name.trim()) return showToast('กรุณากรอกชื่อ-นามสกุลผู้ขอ', 'error');
      const payload = { ...fm, status };
      try {
        let saved;
        if (fm.id) saved = await API.put(`/api/requests/${fm.id}`, payload);
        else saved = await API.post('/api/requests', payload);
        state.editingForm = saved;
        showToast(status === 'draft' ? 'บันทึกฉบับร่างเรียบร้อยแล้ว' : 'บันทึกและส่งแบบฟอร์มเรียบร้อยแล้ว', 'success');
        navigate('inst-requests');
      } catch (err) { showToast(err.message, 'error'); }
    };

    document.getElementById('btnSaveDraft').onclick = () => submitForm('draft');
    document.getElementById('btnSubmitForm').onclick = () => submitForm('submitted');
  }

  // ============================================================================
  // INSTRUCTOR: 4. WEEKLY TEACHING SCHEDULE
  // ============================================================================
  async function renderInstSchedule(el) {
    if (!state.scheduleSemesterId && activeSemester()) state.scheduleSemesterId = activeSemester().id;
    const list = await API.get(`/api/schedules?semester_id=${encodeURIComponent(state.scheduleSemesterId || '')}`);
    state.schedules = list;
    const semLabel = semesterName(state.scheduleSemesterId);

    setHeader(
      'ตารางสอนของฉันประจำสัปดาห์',
      `ภาคการศึกษา ${semLabel} — คลิกที่คาบสอนเพื่อสร้างใบขอสอนชดเชยอัตโนมัติ`,
      `<button class="btn btn-outline-gold" id="printSchBtn">พิมพ์ตารางสอน</button>`
    );

    const hoursAxis = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
    const gridRowsHtml = [1, 2, 3, 4, 5, 6, 7].map((day) => {
      const dayClasses = list.filter((s) => Number(s.day_of_week) === day)
        .sort((a, b) => timeToHour(a.start_time) - timeToHour(b.start_time));
      let cells = '';
      let h = hoursAxis[0];
      const maxH = hoursAxis[hoursAxis.length - 1] + 1;
      while (h < maxH) {
        const match = dayClasses.find((c) => Math.floor(timeToHour(c.start_time)) === h);
        if (match) {
          const endH = Math.min(maxH, Math.ceil(timeToHour(match.end_time)));
          const span = Math.max(1, endH - h);
          cells += `
            <td colspan="${span}">
              <div class="class-block ${day >= 6 ? 'weekend-class' : ''}" data-sch-id="${match.id}" title="คลิกเพื่อสร้างใบขอสอนชดเชยจากคาบนี้">
                <div class="cb-code">${esc(match.course?.course_code || '')} · ${esc(match.start_time)}-${esc(match.end_time)}</div>
                <div class="cb-name">${esc(match.course?.course_name || '')}</div>
                <div class="cb-meta">Sec. ${esc(match.section?.section_code || '-')} | ห้อง ${esc(match.room?.room_code || '-')}</div>
              </div>
            </td>
          `;
          h += span;
        } else {
          cells += `<td></td>`;
          h += 1;
        }
      }
      return `<tr><td class="day-label ${day >= 6 ? 'weekend' : ''}">วัน${DAY_NAMES[day]}</td>${cells}</tr>`;
    }).join('');

    const totalHours = list.reduce((a, s) => a + (Number(s.hours) || 0), 0);

    el.innerHTML = `
      <div class="card card-gold-top">
        <div class="card-header">
          <div class="card-title">ตารางสอน (จันทร์ – อาทิตย์ · 08:00 – 21:00 น.)</div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="badge badge-gold">รวม ${totalHours} ชม./สัปดาห์</span>
            <select id="instSchSem" class="form-control" style="width:240px;padding:6px 10px;">
              ${state.semesters.map((s) => `<option value="${s.id}" ${s.id === state.scheduleSemesterId ? 'selected' : ''}>${esc(s.term_code)} · ${esc(s.term_name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="card-body">
          <div class="callout">
            <div><strong>คำแนะนำ:</strong> สามารถคลิกที่กล่องรายวิชาในตาราง เพื่อนำรหัสวิชา Sec. ห้องเรียน และเวลาสอนไปกรอกใน <strong>แบบฟอร์มขอสอนชดเชย</strong> ได้ทันที (สีทอง = ภาคสมทบวันเสาร์-อาทิตย์)</div>
          </div>
          <div class="schedule-grid-wrap" id="scheduleGridExport">
            <table class="schedule-table">
              <thead>
                <tr>
                  <th class="day-col">วัน / เวลา</th>
                  ${hoursAxis.map((hr) => `<th>${String(hr).padStart(2, '0')}:00</th>`).join('')}
                </tr>
              </thead>
              <tbody>${gridRowsHtml}</tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">รายการคาบสอนทั้งหมด (${list.length} คาบ)</div></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>วัน</th><th>เวลา</th><th>รายวิชา</th><th>Sec. / ระดับ</th><th>ห้องเรียน</th><th>ชม.</th><th>ดำเนินการ</th></tr>
            </thead>
            <tbody>
              ${list.length ? list.map((s) => `
                <tr>
                  <td><span class="badge ${s.day_of_week >= 6 ? 'badge-gold' : 'badge-navy'}">วัน${DAY_NAMES[s.day_of_week]}</span></td>
                  <td><strong>${esc(s.start_time)}-${esc(s.end_time)}</strong></td>
                  <td>${esc(s.course ? `${s.course.course_code} ${s.course.course_name}` : '-')}</td>
                  <td>${esc(s.section ? `${s.section.section_code} (${s.section.education_level})` : '-')}</td>
                  <td>${esc(s.room ? `${s.room.room_code}` : '-')}</td>
                  <td>${esc(s.hours)} ชม.</td>
                  <td><button class="btn btn-sm btn-gold" data-sch-id="${s.id}">ขอสอนชดเชยคาบนี้</button></td>
                </tr>
              `).join('') : '<tr><td colspan="7" class="empty-state">ยังไม่มีตารางสอนในภาคการศึกษานี้</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('instSchSem').onchange = (e) => { state.scheduleSemesterId = e.target.value; renderInstSchedule(el); };
    el.querySelectorAll('[data-sch-id]').forEach((node) => {
      node.onclick = () => {
        const sch = list.find((x) => x.id === node.dataset.schId);
        if (sch) openFormEditor(null, sch);
      };
    });
    document.getElementById('printSchBtn').onclick = () => {
      const gridHtml = `
        <div class="report-print-sheet">
          <div class="report-print-header">
            <h2>ตารางสอนประจำสัปดาห์ — ${esc(formatFullName(state.user))}</h2>
            <p>${esc(state.settings.faculty_name || '')} ${esc(state.settings.university_name || '')} | ${esc(semLabel)}</p>
          </div>
          ${document.getElementById('scheduleGridExport').innerHTML}
        </div>
      `;
      PdfExport.printHtml(gridHtml, 'landscape');
    };
  }

  // ============================================================================
  // EVENT BINDINGS & INIT
  // ============================================================================
  document.addEventListener('DOMContentLoaded', async () => {
    const health = await API.init();
    updateConnectionUI(health);

    // Auth Tabs & Switch Links
    document.getElementById('tabLoginBtn').addEventListener('click', () => setAuthTab('login', true));
    document.getElementById('tabRegisterBtn').addEventListener('click', () => setAuthTab('register', true));
    document.getElementById('switchToRegisterBtn').addEventListener('click', () => setAuthTab('register', true));
    document.getElementById('switchToLoginBtn').addEventListener('click', () => setAuthTab('login', true));

    // Toggle Password Visibility
    document.querySelectorAll('.password-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePassword);
        if (!input) return;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        const eyeOn = btn.querySelector('.icon-eye');
        const eyeOff = btn.querySelector('.icon-eye-off');
        if (eyeOn) eyeOn.classList.toggle('hidden', !showing);
        if (eyeOff) eyeOff.classList.toggle('hidden', showing);
      });
    });

    // Quick-fill buttons on Login
    document.querySelectorAll('.demo-quick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setAuthTab('login', false);
        document.getElementById('loginUsername').value = btn.dataset.user;
        document.getElementById('loginPassword').value = btn.dataset.pass;
      });
    });

    // Login Form
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('loginError');
      errBox.classList.add('hidden');
      const btn = document.getElementById('loginSubmitBtn');
      btn.disabled = true;
      btn.textContent = 'กำลังเข้าสู่ระบบ...';
      try {
        const res = await API.post('/api/auth/login', {
          username: document.getElementById('loginUsername').value.trim(),
          password: document.getElementById('loginPassword').value
        });
        API.setToken(res.token);
        document.getElementById('loginPassword').value = '';
        showToast(`เข้าสู่ระบบสำเร็จ ยินดีต้อนรับ ${formatFullName(res.user)}`, 'success');
        await enterApp(res.user);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.textContent = 'เข้าสู่ระบบ';
      }
    });

    // Register Form (Instructor Self-Registration)
    document.getElementById('registerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('registerError');
      const showRegErr = (msg) => {
        errBox.textContent = msg;
        errBox.classList.remove('hidden');
      };
      errBox.classList.add('hidden');

      const titlePrefix = document.getElementById('regTitlePrefix').value.trim() || 'นาย';
      const fullName = document.getElementById('regFullName').value.trim();
      const username = document.getElementById('regUsername').value.trim().toLowerCase();
      const phone = document.getElementById('regPhone').value.trim();
      const department = document.getElementById('regDepartment').value.trim() || 'สาขาวิชาระบบสารสนเทศ';
      const positionTitle = document.getElementById('regPositionTitle').value.trim() || 'อาจารย์ประจำสาขา';
      const email = document.getElementById('regEmail').value.trim().toLowerCase();
      const password = document.getElementById('regPassword').value;
      const confirmPassword = document.getElementById('regConfirmPassword').value;

      if (!fullName || !username || !password || !confirmPassword) {
        showRegErr('กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบถ้วน');
        return;
      }
      if (fullName.length < 2 || fullName.length > 120) {
        showRegErr('กรุณากรอกชื่อ-นามสกุลให้ถูกต้อง (2–120 ตัวอักษร)');
        return;
      }
      if (!/^[a-z0-9._-]{4,32}$/.test(username)) {
        showRegErr('ชื่อผู้ใช้ต้องยาว 4–32 ตัวอักษร และใช้ได้เฉพาะภาษาอังกฤษ (a-z), ตัวเลข (0-9), จุด (.), ขีดกลาง (-) หรือขีดล่าง (_)');
        return;
      }
      if (phone && !/^[0-9+\-\s()]{8,25}$/.test(phone)) {
        showRegErr('รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง');
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showRegErr('รูปแบบอีเมลไม่ถูกต้อง');
        return;
      }
      if (password.length < 6 || password.length > 128) {
        showRegErr('รหัสผ่านต้องมีความยาว 6–128 ตัวอักษร');
        return;
      }
      if (password !== confirmPassword) {
        showRegErr('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
        return;
      }

      const btn = document.getElementById('registerSubmitBtn');
      btn.disabled = true;
      btn.textContent = 'กำลังสมัครสมาชิก...';
      try {
        const res = await API.post('/api/auth/register', {
          title_prefix: titlePrefix,
          full_name: fullName,
          username,
          phone,
          department,
          position_title: positionTitle,
          email,
          password,
          confirm_password: confirmPassword
        });
        API.setToken(res.token);
        document.getElementById('registerForm').reset();
        document.getElementById('regDepartment').value = 'สาขาวิชาระบบสารสนเทศ';
        document.getElementById('regPositionTitle').value = 'อาจารย์ประจำสาขา';
        showToast(`สมัครสมาชิกสำเร็จ ยินดีต้อนรับ ${formatFullName(res.user)}`, 'success');
        await enterApp(res.user);
      } catch (err) {
        showRegErr(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'สมัครสมาชิกและเข้าสู่ระบบ';
      }
    });

    // Logout
    document.getElementById('logoutBtn').onclick = () => {
      API.clearSession();
      state.user = null;
      document.getElementById('loginPassword').value = '';
      document.querySelectorAll('.password-field input').forEach((inp) => { inp.type = 'password'; });
      document.querySelectorAll('.password-toggle-btn .icon-eye').forEach((el) => el.classList.remove('hidden'));
      document.querySelectorAll('.password-toggle-btn .icon-eye-off').forEach((el) => el.classList.add('hidden'));
      showLogin('login');
      showToast('ออกจากระบบเรียบร้อยแล้ว');
    };

    // Reset Demo Data
    document.getElementById('resetDemoBtn').onclick = () => {
      if (!confirm('ต้องการรีเซ็ตข้อมูลตัวอย่างกลับเป็นค่าเริ่มต้นหรือไม่?')) return;
      API.resetDemoData();
      showToast('รีเซ็ตข้อมูลตัวอย่างแล้ว', 'success');
      if (state.user) enterApp(state.user);
    };

    // Mobile Sidebar
    document.getElementById('menuToggleBtn').onclick = () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebarOverlay').classList.toggle('open');
    };
    document.getElementById('sidebarOverlay').onclick = () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebarOverlay').classList.remove('open');
    };

    // Close Modals
    document.addEventListener('click', (e) => {
      const closeId = e.target.getAttribute && e.target.getAttribute('data-close-modal');
      if (closeId) closeModal(closeId);
      if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
        e.target.classList.add('hidden');
      }
    });

    // PDF Modal Buttons
    document.getElementById('btnPrintPdfVector').onclick = () => {
      if (!state.currentPdfRequest) return;
      const html = PdfExport.buildOfficialFormHtml(state.currentPdfRequest, state.settings);
      PdfExport.printHtml(html, 'portrait');
    };
    document.getElementById('btnDownloadPdfDirect').onclick = async () => {
      if (!state.currentPdfRequest) return;
      const btn = document.getElementById('btnDownloadPdfDirect');
      btn.disabled = true;
      btn.textContent = 'กำลังสร้าง PDF...';
      try {
        const fname = `${state.currentPdfRequest.doc_no || 'makeup-form'}.pdf`;
        await PdfExport.downloadPdfDirect('officialA4Sheet', fname, 'portrait');
        showToast(`ดาวน์โหลดไฟล์ ${fname} เรียบร้อยแล้ว`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'ดาวน์โหลดไฟล์ .PDF ทันที';
      }
    };

    // Auto-restore session if token exists
    if (API.getToken()) {
      try {
        const me = await API.get('/api/auth/me');
        if (me && me.user) {
          await enterApp(me.user);
          return;
        }
      } catch (e) {
        API.clearSession();
      }
    }
    showLogin(window.location.hash === '#register' ? 'register' : 'login');
  });
})();
