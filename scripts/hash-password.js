/**
 * สร้างรหัสผ่านแบบ scrypt สำหรับใส่ในตาราง users บน Supabase
 * วิธีใช้: npm run hash -- รหัสผ่านที่ต้องการ
 */
const crypto = require('crypto');

const password = process.argv[2];
if (!password) {
  console.log('วิธีใช้งาน: npm run hash -- <รหัสผ่าน>');
  console.log('ตัวอย่าง: npm run hash -- MyStrongPass2026');
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const derived = crypto.scryptSync(password, salt, 64, {
  N: 16384,
  r: 8,
  p: 1,
  maxmem: 64 * 1024 * 1024
});
console.log(`scrypt$${salt}$${derived.toString('hex')}`);
