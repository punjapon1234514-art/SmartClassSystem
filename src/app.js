const path = require('path');
const express = require('express');
const cors = require('cors');
const { isSupabaseConfigured, getSupabase } = require('./supabase');
const {
  hashPassword,
  verifyPassword,
  signToken,
  sanitizeUser,
  requireAuth,
  requireRole
} = require('./auth');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Helper: แปลงข้อผิดพลาดจาก PostgreSQL/Supabase เป็นข้อความภาษาไทย
function handleDbError(res, error, fallbackMsg = 'เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล') {
  console.error('[DB ERROR]', error);
  if (!error) return res.status(500).json({ error: fallbackMsg });
  if (error.code === '23505') {
    return res.status(409).json({ error: 'ข้อมูลนี้มีอยู่ในระบบแล้ว (รหัสหรือชื่อซ้ำ)' });
  }
  if (error.code === '23503') {
    return res.status(400).json({ error: 'ไม่สามารถลบหรือแก้ไขข้อมูลได้ เนื่องจากถูกใช้งานอยู่ในตารางสอนหรือแบบฟอร์ม' });
  }
  if (error.code === '22P02') {
    return res.status(400).json({ error: 'รูปแบบข้อมูลไม่ถูกต้อง' });
  }
  return res.status(500).json({ error: error.message || fallbackMsg });
}

function ensureDb(req, res, next) {
  const supabase = getSupabase();
  if (!supabase) {
    return res.status(503).json({
      ok: false,
      envConfigured: false,
      error: 'ยังไม่ได้ตั้งค่า SUPABASE_URL และ SUPABASE_SERVICE_ROLE_KEY ในไฟล์ .env หรือ Vercel Environment Variables'
    });
  }
  req.db = supabase;
  return next();
}

function toNullableDate(val) {
  if (!val || String(val).trim() === '') return null;
  return String(val).trim();
}

