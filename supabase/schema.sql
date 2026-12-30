-- ============================================================================
-- ระบบแลกชั่วโมงสอน / จัดสอนแทน / สอนชดเชย
-- คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ
-- วิธีใช้: คัดลอกทั้งหมดไปวางใน Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) ตารางตั้งค่าระบบ / หัวเอกสารราชการ
CREATE TABLE IF NOT EXISTS system_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  university_name TEXT NOT NULL DEFAULT 'มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ',
  faculty_name TEXT NOT NULL DEFAULT 'คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
  doc_title TEXT NOT NULL DEFAULT 'เอกสารแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย',
  recipient_title TEXT NOT NULL DEFAULT 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
  vice_dean_name TEXT NOT NULL DEFAULT 'นางสาวอโณทัย ทิพเนตร',
  vice_dean_position TEXT NOT NULL DEFAULT 'รองคณบดี',
  default_dept_head_name TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2) ตารางภาคการศึกษา
CREATE TABLE IF NOT EXISTS semesters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term_code TEXT NOT NULL UNIQUE,           -- เช่น '1/2569', '2/2569', '3/2569'
  term_name TEXT NOT NULL,                  -- เช่น 'ภาคการศึกษาที่ 1 ปีการศึกษา 2569'
  academic_year INTEGER NOT NULL,           -- เช่น 2569
  term_number INTEGER NOT NULL CHECK (term_number IN (1, 2, 3)),
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3) ตารางผู้ใช้งาน (ผู้ดูแลระบบ และ อาจารย์)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,              -- รูปแบบ scrypt$<salt>$<hash>
  title_prefix TEXT NOT NULL DEFAULT 'นาย', -- นาย / นาง / นางสาว / ดร. / ผศ. / ผศ.ดร. / รศ.
  full_name TEXT NOT NULL,
  email TEXT,
  department TEXT NOT NULL DEFAULT 'สาขาวิชาระบบสารสนเทศ',
  position_title TEXT NOT NULL DEFAULT 'อาจารย์ประจำสาขา',
  role TEXT NOT NULL CHECK (role IN ('admin', 'instructor')) DEFAULT 'instructor',
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4) ตารางรายวิชา
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_code TEXT NOT NULL UNIQUE,
  course_name TEXT NOT NULL,
  credits TEXT NOT NULL DEFAULT '3(2-2-5)',
  lecture_hours NUMERIC(4,1) NOT NULL DEFAULT 2,
  lab_hours NUMERIC(4,1) NOT NULL DEFAULT 2,
  department TEXT NOT NULL DEFAULT 'สาขาวิชาระบบสารสนเทศ',
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5) ตารางห้องเรียน
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code TEXT NOT NULL UNIQUE,
  room_name TEXT NOT NULL,
  building TEXT NOT NULL,
  floor TEXT DEFAULT '',
  capacity INTEGER NOT NULL DEFAULT 40,
  room_type TEXT NOT NULL DEFAULT 'ห้องบรรยาย', -- ห้องบรรยาย / ห้องปฏิบัติการคอมพิวเตอร์ / ห้องประชุม
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6) ตารางห้องนักศึกษา (Sec.)
CREATE TABLE IF NOT EXISTS sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_code TEXT NOT NULL UNIQUE,
  education_level TEXT NOT NULL CHECK (
    education_level IN ('ปวช.', 'ปวส.', 'ปริญญาตรี ภาคปกติ', 'ปริญญาตรี ภาคสมทบ')
  ),
  major TEXT NOT NULL,
  year_level INTEGER NOT NULL DEFAULT 1,
  student_count INTEGER NOT NULL DEFAULT 30,
  advisor_name TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7) ตารางสอนประจำสัปดาห์ของอาจารย์
CREATE TABLE IF NOT EXISTS teaching_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
  instructor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE RESTRICT,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7), -- 1=จันทร์ ... 7=อาทิตย์
  start_time TEXT NOT NULL,                 -- รูปแบบ '08:30'
  end_time TEXT NOT NULL,                   -- รูปแบบ '11:30'
  hours NUMERIC(4,1) NOT NULL DEFAULT 3,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8) ตารางหลักแบบฟอร์มขอแลกชั่วโมงสอน / จัดสอนแทน / สอนชดเชย
