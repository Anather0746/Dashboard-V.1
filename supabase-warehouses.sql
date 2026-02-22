-- =============================================
-- สร้างตาราง warehouses สำหรับจัดการคลังสินค้า
-- ให้นำ SQL นี้ไปรันใน Supabase > SQL Editor
-- =============================================

CREATE TABLE IF NOT EXISTS warehouses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  purpose TEXT,
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  contact_line_id TEXT,
  is_default BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on warehouses" ON warehouses
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- ข้อมูลเริ่มต้น: คลังหลัก
INSERT INTO warehouses (name, code, purpose, contact_name, is_default, status) VALUES
  ('คลังหลัก', 'WH-MAIN', 'คลังเก็บสินค้าหลักของบริษัท', 'ผู้ดูแลระบบ', true, 'active');