function toNullableNum(val) {
  if (val === '' || val === null || val === undefined) return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function toNullableUuid(val) {
  if (!val || String(val).trim() === '') return null;
  return String(val).trim();
}

// คำนวณเลขที่เอกสาร MK-2569-XXX
async function generateDocNo(db, docDateStr) {
  const d = docDateStr ? new Date(docDateStr) : new Date();
  const beYear = (Number.isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear()) + 543;
  const prefix = `MK-${beYear}-`;
  const { data } = await db
    .from('makeup_requests')
    .select('doc_no')
    .ilike('doc_no', `${prefix}%`)
    .order('doc_no', { ascending: false })
    .limit(1);

  let nextNum = 1;
  if (data && data.length > 0 && data[0].doc_no) {
    const tail = data[0].doc_no.replace(prefix, '');
    const parsed = parseInt(tail, 10);
    if (Number.isFinite(parsed)) nextNum = parsed + 1;
  }
  return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

// -----------------------------
// Health Check
// -----------------------------
app.get('/api/health', async (req, res) => {
  const configured = isSupabaseConfigured();
  if (!configured) {
    return res.json({
      ok: true,
      mode: 'demo',
      envConfigured: false,
      message: 'ยังไม่ได้ตั้งค่า Supabase Environment Variables'
    });
  }
  try {
    const db = getSupabase();
    const { error } = await db.from('semesters').select('id').limit(1);
    if (error) {
      return res.status(503).json({
        ok: false,
        mode: 'error',
        envConfigured: true,
        message: 'เชื่อมต่อ Supabase ไม่สำเร็จ กรุณาตรวจสอบว่าได้รันไฟล์ supabase/schema.sql แล้ว',
        detail: error.message
      });
    }
    return res.json({
      ok: true,
      mode: 'supabase',
      envConfigured: true,
      message: 'เชื่อมต่อฐานข้อมูล Supabase เรียบร้อยแล้ว'
    });
  } catch (err) {
    return res.status(503).json({
      ok: false,
      mode: 'error',
      envConfigured: true,
      message: err.message
    });
  }
});

// -----------------------------
// Auth Routes
// -----------------------------
app.post('/api/auth/login', ensureDb, async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  if (!username || !password) {
    return res.status(400).json({ error: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
  }

  let { data: user, error } = await req.db
    .from('users')
    .select('*')
    .eq('username', username)
    .eq('is_active', true)
    .maybeSingle();

  if (!error && !user && username !== username.toLowerCase()) {
    ({ data: user, error } = await req.db
      .from('users')
      .select('*')
      .eq('username', username.toLowerCase())
      .eq('is_active', true)
      .maybeSingle());
  }

  if (error) return handleDbError(res, error);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
  }

  const token = signToken(user);
  return res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/register', ensureDb, async (req, res) => {
  const username = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const confirmPassword = req.body.confirm_password !== undefined ? String(req.body.confirm_password) : null;
  const titlePrefix = String(req.body.title_prefix || 'นาย').trim() || 'นาย';
  const fullName = String(req.body.full_name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const department = String(req.body.department || 'สาขาวิชาระบบสารสนเทศ').trim() || 'สาขาวิชาระบบสารสนเทศ';
  const positionTitle = String(req.body.position_title || 'อาจารย์ประจำสาขา').trim() || 'อาจารย์ประจำสาขา';
  const phone = String(req.body.phone || '').trim();

  if (!username || !password || !fullName) {
    return res.status(400).json({ error: 'กรุณากรอกชื่อผู้ใช้ รหัสผ่าน และชื่อ-นามสกุลให้ครบถ้วน' });
  }
  if (!/^[a-z0-9._-]{4,32}$/.test(username)) {
    return res.status(400).json({
      error: 'ชื่อผู้ใช้ต้องยาว 4–32 ตัวอักษร และใช้ได้เฉพาะภาษาอังกฤษ (a-z), ตัวเลข (0-9), จุด (.), ขีดกลาง (-) หรือขีดล่าง (_)'
    });
  }
  if (fullName.length < 2 || fullName.length > 120) {
    return res.status(400).json({ error: 'กรุณากรอกชื่อ-นามสกุลให้ถูกต้อง (2–120 ตัวอักษร)' });
  }
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: 'รหัสผ่านต้องมีความยาว 6–128 ตัวอักษร' });
  }
  if (confirmPassword !== null && password !== confirmPassword) {
    return res.status(400).json({ error: 'รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'รูปแบบอีเมลไม่ถูกต้อง' });
  }
  if (phone && !/^[0-9+\-\s()]{8,25}$/.test(phone)) {
    return res.status(400).json({ error: 'รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง' });
  }

  const { data: existingUser, error: findErr } = await req.db
    .from('users')
    .select('id')
    .eq('username', username)
    .maybeSingle();
  if (findErr) return handleDbError(res, findErr);
  if (existingUser) {
    return res.status(409).json({ error: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาเลือกชื่ออื่น' });
  }

  if (email) {
    const { data: existingEmail, error: emailErr } = await req.db
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();
    if (emailErr) return handleDbError(res, emailErr);
    if (existingEmail) {
      return res.status(409).json({ error: 'อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว' });
    }
  }

  // บังคับสิทธิ์เป็น instructor เสมอเมื่อสมัครสมาชิกเอง เพื่อป้องกันการยกระดับสิทธิ์เป็น admin
  const payload = {
    username,
    password_hash: hashPassword(password),
    title_prefix: titlePrefix.slice(0, 30),
    full_name: fullName,
    email: email || null,
    department: department.slice(0, 120),
    position_title: positionTitle.slice(0, 100),
    role: 'instructor',
    phone: phone || null,
    is_active: true
  };

  const { data: created, error: insertErr } = await req.db
    .from('users')
    .insert(payload)
    .select('id, username, title_prefix, full_name, email, department, position_title, role, phone, is_active, created_at')
    .single();

  if (insertErr) {
    if (insertErr.code === '23505') {
      return res.status(409).json({ error: 'ชื่อผู้ใช้หรืออีเมลนี้ถูกใช้งานแล้ว' });
    }
    return handleDbError(res, insertErr);
  }

  const token = signToken(created);
  return res.status(201).json({ token, user: sanitizeUser(created) });
});

app.get('/api/auth/me', ensureDb, requireAuth, async (req, res) => {
  const { data: user, error } = await req.db
    .from('users')
    .select('id, username, title_prefix, full_name, email, department, position_title, role, phone, is_active')
    .eq('id', req.user.id)
    .maybeSingle();

  if (error) return handleDbError(res, error);
  if (!user || !user.is_active) {
    return res.status(401).json({ error: 'ไม่พบบัญชีผู้ใช้หรือถูกระงับการใช้งาน' });
  }
  return res.json({ user });
});

// -----------------------------
// System Settings
// -----------------------------
app.get('/api/settings', ensureDb, requireAuth, async (req, res) => {
  const { data, error } = await req.db
    .from('system_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) return handleDbError(res, error);
  return res.json(data || {
    id: 1,
    university_name: 'มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ',
    faculty_name: 'คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
    doc_title: 'เอกสารแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย',
    recipient_title: 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
    vice_dean_name: 'นางสาวอโณทัย ทิพเนตร',
    vice_dean_position: 'รองคณบดี',
    default_dept_head_name: ''
  });
});

app.put('/api/settings', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    id: 1,
    university_name: String(req.body.university_name || 'มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ').trim(),
    faculty_name: String(req.body.faculty_name || 'คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ').trim(),
    doc_title: String(req.body.doc_title || 'เอกสารแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย').trim(),
    recipient_title: String(req.body.recipient_title || '').trim(),
    vice_dean_name: String(req.body.vice_dean_name || '').trim(),
    vice_dean_position: String(req.body.vice_dean_position || 'รองคณบดี').trim(),
    default_dept_head_name: String(req.body.default_dept_head_name || '').trim()
  };

  const { data, error } = await req.db
    .from('system_settings')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) return handleDbError(res, error);
  return res.json(data);
});

// -----------------------------
// Semesters (ภาคการศึกษา)
// -----------------------------
app.get('/api/semesters', ensureDb, requireAuth, async (req, res) => {
  const { data, error } = await req.db
    .from('semesters')
    .select('*')
    .order('academic_year', { ascending: false })
    .order('term_number', { ascending: false });

  if (error) return handleDbError(res, error);
  return res.json(data || []);
});

app.post('/api/semesters', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const isActive = Boolean(req.body.is_active);
  if (isActive) {
    await req.db.from('semesters').update({ is_active: false }).neq('term_code', '__none__');
  }
  const payload = {
    term_code: String(req.body.term_code || '').trim(),
    term_name: String(req.body.term_name || '').trim(),
    academic_year: Number(req.body.academic_year) || (new Date().getFullYear() + 543),
    term_number: Number(req.body.term_number) || 1,
    start_date: toNullableDate(req.body.start_date),
    end_date: toNullableDate(req.body.end_date),
    is_active: isActive
  };
  if (!payload.term_code || !payload.term_name) {
    return res.status(400).json({ error: 'กรุณากรอกรหัสภาคการศึกษาและชื่อภาคการศึกษา' });
  }
  const { data, error } = await req.db.from('semesters').insert(payload).select().single();
  if (error) return handleDbError(res, error);
  return res.status(201).json(data);
});

app.put('/api/semesters/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const isActive = Boolean(req.body.is_active);
  if (isActive) {
    await req.db.from('semesters').update({ is_active: false }).neq('id', req.params.id);
  }
  const payload = {
    term_code: String(req.body.term_code || '').trim(),
    term_name: String(req.body.term_name || '').trim(),
    academic_year: Number(req.body.academic_year),
    term_number: Number(req.body.term_number),
    start_date: toNullableDate(req.body.start_date),
    end_date: toNullableDate(req.body.end_date),
    is_active: isActive
  };
  const { data, error } = await req.db
    .from('semesters')
    .update(payload)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return handleDbError(res, error);
  return res.json(data);
});

