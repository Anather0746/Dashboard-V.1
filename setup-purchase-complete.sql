-- =============================================
-- SQL SETUP ชุดสมบูรณ์สำหรับระบบเอกสารซื้อ (Purchase System)
-- รวมทั้งการสร้างตารางและข้อมูลตัวอย่างร้านค้าล่าสุด
-- =============================================

-- 1. ตาราง Suppliers (ผู้จำหน่าย)
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  tax_id TEXT,
  phone TEXT,
  contact_name TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all on suppliers" ON suppliers FOR ALL USING (true) WITH CHECK (true);

-- 2. ตาราง Purchase Orders (ใบสั่งซื้อ)
CREATE TABLE IF NOT EXISTS purchase_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  po_number TEXT NOT NULL UNIQUE,
  supplier_id UUID REFERENCES suppliers(id),
  warehouse_id UUID REFERENCES warehouses(id), -- เพิ่มคอลัมน์คลังสินค้า
  order_date DATE DEFAULT CURRENT_DATE,
  expected_date DATE,
  credit_days INTEGER DEFAULT 0,
  buyer_name TEXT,
  status TEXT DEFAULT 'draft',
  notes TEXT,
  subtotal DECIMAL(12, 2) DEFAULT 0,
  discount_percent DECIMAL(5, 2) DEFAULT 0,
  discount_amount DECIMAL(12, 2) DEFAULT 0,
  vat_percent DECIMAL(5, 2) DEFAULT 7,
  vat_amount DECIMAL(12, 2) DEFAULT 0,
  total_amount DECIMAL(12, 2) DEFAULT 0,
  include_vat BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all on purchase_orders" ON purchase_orders FOR ALL USING (true) WITH CHECK (true);

-- 3. ตาราง Purchase Order Items (รายการสินค้าในใบสั่งซื้อ)
CREATE TABLE IF NOT EXISTS purchase_order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  po_id UUID REFERENCES purchase_orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  product_name TEXT NOT NULL,
  description TEXT,
  quantity DECIMAL(12, 2) NOT NULL DEFAULT 0,
  unit TEXT DEFAULT 'ชิ้น',
  unit_price DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total_price DECIMAL(12, 2) NOT NULL DEFAULT 0,
  sort_order INTEGER DEFAULT 0
);

ALTER TABLE purchase_order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all on po_items" ON purchase_order_items FOR ALL USING (true) WITH CHECK (true);

-- 4. ข้อมูลตัวอย่างผู้จำหน่าย
INSERT INTO suppliers (name, address, tax_id, phone, contact_name, contact_phone, contact_email) VALUES
  ('บริษัท พวกเราเอง จำกัด', '101/10 ถนนเจริญกรุง บางรัก กทม. 10500', '0105551027405', '02-123-4567', 'วิไลพร ใจดี', '089-654-3782', 'dear@gmail.com'),
  ('บริษัท สินค้าดี จำกัด', '55/3 ถนนสุขุมวิท คลองเตย กทม. 10110', '0105562034521', '02-987-6543', 'สมชาย มั่นคง', '081-234-5678', 'somchai@sinkhadi.co.th'),
  ('ร้านรุ่งเรืองพานิช (ตัวอย่าง)', '123 หมู่ 4 ต.ในเมือง อ.เมือง จ.เชียงใหม่ 50000', '0505561001234', '053-211-122', 'คุณสมพงษ์', '081-111-2222', 'rungrueng@example.com');