CREATE TABLE IF NOT EXISTS makeup_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_no TEXT NOT NULL UNIQUE,
  semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE RESTRICT,
  requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doc_date DATE NOT NULL DEFAULT CURRENT_DATE,
  recipient_title TEXT NOT NULL DEFAULT 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
  requester_prefix TEXT NOT NULL DEFAULT '',
  requester_name TEXT NOT NULL,
  education_level TEXT NOT NULL CHECK (
    education_level IN ('ปวช.', 'ปวส.', 'ปริญญาตรี ภาคปกติ', 'ปริญญาตรี ภาคสมทบ')
  ),
  request_type TEXT NOT NULL CHECK (
    request_type IN ('substitute', 'official_trip', 'cancel_reason')
  ),
  -- กรณีที่ 1: จัดสอนแทนเนื่องจากลาหยุดราชการ
  leave_person_name TEXT DEFAULT '',
  leave_days NUMERIC(4,1),
  -- กรณีที่ 2: แลกชั่วโมงสอน/สอนชดเชย เนื่องจากไปราชการ
  trip_topic TEXT DEFAULT '',
  trip_evidence_note TEXT DEFAULT '',
  trip_location TEXT DEFAULT '',
  trip_days NUMERIC(4,1),
  -- กรณีที่ 3: งดสอนเพราะมีเหตุจำเป็น (ภาคสมทบ)
  cancel_reason_text TEXT DEFAULT '',
  -- ส่วนรายละเอียดและวันที่ 2 ช่วงตามแบบฟอร์มกระดาษ
  detail_level TEXT NOT NULL CHECK (
    detail_level IN ('ปวช.', 'ปวส.', 'ปริญญาตรี ภาคปกติ', 'ปริญญาตรี ภาคสมทบ')
  ),
  block1_date DATE,
  block2_date DATE,
  -- สถานะและการอนุมัติ
  status TEXT NOT NULL CHECK (status IN ('draft', 'submitted', 'approved', 'rejected')) DEFAULT 'submitted',
  dept_head_name TEXT DEFAULT '',
  dept_head_approved_date DATE,
  vice_dean_name TEXT NOT NULL DEFAULT 'นางสาวอโณทัย ทิพเนตร',
  vice_dean_approved_date DATE,
  review_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9) ตารางรายการวิชาในแบบฟอร์ม (รองรับ 2 ช่วงตาราง Block 1 และ Block 2)
CREATE TABLE IF NOT EXISTS makeup_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES makeup_requests(id) ON DELETE CASCADE,
  block_index SMALLINT NOT NULL CHECK (block_index IN (1, 2)) DEFAULT 1,
  section_id UUID REFERENCES sections(id) ON DELETE SET NULL,
  section_code TEXT NOT NULL DEFAULT '',
  room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
  room_code TEXT NOT NULL DEFAULT '',
  original_time TEXT NOT NULL DEFAULT '',
  original_hours NUMERIC(4,1) NOT NULL DEFAULT 0,
  course_id UUID REFERENCES courses(id) ON DELETE SET NULL,
  course_name TEXT NOT NULL DEFAULT '',
  substitute_name TEXT DEFAULT '',
  substitute_signature TEXT DEFAULT '',
  makeup_date DATE,
  makeup_time TEXT DEFAULT '',
  makeup_hours NUMERIC(4,1),
  makeup_room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
  makeup_room_code TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- ดัชนีเพิ่มประสิทธิภาพการค้นหาและออกรายงาน
CREATE INDEX IF NOT EXISTS idx_schedules_instructor_sem ON teaching_schedules(instructor_id, semester_id);
CREATE INDEX IF NOT EXISTS idx_requests_semester ON makeup_requests(semester_id);
CREATE INDEX IF NOT EXISTS idx_requests_requester ON makeup_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON makeup_requests(status);
CREATE INDEX IF NOT EXISTS idx_request_items_req ON makeup_request_items(request_id);

-- ฟังก์ชันอัปเดต updated_at อัตโนมัติ
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated ON users;
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

DROP TRIGGER IF EXISTS trg_courses_updated ON courses;
CREATE TRIGGER trg_courses_updated BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

DROP TRIGGER IF EXISTS trg_rooms_updated ON rooms;
CREATE TRIGGER trg_rooms_updated BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

DROP TRIGGER IF EXISTS trg_sections_updated ON sections;
CREATE TRIGGER trg_sections_updated BEFORE UPDATE ON sections FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

DROP TRIGGER IF EXISTS trg_requests_updated ON makeup_requests;
CREATE TRIGGER trg_requests_updated BEFORE UPDATE ON makeup_requests FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

DROP TRIGGER IF EXISTS trg_settings_updated ON system_settings;
CREATE TRIGGER trg_settings_updated BEFORE UPDATE ON system_settings FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- เปิด Row Level Security (RLS) เพื่อความปลอดภัย
-- Backend Node.js ใช้ SUPABASE_SERVICE_ROLE_KEY ซึ่งข้าม RLS อย่างปลอดภัย
-- และป้องกันไม่ให้บุคคลภายนอกใช้ anon key ดึงข้อมูลได้โดยตรง
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE teaching_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE makeup_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE makeup_request_items ENABLE ROW LEVEL SECURITY;