app.delete('/api/semesters/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await req.db.from('semesters').delete().eq('id', req.params.id);
  if (error) return handleDbError(res, error);
  return res.json({ deleted: true });
});

// -----------------------------
// Users / Instructors (Admin)
// -----------------------------
app.get('/api/users', ensureDb, requireAuth, async (req, res) => {
  // อาจารย์ดึงเฉพาะรายชื่ออาจารย์สำหรับเลือก "ผู้สอนแทน"
  let query = req.db
    .from('users')
    .select('id, username, title_prefix, full_name, email, department, position_title, role, phone, is_active, created_at')
    .order('role', { ascending: true })
    .order('full_name', { ascending: true });

  if (req.user.role !== 'admin') {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) return handleDbError(res, error);
  return res.json(data || []);
});

app.post('/api/users', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const fullName = String(req.body.full_name || '').trim();
  if (!username || !password || !fullName) {
    return res.status(400).json({ error: 'กรุณากรอกชื่อผู้ใช้ รหัสผ่าน และชื่อ-นามสกุล' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร' });
  }
  const payload = {
    username,
    password_hash: hashPassword(password),
    title_prefix: String(req.body.title_prefix || 'นาย').trim(),
    full_name: fullName,
    email: String(req.body.email || '').trim().toLowerCase() || null,
    department: String(req.body.department || '').trim(),
    position_title: String(req.body.position_title || 'อาจารย์ประจำสาขา').trim(),
    role: req.body.role === 'admin' ? 'admin' : 'instructor',
    phone: String(req.body.phone || '').trim(),
    is_active: req.body.is_active !== false
  };
  const { data, error } = await req.db
    .from('users')
    .insert(payload)
    .select('id, username, title_prefix, full_name, email, department, position_title, role, phone, is_active, created_at')
    .single();
  if (error) return handleDbError(res, error);
  return res.status(201).json(data);
});

app.put('/api/users/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    title_prefix: String(req.body.title_prefix || 'นาย').trim(),
    full_name: String(req.body.full_name || '').trim(),
    email: String(req.body.email || '').trim().toLowerCase() || null,
    department: String(req.body.department || '').trim(),
    position_title: String(req.body.position_title || '').trim(),
    role: req.body.role === 'admin' ? 'admin' : 'instructor',
    phone: String(req.body.phone || '').trim(),
    is_active: req.body.is_active !== false
  };
  if (req.body.password && String(req.body.password).trim().length > 0) {
    if (String(req.body.password).length < 6) {
      return res.status(400).json({ error: 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร' });
    }
    payload.password_hash = hashPassword(req.body.password);
  }
  const { data, error } = await req.db
    .from('users')
    .update(payload)
    .eq('id', req.params.id)
    .select('id, username, title_prefix, full_name, email, department, position_title, role, phone, is_active, created_at')
    .single();
  if (error) return handleDbError(res, error);
  return res.json(data);
});

app.delete('/api/users/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'ไม่สามารถลบบัญชีที่กำลังเข้าสู่ระบบอยู่ได้' });
  }
  const { error } = await req.db.from('users').delete().eq('id', req.params.id);
  if (error) return handleDbError(res, error);
  return res.json({ deleted: true });
});

