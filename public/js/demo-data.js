/* ข้อมูลตัวอย่างเริ่มต้น (ใช้เฉพาะกรณีเปิดในโหมดตัวอย่างก่อนตั้งค่า Supabase .env) */
window.DEFAULT_DEMO_DB = {
  settings: {
    id: 1,
    university_name: 'มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ',
    faculty_name: 'คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
    doc_title: 'เอกสารแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย',
    recipient_title: 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
    vice_dean_name: 'นางสาวอโณทัย ทิพเนตร',
    vice_dean_position: 'รองคณบดี',
    default_dept_head_name: 'ผศ.ดร.วิชัย รักเรียน'
  },
  semesters: [
    {
      id: 'sem-1-2569',
      term_code: '1/2569',
      term_name: 'ภาคการศึกษาที่ 1 ปีการศึกษา 2569',
      academic_year: 2569,
      term_number: 1,
      start_date: '2026-06-15',
      end_date: '2026-10-16',
      is_active: false
    },
    {
      id: 'sem-2-2569',
      term_code: '2/2569',
      term_name: 'ภาคการศึกษาที่ 2 ปีการศึกษา 2569',
      academic_year: 2569,
      term_number: 2,
      start_date: '2026-11-02',
      end_date: '2027-03-05',
      is_active: true
    },
    {
      id: 'sem-3-2569',
      term_code: '3/2569',
      term_name: 'ภาคฤดูร้อน ปีการศึกษา 2569',
      academic_year: 2569,
      term_number: 3,
      start_date: '2027-03-22',
      end_date: '2027-05-21',
      is_active: false
    }
  ],
  users: [
    {
      id: 'usr-admin',
      username: 'admin',
      demo_pass: 'admin1234',
      title_prefix: 'นางสาว',
      full_name: 'กัญญาภัทร บริหารงาน',
      email: 'admin@rmutsb-demo.ac.th',
      department: 'งานวิชาการและวิจัย',
      position_title: 'ผู้ดูแลระบบงานวิชาการ',
      role: 'admin',
      phone: '035-709-101',
      is_active: true
    },
    {
      id: 'usr-somchai',
      username: 'aj_somchai',
      demo_pass: 'teacher1234',
      title_prefix: 'ผศ.ดร.',
      full_name: 'สมชาย ใจดี',
      email: 'somchai@rmutsb-demo.ac.th',
      department: 'สาขาวิชาระบบสารสนเทศ',
      position_title: 'อาจารย์ประจำสาขา',
      role: 'instructor',
      phone: '081-234-5678',
      is_active: true
    },
    {
      id: 'usr-suda',
      username: 'aj_suda',
      demo_pass: 'teacher1234',
      title_prefix: 'นางสาว',
      full_name: 'สุดา รัตนพงษ์',
      email: 'suda@rmutsb-demo.ac.th',
      department: 'สาขาวิชาการจัดการ',
      position_title: 'อาจารย์ประจำสาขา',
      role: 'instructor',
      phone: '089-876-5432',
      is_active: true
    },
    {
      id: 'usr-wichai',
      username: 'aj_wichai',
      demo_pass: 'teacher1234',
      title_prefix: 'ผศ.ดร.',
      full_name: 'วิชัย รักเรียน',
      email: 'wichai@rmutsb-demo.ac.th',
      department: 'สาขาวิชาระบบสารสนเทศ',
      position_title: 'หัวหน้าสาขาวิชา',
      role: 'instructor',
      phone: '086-555-1212',
      is_active: true
    }
  ],
  courses: [
    { id: 'crs-1', course_code: '01-311-201', course_name: 'การเขียนโปรแกรมเว็บประยุกต์', credits: '3(2-2-5)', lecture_hours: 2, lab_hours: 2, department: 'สาขาวิชาระบบสารสนเทศ', description: 'พัฒนาเว็บด้วย HTML, CSS, JavaScript และ Node.js', is_active: true },
    { id: 'crs-2', course_code: '01-311-204', course_name: 'ระบบจัดการฐานข้อมูล', credits: '3(2-2-5)', lecture_hours: 2, lab_hours: 2, department: 'สาขาวิชาระบบสารสนเทศ', description: 'การออกแบบฐานข้อมูลเชิงสัมพันธ์และ SQL', is_active: true },
    { id: 'crs-3', course_code: '01-311-305', course_name: 'การวิเคราะห์และออกแบบระบบสารสนเทศ', credits: '3(3-0-6)', lecture_hours: 3, lab_hours: 0, department: 'สาขาวิชาระบบสารสนเทศ', description: 'UML, SDLC และการจัดการโครงการซอฟต์แวร์', is_active: true },
    { id: 'crs-4', course_code: '01-210-101', course_name: 'หลักการจัดการธุรกิจสมัยใหม่', credits: '3(3-0-6)', lecture_hours: 3, lab_hours: 0, department: 'สาขาวิชาการจัดการ', description: 'พื้นฐานการบริหารองค์กรในยุคดิจิทัล', is_active: true },
    { id: 'crs-5', course_code: '01-210-208', course_name: 'การจัดการทรัพยากรมนุษย์', credits: '3(3-0-6)', lecture_hours: 3, lab_hours: 0, department: 'สาขาวิชาการจัดการ', description: 'การสรรหา พัฒนา และรักษาบุคลากร', is_active: true },
    { id: 'crs-6', course_code: '01-311-402', course_name: 'ความมั่นคงปลอดภัยทางไซเบอร์เบื้องต้น', credits: '3(2-2-5)', lecture_hours: 2, lab_hours: 2, department: 'สาขาวิชาระบบสารสนเทศ', description: 'การป้องกันระบบเครือข่ายและเว็บแอปพลิเคชัน', is_active: true }
  ],
  rooms: [
    { id: 'rm-1', room_code: '19-301', room_name: 'ห้องบรรยาย 19-301', building: 'อาคาร 19 คณะบริหารธุรกิจฯ', floor: '3', capacity: 45, room_type: 'ห้องบรรยาย', is_active: true },
    { id: 'rm-2', room_code: '19-402', room_name: 'ห้องปฏิบัติการคอมพิวเตอร์ 2', building: 'อาคาร 19 คณะบริหารธุรกิจฯ', floor: '4', capacity: 40, room_type: 'ห้องปฏิบัติการคอมพิวเตอร์', is_active: true },
    { id: 'rm-3', room_code: '19-405', room_name: 'ห้องปฏิบัติการคอมพิวเตอร์ 5', building: 'อาคาร 19 คณะบริหารธุรกิจฯ', floor: '4', capacity: 35, room_type: 'ห้องปฏิบัติการคอมพิวเตอร์', is_active: true },
    { id: 'rm-4', room_code: '19-204', room_name: 'ห้องบรรยาย 19-204', building: 'อาคาร 19 คณะบริหารธุรกิจฯ', floor: '2', capacity: 60, room_type: 'ห้องบรรยาย', is_active: true },
    { id: 'rm-5', room_code: '18-102', room_name: 'ห้องเรียนรวม 18-102', building: 'อาคาร 18 ศูนย์ภาษาฯ', floor: '1', capacity: 80, room_type: 'ห้องบรรยาย', is_active: true }
  ],
  sections: [
    { id: 'sec-1', section_code: 'IS681N', education_level: 'ปริญญาตรี ภาคปกติ', major: 'ระบบสารสนเทศ', year_level: 2, student_count: 36, advisor_name: 'ผศ.ดร.สมชาย ใจดี', is_active: true },
    { id: 'sec-2', section_code: 'IS671S', education_level: 'ปริญญาตรี ภาคสมทบ', major: 'ระบบสารสนเทศ', year_level: 3, student_count: 28, advisor_name: 'ผศ.ดร.วิชัย รักเรียน', is_active: true },
    { id: 'sec-3', section_code: 'MG681N', education_level: 'ปริญญาตรี ภาคปกติ', major: 'การจัดการ', year_level: 2, student_count: 42, advisor_name: 'นางสาวสุดา รัตนพงษ์', is_active: true },
    { id: 'sec-4', section_code: 'AC682P', education_level: 'ปวส.', major: 'การบัญชี', year_level: 1, student_count: 30, advisor_name: 'นางสาวสุดา รัตนพงษ์', is_active: true },
    { id: 'sec-5', section_code: 'IT691V', education_level: 'ปวช.', major: 'เทคโนโลยีสารสนเทศ', year_level: 1, student_count: 25, advisor_name: 'ผศ.ดร.สมชาย ใจดี', is_active: true }
  ],
  schedules: [
    { id: 'sch-1', semester_id: 'sem-2-2569', instructor_id: 'usr-somchai', course_id: 'crs-1', section_id: 'sec-1', room_id: 'rm-2', day_of_week: 1, start_time: '09:00', end_time: '12:00', hours: 3 },
    { id: 'sch-2', semester_id: 'sem-2-2569', instructor_id: 'usr-somchai', course_id: 'crs-2', section_id: 'sec-1', room_id: 'rm-3', day_of_week: 3, start_time: '13:00', end_time: '16:00', hours: 3 },
    { id: 'sch-3', semester_id: 'sem-2-2569', instructor_id: 'usr-somchai', course_id: 'crs-1', section_id: 'sec-2', room_id: 'rm-2', day_of_week: 6, start_time: '09:00', end_time: '12:00', hours: 3 },
    { id: 'sch-4', semester_id: 'sem-2-2569', instructor_id: 'usr-somchai', course_id: 'crs-6', section_id: 'sec-2', room_id: 'rm-3', day_of_week: 7, start_time: '13:00', end_time: '16:00', hours: 3 },
    { id: 'sch-5', semester_id: 'sem-2-2569', instructor_id: 'usr-suda', course_id: 'crs-4', section_id: 'sec-3', room_id: 'rm-1', day_of_week: 2, start_time: '09:00', end_time: '12:00', hours: 3 },
    { id: 'sch-6', semester_id: 'sem-2-2569', instructor_id: 'usr-suda', course_id: 'crs-5', section_id: 'sec-4', room_id: 'rm-4', day_of_week: 4, start_time: '13:00', end_time: '16:00', hours: 3 },
    { id: 'sch-7', semester_id: 'sem-2-2569', instructor_id: 'usr-wichai', course_id: 'crs-3', section_id: 'sec-1', room_id: 'rm-1', day_of_week: 2, start_time: '13:00', end_time: '16:00', hours: 3 }
  ],
  requests: [
    {
      id: 'req-1',
      doc_no: 'MK-2569-001',
      semester_id: 'sem-2-2569',
      requester_id: 'usr-somchai',
      doc_date: '2026-12-20',
      recipient_title: 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
      requester_prefix: 'ผศ.ดร.',
      requester_name: 'สมชาย ใจดี',
      education_level: 'ปริญญาตรี ภาคปกติ',
      request_type: 'official_trip',
      leave_person_name: '',
      leave_days: null,
      trip_topic: 'เข้าร่วมประชุมวิชาการระดับชาติ ด้านเทคโนโลยีสารสนเทศ',
      trip_evidence_note: 'แนบหนังสือเชิญและคำสั่งไปราชการ',
      trip_location: 'ศูนย์การประชุมแห่งชาติสิริกิติ์ กรุงเทพมหานคร',
      trip_days: 2,
      cancel_reason_text: '',
      detail_level: 'ปริญญาตรี ภาคปกติ',
      block1_date: '2027-01-04',
      block2_date: '2027-01-06',
      status: 'approved',
      dept_head_name: 'ผศ.ดร.วิชัย รักเรียน',
      dept_head_approved_date: '2026-12-22',
      vice_dean_name: 'นางสาวอโณทัย ทิพเนตร',
      vice_dean_approved_date: '2026-12-24',
      review_note: 'อนุมัติตามเสนอ',
      created_at: '2026-12-20T09:00:00Z',
      items: [
        { id: 'it-1', block_index: 1, section_id: 'sec-1', section_code: 'IS681N', room_id: 'rm-2', room_code: '19-402', original_time: '09:00-12:00', original_hours: 3, course_id: 'crs-1', course_name: 'การเขียนโปรแกรมเว็บประยุกต์', substitute_name: 'ผศ.ดร.สมชาย ใจดี', substitute_signature: '', makeup_date: '2027-01-12', makeup_time: '16:30-19:30', makeup_hours: 3, makeup_room_id: 'rm-2', makeup_room_code: '19-402', sort_order: 1 },
        { id: 'it-2', block_index: 2, section_id: 'sec-1', section_code: 'IS681N', room_id: 'rm-3', room_code: '19-405', original_time: '13:00-16:00', original_hours: 3, course_id: 'crs-2', course_name: 'ระบบจัดการฐานข้อมูล', substitute_name: 'ผศ.ดร.สมชาย ใจดี', substitute_signature: '', makeup_date: '2027-01-14', makeup_time: '16:30-19:30', makeup_hours: 3, makeup_room_id: 'rm-3', makeup_room_code: '19-405', sort_order: 1 }
      ]
    },
    {
      id: 'req-2',
      doc_no: 'MK-2569-002',
      semester_id: 'sem-2-2569',
      requester_id: 'usr-somchai',
      doc_date: '2026-12-28',
      recipient_title: 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
      requester_prefix: 'ผศ.ดร.',
      requester_name: 'สมชาย ใจดี',
      education_level: 'ปริญญาตรี ภาคสมทบ',
      request_type: 'cancel_reason',
      leave_person_name: '',
      leave_days: null,
      trip_topic: '',
      trip_evidence_note: '',
      trip_location: '',
      trip_days: null,
      cancel_reason_text: 'ติดภารกิจเป็นคณะกรรมการประเมินคุณภาพการศึกษาภายนอกของมหาวิทยาลัย',
      detail_level: 'ปริญญาตรี ภาคสมทบ',
      block1_date: '2027-01-09',
      block2_date: null,
      status: 'submitted',
      dept_head_name: 'ผศ.ดร.วิชัย รักเรียน',
      dept_head_approved_date: null,
      vice_dean_name: 'นางสาวอโณทัย ทิพเนตร',
      vice_dean_approved_date: null,
      review_note: '',
      created_at: '2026-12-28T10:30:00Z',
      items: [
        { id: 'it-3', block_index: 1, section_id: 'sec-2', section_code: 'IS671S', room_id: 'rm-2', room_code: '19-402', original_time: '09:00-12:00', original_hours: 3, course_id: 'crs-1', course_name: 'การเขียนโปรแกรมเว็บประยุกต์', substitute_name: 'ผศ.ดร.สมชาย ใจดี', substitute_signature: '', makeup_date: '2027-01-16', makeup_time: '16:00-19:00', makeup_hours: 3, makeup_room_id: 'rm-2', makeup_room_code: '19-402', sort_order: 1 }
      ]
    },
    {
      id: 'req-3',
      doc_no: 'MK-2569-003',
      semester_id: 'sem-1-2569',
      requester_id: 'usr-suda',
      doc_date: '2026-08-10',
      recipient_title: 'รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ',
      requester_prefix: 'นางสาว',
      requester_name: 'สุดา รัตนพงษ์',
      education_level: 'ปริญญาตรี ภาคปกติ',
      request_type: 'substitute',
      leave_person_name: 'นางสาวสุดา รัตนพงษ์',
      leave_days: 1,
      trip_topic: '',
      trip_evidence_note: '',
      trip_location: '',
      trip_days: null,
      cancel_reason_text: '',
      detail_level: 'ปริญญาตรี ภาคปกติ',
      block1_date: '2026-08-18',
      block2_date: null,
      status: 'approved',
      dept_head_name: 'ผศ.ดร.วิชัย รักเรียน',
      dept_head_approved_date: '2026-08-12',
      vice_dean_name: 'นางสาวอโณทัย ทิพเนตร',
      vice_dean_approved_date: '2026-08-14',
      review_note: '',
      created_at: '2026-08-10T08:15:00Z',
      items: [
        { id: 'it-4', block_index: 1, section_id: 'sec-3', section_code: 'MG681N', room_id: 'rm-1', room_code: '19-301', original_time: '09:00-12:00', original_hours: 3, course_id: 'crs-4', course_name: 'หลักการจัดการธุรกิจสมัยใหม่', substitute_name: 'ผศ.ดร.วิชัย รักเรียน', substitute_signature: '', makeup_date: '2026-08-25', makeup_time: '13:00-16:00', makeup_hours: 3, makeup_room_id: 'rm-4', makeup_room_code: '19-204', sort_order: 1 }
      ]
    }
  ]
};
