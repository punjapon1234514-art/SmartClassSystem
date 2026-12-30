require('dotenv').config();
const app = require('./src/app');

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  const configured = Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  console.log('====================================================');
  console.log('  ระบบสอนชดเชย มทร.สุวรรณภูมิ (Navy & Gold Edition)');
  console.log(`  เปิดใช้งานที่: http://localhost:${PORT}`);
  console.log(`  สถานะ Supabase: ${configured ? 'เชื่อมต่อแล้ว' : 'ยังไม่ตั้งค่า .env (ใช้โหมดตัวอย่างข้อมูลชั่วคราว)'}`);
  console.log('====================================================');
});