// -----------------------------
// Courses (จัดการรายวิชา)
// -----------------------------
app.get('/api/courses', ensureDb, requireAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  let query = req.db.from('courses').select('*').order('course_code', { ascending: true });
  if (q) {
    query = query.or(`course_code.ilike.%${q}%,course_name.ilike.%${q}%,department.ilike.%${q}%`);
  }
  const { data, error } = await query;
  if (error) return handleDbError(res, error);
  return res.json(data || []);
});

app.post('/api/courses', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    course_code: String(req.body.course_code || '').trim(),
    course_name: String(req.body.course_name || '').trim(),
    credits: String(req.body.credits || '3(2-2-5)').trim(),
    lecture_hours: Number(req.body.lecture_hours) || 0,
    lab_hours: Number(req.body.lab_hours) || 0,
    department: String(req.body.department || '').trim(),
    description: String(req.body.description || '').trim(),
    is_active: req.body.is_active !== false
  };
  if (!payload.course_code || !payload.course_name) {
    return res.status(400).json({ error: 'กรุณากรอกรหัสวิชาและชื่อวิชา' });
  }
  const { data, error } = await req.db.from('courses').insert(payload).select().single();
  if (error) return handleDbError(res, error);
  return res.status(201).json(data);
});

app.put('/api/courses/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    course_code: String(req.body.course_code || '').trim(),
    course_name: String(req.body.course_name || '').trim(),
    credits: String(req.body.credits || '3(2-2-5)').trim(),
    lecture_hours: Number(req.body.lecture_hours) || 0,
    lab_hours: Number(req.body.lab_hours) || 0,
    department: String(req.body.department || '').trim(),
    description: String(req.body.description || '').trim(),
    is_active: req.body.is_active !== false
  };
  if (!payload.course_code || !payload.course_name) {
    return res.status(400).json({ error: 'กรุณากรอกรหัสวิชาและชื่อวิชา' });
  }
  const { data, error } = await req.db
    .from('courses')
    .update(payload)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return handleDbError(res, error);
  return res.json(data);
});

app.delete('/api/courses/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await req.db.from('courses').delete().eq('id', req.params.id);
  if (error) return handleDbError(res, error);
  return res.json({ deleted: true });
});

// -----------------------------
// Rooms (จัดการห้องเรียน)
// -----------------------------
app.get('/api/rooms', ensureDb, requireAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  let query = req.db.from('rooms').select('*').order('room_code', { ascending: true });
  if (q) {
    query = query.or(`room_code.ilike.%${q}%,room_name.ilike.%${q}%,building.ilike.%${q}%,room_type.ilike.%${q}%`);
  }
  const { data, error } = await query;
  if (error) return handleDbError(res, error);
  return res.json(data || []);
});

app.post('/api/rooms', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    room_code: String(req.body.room_code || '').trim(),
    room_name: String(req.body.room_name || '').trim(),
    building: String(req.body.building || '').trim(),
    floor: String(req.body.floor || '').trim(),
    capacity: Number(req.body.capacity) || 40,
    room_type: String(req.body.room_type || 'ห้องบรรยาย').trim(),
    is_active: req.body.is_active !== false
  };
  if (!payload.room_code || !payload.room_name) {
    return res.status(400).json({ error: 'กรุณากรอกรหัสห้องเรียนและชื่อห้องเรียน' });
  }
  const { data, error } = await req.db.from('rooms').insert(payload).select().single();
  if (error) return handleDbError(res, error);
  return res.status(201).json(data);
});

app.put('/api/rooms/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    room_code: String(req.body.room_code || '').trim(),
    room_name: String(req.body.room_name || '').trim(),
    building: String(req.body.building || '').trim(),
    floor: String(req.body.floor || '').trim(),
    capacity: Number(req.body.capacity) || 40,
    room_type: String(req.body.room_type || 'ห้องบรรยาย').trim(),
    is_active: req.body.is_active !== false
  };
  if (!payload.room_code || !payload.room_name) {
    return res.status(400).json({ error: 'กรุณากรอกรหัสห้องเรียนและชื่อห้องเรียน' });
  }
  const { data, error } = await req.db
    .from('rooms')
    .update(payload)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return handleDbError(res, error);
  return res.json(data);
});

