-- =============================================
-- สร้างตาราง products สำหรับระบบบันทึกคลังสินค้า
-- ให้นำ SQL นี้ไปรันใน Supabase > SQL Editor
-- =============================================

-- 1. สร้างตาราง products
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT NOT NULL UNIQUE,
  description TEXT,
  quantity INTEGER NOT NULL DEFAULT 0,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  category TEXT,
  warehouse_id UUID REFERENCES warehouses(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. เปิดใช้ Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- 3. สร้าง Policy อนุญาตให้ทุกคนอ่านและเขียนได้ (สำหรับทดสอบ)
-- ⚠️ ในระบบจริงควรกำหนด Policy ที่ปลอดภัยกว่านี้
CREATE POLICY "Allow all operations" ON products
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- 4. เพิ่มข้อมูลตัวอย่าง (ลบส่วนนี้ออกถ้าไม่ต้องการ)
INSERT INTO products (name, sku, description, quantity, price, category) VALUES
  ('น้ำดื่ม ตรา ABC 600ml', 'DRINK-001', 'น้ำดื่มบริสุทธิ์ ขนาด 600ml', 120, 7.00, 'เครื่องดื่ม'),
  ('บะหมี่กึ่งสำเร็จรูป รสต้มยำ', 'FOOD-001', 'บะหมี่กึ่งสำเร็จรูป ซองเดี่ยว', 250, 6.00, 'อาหาร'),
  ('สบู่เหลว 500ml', 'CLEAN-001', 'สบู่เหลวอาบน้ำ กลิ่นลาเวนเดอร์', 45, 89.00, 'ของใช้'),
  ('กระดาษ A4 (1 รีม)', 'OFFICE-001', 'กระดาษ A4 80 แกรม 500 แผ่น', 30, 125.00, 'อุปกรณ์สำนักงาน'),
  ('ปากกาลูกลื่น สีน้ำเงิน', 'OFFICE-002', 'ปากกาลูกลื่น ขนาด 0.5mm', 5, 12.00, 'อุปกรณ์สำนักงาน'),
  ('แบตเตอรี่ AA 4 ก้อน', 'ELEC-001', 'แบตเตอรี่ขนาด AA แพ็ค 4 ก้อน', 0, 55.00, 'อิเล็กทรอนิกส์');
