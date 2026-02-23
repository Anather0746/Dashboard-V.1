-- เพิ่มคอลัมน์ warehouse_id ในตาราง purchase_orders
ALTER TABLE purchase_orders 
ADD COLUMN IF NOT EXISTS warehouse_id UUID REFERENCES warehouses(id);

-- เพิ่มคำอธิบาย (Optional)
COMMENT ON COLUMN purchase_orders.warehouse_id IS 'คลังสินค้าที่ระบุในใบสั่งซื้อ';
