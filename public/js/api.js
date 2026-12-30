/* API Client — รองรับทั้ง Supabase Backend จริง (Node.js/Vercel) และโหมดตัวอย่างข้อมูล (localStorage) */
(function () {
  const DEMO_KEY = 'rmutsb_makeup_demo_db_v1';
  const TOKEN_KEY = 'rmutsb_makeup_token';
  const DEMO_USER_KEY = 'rmutsb_makeup_demo_user';

  let mode = 'demo'; // 'supabase' | 'demo'

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadDemoDb() {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    const seed = clone(window.DEFAULT_DEMO_DB);
    saveDemoDb(seed);
    return seed;
  }

  function saveDemoDb(db) {
    localStorage.setItem(DEMO_KEY, JSON.stringify(db));
  }

  function genId(prefix) {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  function enrichSchedule(db, s) {
    return {
      ...s,
      semester: db.semesters.find((x) => x.id === s.semester_id) || null,
      instructor: db.users.find((x) => x.id === s.instructor_id) || null,
      course: db.courses.find((x) => x.id === s.course_id) || null,
      section: db.sections.find((x) => x.id === s.section_id) || null,
      room: db.rooms.find((x) => x.id === s.room_id) || null
    };
  }

  function enrichRequest(db, r) {
    const items = [...(r.items || [])].sort(
      (a, b) => (a.block_index - b.block_index) || ((a.sort_order || 0) - (b.sort_order || 0))
    );
    return {
      ...r,
      semester: db.semesters.find((x) => x.id === r.semester_id) || null,
      requester: db.users.find((x) => x.id === r.requester_id) || null,
      items
    };
  }

  function getDemoUser() {
    try {
      const raw = localStorage.getItem(DEMO_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function stripDemoPass(u) {
    if (!u) return null;
    const { demo_pass, ...safe } = u;
    return safe;
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  async function init() {
    if (window.location.protocol === 'file:') {
      mode = 'demo';
      return { mode, message: 'เปิดไฟล์โดยตรง (โหมดตัวอย่างข้อมูล)' };
    }
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.mode === 'supabase') {
        mode = 'supabase';
        return { mode, message: data.message };
      }
      mode = 'demo';
      return { mode, message: data.message || 'ยังไม่ตั้งค่า Supabase — ใช้โหมดตัวอย่างชั่วคราว' };
    } catch (err) {
      mode = 'demo';
      return { mode, message: 'ไม่พบเซิร์ฟเวอร์ Node.js — ใช้โหมดตัวอย่างชั่วคราว' };
    }
  }

  async function http(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(path, { ...options, headers });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
    if (!res.ok) {
      throw new Error((json && json.error) || `เกิดข้อผิดพลาด (${res.status})`);
    }
    return json;
  }

  // Router สำหรับ Demo Mode (LocalStorage)
  async function demoRequest(method, path, body) {
    const db = loadDemoDb();
    const url = new URL(path, 'http://local.demo');
    const p = url.pathname;
    const sp = url.searchParams;
    const currentUser = getDemoUser();

    // Auth
    if (method === 'POST' && p === '/api/auth/login') {
      const inputUser = String(body.username || '').trim();
      const inputLower = inputUser.toLowerCase();
      const user = db.users.find(
        (u) => (u.username === inputUser || u.username.toLowerCase() === inputLower) &&
          (u.demo_pass === body.password || body.password === 'demo') &&
          u.is_active !== false
      );
      if (!user) throw new Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      const safe = stripDemoPass(user);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(safe));
      localStorage.setItem(TOKEN_KEY, `demo-${safe.id}`);
      return { token: `demo-${safe.id}`, user: safe };
    }
    if (method === 'POST' && p === '/api/auth/register') {
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const confirmPassword = body.confirm_password !== undefined ? String(body.confirm_password) : null;
      const titlePrefix = String(body.title_prefix || 'นาย').trim() || 'นาย';
      const fullName = String(body.full_name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const department = String(body.department || 'สาขาวิชาระบบสารสนเทศ').trim() || 'สาขาวิชาระบบสารสนเทศ';
      const positionTitle = String(body.position_title || 'อาจารย์ประจำสาขา').trim() || 'อาจารย์ประจำสาขา';
      const phone = String(body.phone || '').trim();

      if (!username || !password || !fullName) {
        throw new Error('กรุณากรอกชื่อผู้ใช้ รหัสผ่าน และชื่อ-นามสกุลให้ครบถ้วน');
      }
      if (!/^[a-z0-9._-]{4,32}$/.test(username)) {
        throw new Error('ชื่อผู้ใช้ต้องยาว 4–32 ตัวอักษร และใช้ได้เฉพาะภาษาอังกฤษ (a-z), ตัวเลข (0-9), จุด (.), ขีดกลาง (-) หรือขีดล่าง (_)');
      }
      if (fullName.length < 2 || fullName.length > 120) {
        throw new Error('กรุณากรอกชื่อ-นามสกุลให้ถูกต้อง (2–120 ตัวอักษร)');
      }
      if (password.length < 6 || password.length > 128) {
        throw new Error('รหัสผ่านต้องมีความยาว 6–128 ตัวอักษร');
      }
      if (confirmPassword !== null && password !== confirmPassword) {
        throw new Error('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('รูปแบบอีเมลไม่ถูกต้อง');
      }
      if (phone && !/^[0-9+\-\s()]{8,25}$/.test(phone)) {
        throw new Error('รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง');
      }
      if (db.users.some((u) => String(u.username || '').toLowerCase() === username)) {
        throw new Error('ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาเลือกชื่ออื่น');
      }
      if (email && db.users.some((u) => u.email && String(u.email).toLowerCase() === email)) {
        throw new Error('อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว');
      }

      const created = {
        id: genId('usr'),
        username,
        demo_pass: password,
        title_prefix: titlePrefix.slice(0, 30),
        full_name: fullName,
        email: email || '',
        department: department.slice(0, 120),
        position_title: positionTitle.slice(0, 100),
        role: 'instructor',
        phone: phone || '',
        is_active: true,
        created_at: new Date().toISOString()
      };
      db.users.push(created);
      saveDemoDb(db);
      const safe = stripDemoPass(created);
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(safe));
      localStorage.setItem(TOKEN_KEY, `demo-${safe.id}`);
      return { token: `demo-${safe.id}`, user: safe };
    }
    if (method === 'GET' && p === '/api/auth/me') {
      if (!currentUser) throw new Error('กรุณาเข้าสู่ระบบ');
      const found = db.users.find((u) => u.id === currentUser.id);
      if (!found) throw new Error('ไม่พบบัญชีผู้ใช้');
      return { user: stripDemoPass(found) };
    }

    // Settings
    if (p === '/api/settings') {
      if (method === 'GET') return clone(db.settings);
      if (method === 'PUT') {
        db.settings = { ...db.settings, ...body, id: 1 };
        saveDemoDb(db);
        return clone(db.settings);
      }
    }

    // Semesters
    if (p === '/api/semesters' && method === 'GET') {
      return [...db.semesters].sort((a, b) => (b.academic_year - a.academic_year) || (b.term_number - a.term_number));
    }
    if (p === '/api/semesters' && method === 'POST') {
      if (body.is_active) db.semesters.forEach((s) => { s.is_active = false; });
      const created = { id: genId('sem'), ...body, is_active: Boolean(body.is_active) };
      db.semesters.push(created);
      saveDemoDb(db);
      return created;
    }
    if (p.startsWith('/api/semesters/')) {
      const id = p.split('/')[3];
      if (method === 'PUT') {
        if (body.is_active) db.semesters.forEach((s) => { s.is_active = false; });
        const idx = db.semesters.findIndex((s) => s.id === id);
        if (idx < 0) throw new Error('ไม่พบภาคการศึกษา');
        db.semesters[idx] = { ...db.semesters[idx], ...body, id };
        saveDemoDb(db);
        return db.semesters[idx];
      }
      if (method === 'DELETE') {
        db.semesters = db.semesters.filter((s) => s.id !== id);
        saveDemoDb(db);
        return { deleted: true };
      }
    }

    // Generic CRUD helper for courses / rooms / sections
    const collections = {
      '/api/courses': { key: 'courses', prefix: 'crs', unique: 'course_code' },
      '/api/rooms': { key: 'rooms', prefix: 'rm', unique: 'room_code' },
      '/api/sections': { key: 'sections', prefix: 'sec', unique: 'section_code' }
    };
    for (const [base, meta] of Object.entries(collections)) {
      if (p === base && method === 'GET') {
        let rows = [...db[meta.key]];
        const q = (sp.get('q') || '').toLowerCase().trim();
        const level = sp.get('level') || '';
        if (level && meta.key === 'sections') rows = rows.filter((x) => x.education_level === level);
        if (q) rows = rows.filter((x) => JSON.stringify(x).toLowerCase().includes(q));
        return rows.sort((a, b) => String(a[meta.unique]).localeCompare(String(b[meta.unique])));
      }
      if (p === base && method === 'POST') {
        if (db[meta.key].some((x) => x[meta.unique] === body[meta.unique])) {
          throw new Error('ข้อมูลรหัสนี้มีอยู่ในระบบแล้ว');
        }
        const created = { id: genId(meta.prefix), is_active: true, ...body };
        db[meta.key].push(created);
        saveDemoDb(db);
        return created;
      }
      if (p.startsWith(`${base}/`)) {
        const id = p.split('/')[3];
        if (method === 'PUT') {
          const idx = db[meta.key].findIndex((x) => x.id === id);
          if (idx < 0) throw new Error('ไม่พบข้อมูล');
          db[meta.key][idx] = { ...db[meta.key][idx], ...body, id };
          saveDemoDb(db);
          return db[meta.key][idx];
        }
        if (method === 'DELETE') {
          db[meta.key] = db[meta.key].filter((x) => x.id !== id);
          saveDemoDb(db);
          return { deleted: true };
        }
      }
    }

    // Users
    if (p === '/api/users' && method === 'GET') {
      return db.users.map(stripDemoPass);
    }
    if (p === '/api/users' && method === 'POST') {
      if (db.users.some((u) => u.username === body.username)) {
        throw new Error('ชื่อผู้ใช้นี้มีอยู่แล้ว');
      }
      const created = {
        id: genId('usr'),
        username: body.username,
        demo_pass: body.password || 'teacher1234',
        title_prefix: body.title_prefix || 'นาย',
        full_name: body.full_name,
        email: body.email || '',
        department: body.department || '',
        position_title: body.position_title || 'อาจารย์ประจำสาขา',
        role: body.role === 'admin' ? 'admin' : 'instructor',
        phone: body.phone || '',
        is_active: true
      };
      db.users.push(created);
      saveDemoDb(db);
      return stripDemoPass(created);
    }
    if (p.startsWith('/api/users/')) {
      const id = p.split('/')[3];
      if (method === 'PUT') {
        const idx = db.users.findIndex((u) => u.id === id);
        if (idx < 0) throw new Error('ไม่พบผู้ใช้');
        db.users[idx] = {
          ...db.users[idx],
          ...body,
          demo_pass: body.password ? body.password : db.users[idx].demo_pass,
          id
        };
        saveDemoDb(db);
        return stripDemoPass(db.users[idx]);
      }
      if (method === 'DELETE') {
        db.users = db.users.filter((u) => u.id !== id);
        saveDemoDb(db);
        return { deleted: true };
      }
    }

    // Schedules
    if (p === '/api/schedules' && method === 'GET') {
      let rows = db.schedules.map((s) => enrichSchedule(db, s));
      if (sp.get('semester_id')) rows = rows.filter((s) => s.semester_id === sp.get('semester_id'));
      if (currentUser && currentUser.role !== 'admin') {
        rows = rows.filter((s) => s.instructor_id === currentUser.id);
      } else if (sp.get('instructor_id')) {
        rows = rows.filter((s) => s.instructor_id === sp.get('instructor_id'));
      }
      return rows.sort((a, b) => (a.day_of_week - b.day_of_week) || a.start_time.localeCompare(b.start_time));
    }
    if (p === '/api/schedules' && method === 'POST') {
      const created = { id: genId('sch'), ...body, day_of_week: Number(body.day_of_week), hours: Number(body.hours) || 3 };
      db.schedules.push(created);
      saveDemoDb(db);
      return enrichSchedule(db, created);
    }
    if (p.startsWith('/api/schedules/') && method === 'DELETE') {
      const id = p.split('/')[3];
      db.schedules = db.schedules.filter((s) => s.id !== id);
      saveDemoDb(db);
      return { deleted: true };
    }

    // Requests
    if (p === '/api/requests' && method === 'GET') {
      let rows = db.requests.map((r) => enrichRequest(db, r));
      if (currentUser && currentUser.role !== 'admin') {
        rows = rows.filter((r) => r.requester_id === currentUser.id);
      }
      if (sp.get('semester_id')) rows = rows.filter((r) => r.semester_id === sp.get('semester_id'));
      if (sp.get('status')) rows = rows.filter((r) => r.status === sp.get('status'));
      if (sp.get('request_type')) rows = rows.filter((r) => r.request_type === sp.get('request_type'));
      const q = (sp.get('q') || '').toLowerCase().trim();
      if (q) rows = rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
      return rows.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    }
    if (p === '/api/requests' && method === 'POST') {
      const yr = (new Date(body.doc_date || Date.now()).getFullYear()) + 543;
      const num = db.requests.length + 1;
      const items = (body.items || [])
        .filter((it) => it && (it.section_code || it.course_name || it.room_code || it.original_time))
        .map((it, i) => ({ ...it, id: genId('it'), sort_order: i + 1 }));
      const created = {
        ...body,
        id: genId('req'),
        doc_no: `MK-${yr}-${String(num).padStart(3, '0')}`,
        requester_id: currentUser.role === 'admin' && body.requester_id ? body.requester_id : currentUser.id,
        status: currentUser.role === 'admin' ? (body.status || 'submitted') : (body.status === 'draft' ? 'draft' : 'submitted'),
        vice_dean_name: body.vice_dean_name || db.settings.vice_dean_name,
        created_at: new Date().toISOString(),
        items
      };
      db.requests.push(created);
      saveDemoDb(db);
      return enrichRequest(db, created);
    }
    if (p.match(/^\/api\/requests\/[^/]+\/status$/) && method === 'PATCH') {
      const id = p.split('/')[3];
      const idx = db.requests.findIndex((r) => r.id === id);
      if (idx < 0) throw new Error('ไม่พบแบบฟอร์ม');
      db.requests[idx] = { ...db.requests[idx], ...body };
      saveDemoDb(db);
      return enrichRequest(db, db.requests[idx]);
    }
    if (p.startsWith('/api/requests/')) {
      const id = p.split('/')[3];
      const idx = db.requests.findIndex((r) => r.id === id);
      if (method === 'GET') {
        if (idx < 0) throw new Error('ไม่พบแบบฟอร์ม');
        return enrichRequest(db, db.requests[idx]);
      }
      if (method === 'PUT') {
        if (idx < 0) throw new Error('ไม่พบแบบฟอร์ม');
        const items = (body.items || [])
          .filter((it) => it && (it.section_code || it.course_name || it.room_code || it.original_time))
          .map((it, i) => ({ ...it, id: it.id || genId('it'), sort_order: i + 1 }));
        db.requests[idx] = { ...db.requests[idx], ...body, id, items };
        saveDemoDb(db);
        return enrichRequest(db, db.requests[idx]);
      }
      if (method === 'DELETE') {
        db.requests = db.requests.filter((r) => r.id !== id);
        saveDemoDb(db);
        return { deleted: true };
      }
    }

    // Reports
    if (p === '/api/reports/summary' && method === 'GET') {
      let rows = db.requests.map((r) => enrichRequest(db, r));
      if (sp.get('semester_id')) rows = rows.filter((r) => r.semester_id === sp.get('semester_id'));
      if (sp.get('request_type')) rows = rows.filter((r) => r.request_type === sp.get('request_type'));
      if (sp.get('status')) rows = rows.filter((r) => r.status === sp.get('status'));
      const byType = { substitute: 0, official_trip: 0, cancel_reason: 0 };
      const byStatus = { draft: 0, submitted: 0, approved: 0, rejected: 0 };
      const instMap = {};
      let totalOriginalHours = 0;
      let totalMakeupHours = 0;
      rows.forEach((r) => {
        byType[r.request_type] = (byType[r.request_type] || 0) + 1;
        byStatus[r.status] = (byStatus[r.status] || 0) + 1;
        const oh = (r.items || []).reduce((a, it) => a + (Number(it.original_hours) || 0), 0);
        const mh = (r.items || []).reduce((a, it) => a + (Number(it.makeup_hours) || 0), 0);
        totalOriginalHours += oh;
        totalMakeupHours += mh;
        const k = `${r.requester_prefix || ''}${r.requester_name || ''}`.trim();
        if (!instMap[k]) instMap[k] = { name: k, count: 0, hours: 0, approved: 0 };
        instMap[k].count += 1;
        instMap[k].hours += oh;
        if (r.status === 'approved') instMap[k].approved += 1;
      });
      return {
        totalRequests: rows.length,
        totalOriginalHours,
        totalMakeupHours,
        byType,
        byStatus,
        byInstructor: Object.values(instMap).sort((a, b) => b.count - a.count),
        requests: rows
      };
    }

    throw new Error(`Demo API not implemented: ${method} ${p}`);
  }

  async function request(method, path, body) {
    if (mode === 'supabase') {
      return http(path, {
        method,
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
    }
    return demoRequest(method, path, body);
  }

  window.API = {
    init,
    getMode: () => mode,
    getToken,
    setToken: (t) => localStorage.setItem(TOKEN_KEY, t),
    clearSession: () => {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(DEMO_USER_KEY);
    },
    resetDemoData: () => {
      saveDemoDb(clone(window.DEFAULT_DEMO_DB));
    },
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    put: (path, body) => request('PUT', path, body),
    patch: (path, body) => request('PATCH', path, body),
    del: (path) => request('DELETE', path)
  };
})();