app.delete('/api/rooms/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await req.db.from('rooms').delete().eq('id', req.params.id);
  if (error) return handleDbError(res, error);
  return res.json({ deleted: true });
});

// -----------------------------
// Sections (จัดการห้องนักศึกษา Sec.)
// -----------------------------
app.get('/api/sections', ensureDb, requireAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  const level = String(req.query.level || '').trim();
  let query = req.db.from('sections').select('*').order('section_code', { ascending: true });
  if (level) query = query.eq('education_level', level);
  if (q) {
    query = query.or(`section_code.ilike.%${q}%,major.ilike.%${q}%,advisor_name.ilike.%${q}%`);
  }
  const { data, error } = await query;
  if (error) return handleDbError(res, error);
  return res.json(data || []);
});

app.post('/api/sections', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    section_code: String(req.body.section_code || '').trim(),
    education_level: String(req.body.education_level || 'ปริญญาตรี ภาคปกติ').trim(),
    major: String(req.body.major || '').trim(),
    year_level: Number(req.body.year_level) || 1,
    student_count: Number(req.body.student_count) || 30,
    advisor_name: String(req.body.advisor_name || '').trim(),
    is_active: req.body.is_active !== false
  };
  if (!payload.section_code || !payload.major) {
    return res.status(400).json({ error: 'กรุณากรอกรหัส Sec. และสาขาวิชา' });
  }
  const { data, error } = await req.db.from('sections').insert(payload).select().single();
  if (error) return handleDbError(res, error);
  return res.status(201).json(data);
});

app.put('/api/sections/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    section_code: String(req.body.section_code || '').trim(),
    education_level: String(req.body.education_level || 'ปริญญาตรี ภาคปกติ').trim(),
    major: String(req.body.major || '').trim(),
    year_level: Number(req.body.year_level) || 1,
    student_count: Number(req.body.student_count) || 30,
    advisor_name: String(req.body.advisor_name || '').trim(),
    is_active: req.body.is_active !== false
  };
  if (!payload.section_code || !payload.major) {
    return res.status(400).json({ error: 'กรุณากรอกรหัส Sec. และสาขาวิชา' });
  }
  const { data, error } = await req.db
    .from('sections')
    .update(payload)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return handleDbError(res, error);
  return res.json(data);
});

app.delete('/api/sections/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await req.db.from('sections').delete().eq('id', req.params.id);
  if (error) return handleDbError(res, error);
  return res.json({ deleted: true });
});

// -----------------------------
// Teaching Schedules (ตารางสอนประจำสัปดาห์)
// -----------------------------
app.get('/api/schedules', ensureDb, requireAuth, async (req, res) => {
  let query = req.db
    .from('teaching_schedules')
    .select(`
      *,
      semester:semesters(id, term_code, term_name),
      instructor:users(id, title_prefix, full_name, department),
      course:courses(id, course_code, course_name, credits),
      section:sections(id, section_code, education_level, major),
      room:rooms(id, room_code, room_name, building)
    `)
    .order('day_of_week', { ascending: true })
    .order('start_time', { ascending: true });

  if (req.query.semester_id) {
    query = query.eq('semester_id', req.query.semester_id);
  }
  if (req.user.role === 'admin') {
    if (req.query.instructor_id) {
      query = query.eq('instructor_id', req.query.instructor_id);
    }
  } else {
    query = query.eq('instructor_id', req.user.id);
  }

  const { data, error } = await query;
  if (error) return handleDbError(res, error);
  return res.json(data || []);
});

app.post('/api/schedules', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    semester_id: toNullableUuid(req.body.semester_id),
    instructor_id: toNullableUuid(req.body.instructor_id),
    course_id: toNullableUuid(req.body.course_id),
    section_id: toNullableUuid(req.body.section_id),
    room_id: toNullableUuid(req.body.room_id),
    day_of_week: Number(req.body.day_of_week) || 1,
    start_time: String(req.body.start_time || '09:00').trim(),
    end_time: String(req.body.end_time || '12:00').trim(),
    hours: Number(req.body.hours) || 3
  };
  if (!payload.semester_id || !payload.instructor_id || !payload.course_id || !payload.section_id || !payload.room_id) {
    return res.status(400).json({ error: 'กรุณาเลือกข้อมูลภาคเรียน อาจารย์ รายวิชา Sec. และห้องเรียนให้ครบถ้วน' });
  }
  const { data, error } = await req.db.from('teaching_schedules').insert(payload).select().single();
  if (error) return handleDbError(res, error);
  return res.status(201).json(data);
});

app.delete('/api/schedules/:id', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const { error } = await req.db.from('teaching_schedules').delete().eq('id', req.params.id);
  if (error) return handleDbError(res, error);
  return res.json({ deleted: true });
});

// -----------------------------
// Makeup Requests (แบบฟอร์มขอสอนชดเชย)
// -----------------------------
const REQUEST_SELECT = `
  *,
  semester:semesters(id, term_code, term_name),
  requester:users(id, title_prefix, full_name, department, position_title),
  items:makeup_request_items(*)
`;

function sortItems(row) {
  if (!row) return row;
  const items = Array.isArray(row.items) ? [...row.items] : [];
  items.sort((a, b) => (a.block_index - b.block_index) || (a.sort_order - b.sort_order));
  return { ...row, items };
}

function normalizeItemRows(requestId, items = []) {
  return items
    .filter((item) => item && (item.section_code || item.course_name || item.room_code || item.original_time || item.substitute_name || item.makeup_date))
    .map((item, idx) => ({
      request_id: requestId,
      block_index: Number(item.block_index) === 2 ? 2 : 1,
      section_id: toNullableUuid(item.section_id),
      section_code: String(item.section_code || '').trim(),
      room_id: toNullableUuid(item.room_id),
      room_code: String(item.room_code || '').trim(),
      original_time: String(item.original_time || '').trim(),
      original_hours: Number(item.original_hours) || 0,
      course_id: toNullableUuid(item.course_id),
      course_name: String(item.course_name || '').trim(),
      substitute_name: String(item.substitute_name || '').trim(),
      substitute_signature: String(item.substitute_signature || '').trim(),
      makeup_date: toNullableDate(item.makeup_date),
      makeup_time: String(item.makeup_time || '').trim(),
      makeup_hours: toNullableNum(item.makeup_hours),
      makeup_room_id: toNullableUuid(item.makeup_room_id),
      makeup_room_code: String(item.makeup_room_code || '').trim(),
      sort_order: Number(item.sort_order) || (idx + 1)
    }));
}

app.get('/api/requests', ensureDb, requireAuth, async (req, res) => {
  let query = req.db
    .from('makeup_requests')
    .select(REQUEST_SELECT)
    .order('created_at', { ascending: false });

  if (req.user.role !== 'admin') {
    query = query.eq('requester_id', req.user.id);
  }
  if (req.query.semester_id) query = query.eq('semester_id', req.query.semester_id);
  if (req.query.status) query = query.eq('status', req.query.status);
  if (req.query.request_type) query = query.eq('request_type', req.query.request_type);
  if (req.query.q) {
    const q = String(req.query.q).trim();
    query = query.or(`doc_no.ilike.%${q}%,requester_name.ilike.%${q}%,trip_topic.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) return handleDbError(res, error);
  return res.json((data || []).map(sortItems));
});

app.get('/api/requests/:id', ensureDb, requireAuth, async (req, res) => {
  const { data, error } = await req.db
    .from('makeup_requests')
    .select(REQUEST_SELECT)
    .eq('id', req.params.id)
    .maybeSingle();

  if (error) return handleDbError(res, error);
  if (!data) return res.status(404).json({ error: 'ไม่พบแบบฟอร์มที่ระบุ' });
  if (req.user.role !== 'admin' && data.requester_id !== req.user.id) {
    return res.status(403).json({ error: 'ไม่มีสิทธิ์เข้าถึงเอกสารนี้' });
  }
  return res.json(sortItems(data));
});

app.post('/api/requests', ensureDb, requireAuth, async (req, res) => {
  const b = req.body || {};
  const semesterId = toNullableUuid(b.semester_id);
  if (!semesterId) return res.status(400).json({ error: 'กรุณาเลือกภาคการศึกษา' });

  const { data: settings } = await req.db.from('system_settings').select('*').eq('id', 1).maybeSingle();
  const docDate = toNullableDate(b.doc_date) || new Date().toISOString().slice(0, 10);
  const docNo = await generateDocNo(req.db, docDate);

  // ป้องกันอาจารย์กำหนดสถานะอนุมัติเอง
  const requestedStatus = b.status === 'draft' ? 'draft' : 'submitted';
  const finalStatus = req.user.role === 'admin' && ['draft', 'submitted', 'approved', 'rejected'].includes(b.status)
    ? b.status
    : requestedStatus;

  const headerPayload = {
    doc_no: docNo,
    semester_id: semesterId,
    requester_id: req.user.role === 'admin' && b.requester_id ? b.requester_id : req.user.id,
    doc_date: docDate,
    recipient_title: String(b.recipient_title || settings?.recipient_title || 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ').trim(),
    requester_prefix: String(b.requester_prefix || req.user.title_prefix || '').trim(),
    requester_name: String(b.requester_name || req.user.full_name || '').trim(),
    education_level: b.education_level || 'ปริญญาตรี ภาคปกติ',
    request_type: b.request_type || 'official_trip',
    leave_person_name: String(b.leave_person_name || '').trim(),
    leave_days: toNullableNum(b.leave_days),
    trip_topic: String(b.trip_topic || '').trim(),
    trip_evidence_note: String(b.trip_evidence_note || '').trim(),
    trip_location: String(b.trip_location || '').trim(),
    trip_days: toNullableNum(b.trip_days),
    cancel_reason_text: String(b.cancel_reason_text || '').trim(),
    detail_level: b.detail_level || b.education_level || 'ปริญญาตรี ภาคปกติ',
    block1_date: toNullableDate(b.block1_date),
    block2_date: toNullableDate(b.block2_date),
    status: finalStatus,
    dept_head_name: String(b.dept_head_name || settings?.default_dept_head_name || '').trim(),
    dept_head_approved_date: req.user.role === 'admin' ? toNullableDate(b.dept_head_approved_date) : null,
    vice_dean_name: String(b.vice_dean_name || settings?.vice_dean_name || 'นางสาวอโณทัย ทิพเนตร').trim(),
    vice_dean_approved_date: req.user.role === 'admin' ? toNullableDate(b.vice_dean_approved_date) : null,
    review_note: req.user.role === 'admin' ? String(b.review_note || '').trim() : ''
  };

  const { data: created, error: insertErr } = await req.db
    .from('makeup_requests')
    .insert(headerPayload)
    .select()
    .single();
  if (insertErr) return handleDbError(res, insertErr);

  const itemsToInsert = normalizeItemRows(created.id, b.items);
  if (itemsToInsert.length > 0) {
    const { error: itemErr } = await req.db.from('makeup_request_items').insert(itemsToInsert);
    if (itemErr) return handleDbError(res, itemErr);
  }

  const { data: full } = await req.db
    .from('makeup_requests')
    .select(REQUEST_SELECT)
    .eq('id', created.id)
    .single();
  return res.status(201).json(sortItems(full));
});

app.put('/api/requests/:id', ensureDb, requireAuth, async (req, res) => {
  const { data: existing, error: fetchErr } = await req.db
    .from('makeup_requests')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();

  if (fetchErr) return handleDbError(res, fetchErr);
  if (!existing) return res.status(404).json({ error: 'ไม่พบแบบฟอร์มที่ระบุ' });
  if (req.user.role !== 'admin' && existing.requester_id !== req.user.id) {
    return res.status(403).json({ error: 'ไม่มีสิทธิ์แก้ไขเอกสารนี้' });
  }
  if (req.user.role !== 'admin' && existing.status === 'approved') {
    return res.status(400).json({ error: 'แบบฟอร์มที่อนุมัติแล้วไม่สามารถแก้ไขได้' });
  }

  const b = req.body || {};
  const nextStatus = req.user.role === 'admin' && ['draft', 'submitted', 'approved', 'rejected'].includes(b.status)
    ? b.status
    : (b.status === 'draft' ? 'draft' : 'submitted');

  const updatePayload = {
    semester_id: toNullableUuid(b.semester_id) || existing.semester_id,
    doc_date: toNullableDate(b.doc_date) || existing.doc_date,
    recipient_title: String(b.recipient_title || existing.recipient_title).trim(),
    requester_prefix: String(b.requester_prefix ?? existing.requester_prefix).trim(),
    requester_name: String(b.requester_name || existing.requester_name).trim(),
    education_level: b.education_level || existing.education_level,
    request_type: b.request_type || existing.request_type,
    leave_person_name: String(b.leave_person_name || '').trim(),
    leave_days: toNullableNum(b.leave_days),
    trip_topic: String(b.trip_topic || '').trim(),
    trip_evidence_note: String(b.trip_evidence_note || '').trim(),
    trip_location: String(b.trip_location || '').trim(),
    trip_days: toNullableNum(b.trip_days),
    cancel_reason_text: String(b.cancel_reason_text || '').trim(),
    detail_level: b.detail_level || b.education_level || existing.detail_level,
    block1_date: toNullableDate(b.block1_date),
    block2_date: toNullableDate(b.block2_date),
    status: nextStatus,
    dept_head_name: String(b.dept_head_name ?? existing.dept_head_name).trim(),
    vice_dean_name: String(b.vice_dean_name ?? existing.vice_dean_name).trim()
  };

  if (req.user.role === 'admin') {
    updatePayload.dept_head_approved_date = toNullableDate(b.dept_head_approved_date);
    updatePayload.vice_dean_approved_date = toNullableDate(b.vice_dean_approved_date);
    updatePayload.review_note = String(b.review_note || '').trim();
  }

  const { error: updErr } = await req.db
    .from('makeup_requests')
    .update(updatePayload)
    .eq('id', req.params.id);
  if (updErr) return handleDbError(res, updErr);

  // แทนที่รายการ items ใหม่ทั้งหมด
  await req.db.from('makeup_request_items').delete().eq('request_id', req.params.id);
  const itemsToInsert = normalizeItemRows(req.params.id, b.items);
  if (itemsToInsert.length > 0) {
    const { error: itemErr } = await req.db.from('makeup_request_items').insert(itemsToInsert);
    if (itemErr) return handleDbError(res, itemErr);
  }

  const { data: full } = await req.db
    .from('makeup_requests')
    .select(REQUEST_SELECT)
    .eq('id', req.params.id)
    .single();
  return res.json(sortItems(full));
});

app.patch('/api/requests/:id/status', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  const allowed = ['draft', 'submitted', 'approved', 'rejected'];
  const status = String(req.body.status || '').trim();
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'สถานะไม่ถูกต้อง' });
  }
  const updatePayload = {
    status,
    dept_head_name: String(req.body.dept_head_name || '').trim(),
    dept_head_approved_date: toNullableDate(req.body.dept_head_approved_date),
    vice_dean_name: String(req.body.vice_dean_name || 'นางสาวอโณทัย ทิพเนตร').trim(),
    vice_dean_approved_date: toNullableDate(req.body.vice_dean_approved_date),
    review_note: String(req.body.review_note || '').trim()
  };
  const { data, error } = await req.db
    .from('makeup_requests')
    .update(updatePayload)
    .eq('id', req.params.id)
    .select(REQUEST_SELECT)
    .single();
  if (error) return handleDbError(res, error);
  return res.json(sortItems(data));
});

app.delete('/api/requests/:id', ensureDb, requireAuth, async (req, res) => {
  const { data: existing, error: fetchErr } = await req.db
    .from('makeup_requests')
    .select('id, requester_id, status')
    .eq('id', req.params.id)
    .maybeSingle();
  if (fetchErr) return handleDbError(res, fetchErr);
  if (!existing) return res.status(404).json({ error: 'ไม่พบแบบฟอร์มที่ระบุ' });
  if (req.user.role !== 'admin' && existing.requester_id !== req.user.id) {
    return res.status(403).json({ error: 'ไม่มีสิทธิ์ลบเอกสารนี้' });
  }
  if (req.user.role !== 'admin' && existing.status === 'approved') {
    return res.status(400).json({ error: 'ไม่สามารถลบเอกสารที่อนุมัติแล้วได้' });
  }
  const { error } = await req.db.from('makeup_requests').delete().eq('id', req.params.id);
  if (error) return handleDbError(res, error);
  return res.json({ deleted: true });
});

// -----------------------------
// Reports Summary by Semester (Admin)
// -----------------------------
app.get('/api/reports/summary', ensureDb, requireAuth, requireRole('admin'), async (req, res) => {
  let query = req.db
    .from('makeup_requests')
    .select(REQUEST_SELECT)
    .order('doc_date', { ascending: false });

  if (req.query.semester_id) query = query.eq('semester_id', req.query.semester_id);
  if (req.query.request_type) query = query.eq('request_type', req.query.request_type);
  if (req.query.status) query = query.eq('status', req.query.status);

  const { data, error } = await query;
  if (error) return handleDbError(res, error);

  const rows = (data || []).map(sortItems);
  const byType = { substitute: 0, official_trip: 0, cancel_reason: 0 };
  const byStatus = { draft: 0, submitted: 0, approved: 0, rejected: 0 };
  const byInstructorMap = {};
  let totalOriginalHours = 0;
  let totalMakeupHours = 0;

  rows.forEach((r) => {
    byType[r.request_type] = (byType[r.request_type] || 0) + 1;
    byStatus[r.status] = (byStatus[r.status] || 0) + 1;
    const reqHours = (r.items || []).reduce((acc, it) => acc + (Number(it.original_hours) || 0), 0);
    const mkHours = (r.items || []).reduce((acc, it) => acc + (Number(it.makeup_hours) || 0), 0);
    totalOriginalHours += reqHours;
    totalMakeupHours += mkHours;
    const key = `${r.requester_prefix || ''}${r.requester_name || 'ไม่ระบุ'}`.trim();
    if (!byInstructorMap[key]) {
      byInstructorMap[key] = { name: key, count: 0, hours: 0, approved: 0 };
    }
    byInstructorMap[key].count += 1;
    byInstructorMap[key].hours += reqHours;
    if (r.status === 'approved') byInstructorMap[key].approved += 1;
  });

  const byInstructor = Object.values(byInstructorMap).sort((a, b) => b.count - a.count);

  return res.json({
    totalRequests: rows.length,
    totalOriginalHours,
    totalMakeupHours,
    byType,
    byStatus,
    byInstructor,
    requests: rows
  });
});

// -----------------------------
// Static Frontend (สำหรับรัน Local ด้วย server.js)
// -----------------------------
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'ไม่พบ API Endpoint ที่ร้องขอ' });
  }
  return res.sendFile(path.join(publicDir, 'index.html'));
});

module.exports = app;
