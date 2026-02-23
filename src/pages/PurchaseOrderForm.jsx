import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase.js'
import { generateDocPrefix, formatCurrency } from '../lib/dateUtils.js'
import ThaiDateInput from '../components/ThaiDateInput.jsx'
import {
    ArrowLeft,
    Save,
    Plus,
    Trash2,
    User,
    Phone,
    Mail,
    Building2,
    Calendar,
    FileText,
    Hash
} from 'lucide-react'

function PurchaseOrderForm({ order, addToast, onClose }) {
    const isEditing = !!order

    const [suppliers, setSuppliers] = useState([])
    const [warehouses, setWarehouses] = useState([])
    const [products, setProducts] = useState([])
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        warehouse_id: order?.warehouse_id || '',
        po_number: order?.po_number || '',
        supplier_id: order?.supplier_id || '',
        order_date: order?.order_date || new Date().toISOString().split('T')[0],
        expected_date: order?.expected_date || '',
        credit_days: order?.credit_days || 0,
        buyer_name: order?.buyer_name || '',
        status: order?.status || 'draft',
        notes: order?.notes || '',
        discount_percent: order?.discount_percent || 0,
        vat_percent: order?.vat_percent || 7,
        include_vat: order?.include_vat !== false,
    })
    const [items, setItems] = useState([])
    const [loadingItems, setLoadingItems] = useState(false)

    useEffect(() => {
        fetchSuppliers()
        fetchWarehouses()
        fetchProducts()
        if (isEditing) {
            fetchItems()
        } else {
            generatePONumber()
        }
    }, [])

    const generatePONumber = async () => {
        const prefix = generateDocPrefix('PO')
        const { data } = await supabase
            .from('purchase_orders')
            .select('po_number')
            .like('po_number', `${prefix}%`)
            .order('po_number', { ascending: false })
            .limit(1)

        let nextNum = 1
        if (data && data.length > 0) {
            const last = data[0].po_number
            const lastNum = parseInt(last.slice(-4)) || 0
            nextNum = lastNum + 1
        }
        setFormData(prev => ({ ...prev, po_number: `${prefix}${String(nextNum).padStart(4, '0')}` }))
    }

    const fetchSuppliers = async () => {
        const { data } = await supabase.from('suppliers').select('*').order('name')
        setSuppliers(data || [])
    }

    const fetchWarehouses = async () => {
        const { data } = await supabase.from('warehouses').select('*').order('name')
        setWarehouses(data || [])
    }

    const fetchProducts = async () => {
        const { data } = await supabase.from('products').select('*').order('name')
        setProducts(data || [])
    }

    const fetchItems = async () => {
        setLoadingItems(true)
        const { data } = await supabase
            .from('purchase_order_items')
            .select('*')
            .eq('po_id', order.id)
            .order('sort_order')
        setItems((data || []).map(item => ({
            ...item,
            _key: item.id
        })))
        setLoadingItems(false)
    }

    const selectedSupplier = useMemo(() => {
        return suppliers.find(s => s.id === formData.supplier_id) || null
    }, [suppliers, formData.supplier_id])

    // Calculate totals
    const subtotal = useMemo(() => {
        return items.reduce((sum, item) => sum + (parseFloat(item.total_price) || 0), 0)
    }, [items])

    const discountAmount = useMemo(() => {
        return subtotal * (parseFloat(formData.discount_percent) || 0) / 100
    }, [subtotal, formData.discount_percent])

    const vatBase = subtotal - discountAmount
    const vatAmount = vatBase * (parseFloat(formData.vat_percent) || 0) / 100
    const totalAmount = formData.include_vat ? vatBase + vatAmount : vatBase

    // formatCurrency ถูก import จาก dateUtils.js แล้ว

    // Item handlers
    const addItem = () => {
        setItems(prev => [...prev, {
            _key: Date.now(),
            product_id: '',
            product_name: '',
            description: '',
            quantity: 1,
            unit: 'ชิ้น',
            unit_price: 0,
            total_price: 0,
            sort_order: prev.length
        }])
    }

    const updateItem = (index, field, value) => {
        setItems(prev => {
            const updated = [...prev]
            updated[index] = { ...updated[index], [field]: value }

            // Auto-calculate total
            if (field === 'quantity' || field === 'unit_price') {
                const qty = parseFloat(field === 'quantity' ? value : updated[index].quantity) || 0
                const price = parseFloat(field === 'unit_price' ? value : updated[index].unit_price) || 0
                updated[index].total_price = qty * price
            }

            // If selecting product, fill in name and price
            if (field === 'product_id' && value) {
                const product = products.find(p => p.id === value)
                if (product) {
                    updated[index].product_name = product.name
                    updated[index].unit_price = product.price
                    updated[index].total_price = (parseFloat(updated[index].quantity) || 1) * product.price
                }
            }

            return updated
        })
    }

    const removeItem = (index) => {
        setItems(prev => prev.filter((_, i) => i !== index))
    }

    const handleSave = async (status) => {
        if (!formData.supplier_id) {
            addToast('กรุณาเลือกผู้จำหน่าย', 'error')
            return
        }
        if (items.length === 0) {
            addToast('กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'error')
            return
        }

        setSaving(true)
        try {
            const poData = {
                warehouse_id: formData.warehouse_id || null,
                po_number: formData.po_number,
                supplier_id: formData.supplier_id,
                order_date: formData.order_date,
                expected_date: formData.expected_date || null,
                credit_days: parseInt(formData.credit_days) || 0,
                buyer_name: formData.buyer_name || null,
                status: status || formData.status,
                notes: formData.notes || null,
                subtotal,
                discount_percent: parseFloat(formData.discount_percent) || 0,
                discount_amount: discountAmount,
                vat_percent: parseFloat(formData.vat_percent) || 0,
                vat_amount: vatAmount,
                total_amount: totalAmount,
                include_vat: formData.include_vat,
            }

            let poId = order?.id

            if (isEditing) {
                const { error } = await supabase.from('purchase_orders').update(poData).eq('id', order.id)
                if (error) throw error
                // Delete old items & re-insert
                await supabase.from('purchase_order_items').delete().eq('po_id', order.id)
            } else {
                const { data, error } = await supabase.from('purchase_orders').insert([poData]).select()
                if (error) throw error
                poId = data[0].id
            }

            // Insert items
            if (items.length > 0) {
                const itemsData = items.map((item, i) => ({
                    po_id: poId,
                    product_id: item.product_id || null,
                    product_name: item.product_name,
                    description: item.description || null,
                    quantity: parseFloat(item.quantity) || 0,
                    unit: item.unit || 'ชิ้น',
                    unit_price: parseFloat(item.unit_price) || 0,
                    total_price: parseFloat(item.total_price) || 0,
                    sort_order: i,
                }))
                const { error: itemsError } = await supabase.from('purchase_order_items').insert(itemsData)
                if (itemsError) throw itemsError
            }

            addToast(isEditing ? 'แก้ไขใบสั่งซื้อสำเร็จ!' : 'สร้างใบสั่งซื้อสำเร็จ!', 'success')
            onClose()
        } catch (err) {
            addToast('เกิดข้อผิดพลาด: ' + err.message, 'error')
        } finally {
            setSaving(false)
        }
    }

    const statusOptions = [
        { value: 'draft', label: 'ร่าง' },
        { value: 'pending', label: 'รออนุมัติ' },
        { value: 'approved', label: 'อนุมัติ' },
        { value: 'completed', label: 'เสร็จสิ้น' },
        { value: 'cancelled', label: 'ยกเลิก' },
    ]

    const statusColors = {
        draft: 'neutral', pending: 'warning', approved: 'success', completed: 'info', cancelled: 'danger'
    }

    return (
        <div className="po-form-page">
            {/* === Header === */}
            <div className="po-form-header">
                <div className="po-form-header-left">
                    <button className="btn btn-secondary" onClick={onClose} style={{ marginRight: '12px' }}>
                        <ArrowLeft size={16} />
                        กลับ
                    </button>
                    <div>
                        <h2 className="po-form-title">
                            <FileText size={22} />
                            {isEditing ? 'แก้ไขใบสั่งซื้อ' : 'สร้างใบสั่งซื้อ'}
                        </h2>
                        <div className="po-form-number-row">
                            <span className="po-number-display">{formData.po_number}</span>
                            <span className={`badge ${statusColors[formData.status]}`}>
                                {statusOptions.find(s => s.value === formData.status)?.label}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="po-form-header-right">
                    <select
                        className="filter-select"
                        value={formData.status}
                        onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    >
                        {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    <button className="btn btn-primary" onClick={() => handleSave(formData.status)} disabled={saving}>
                        <Save size={16} />
                        {saving ? 'กำลังบันทึก...' : 'บันทึกเอกสาร'}
                    </button>
                </div>
            </div>

            {/* === Supplier & Summary Row === */}
            <div className="po-form-top-grid">
                {/* Left: Supplier */}
                <div className="po-card">
                    <div className="po-card-title">ชื่อผู้จำหน่าย</div>
                    <select
                        className="form-control"
                        value={formData.supplier_id}
                        onChange={(e) => setFormData(prev => ({ ...prev, supplier_id: e.target.value }))}
                    >
                        <option value="">-- เลือกผู้จำหน่าย --</option>
                        {suppliers.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>

                    {selectedSupplier && (
                        <div className="po-supplier-details">
                            <div className="po-supplier-info-card">
                                <div className="po-supplier-address">{selectedSupplier.address || '-'}</div>
                                {selectedSupplier.tax_id && (
                                    <div className="po-supplier-row">
                                        <Hash size={13} />
                                        <span>เลขประจำตัวผู้เสียภาษี: {selectedSupplier.tax_id}</span>
                                    </div>
                                )}
                                {selectedSupplier.phone && (
                                    <div className="po-supplier-row">
                                        <Phone size={13} />
                                        <span>{selectedSupplier.phone}</span>
                                    </div>
                                )}
                            </div>
                            <div className="po-supplier-contact">
                                <div className="po-supplier-contact-title">ข้อมูลผู้ติดต่อ</div>
                                {selectedSupplier.contact_name && (
                                    <div className="po-supplier-row">
                                        <User size={13} />
                                        <span>ผู้ติดต่อ: {selectedSupplier.contact_name}</span>
                                    </div>
                                )}
                                {selectedSupplier.contact_phone && (
                                    <div className="po-supplier-row">
                                        <Phone size={13} />
                                        <span>โทร: {selectedSupplier.contact_phone}</span>
                                    </div>
                                )}
                                {selectedSupplier.contact_email && (
                                    <div className="po-supplier-row">
                                        <Mail size={13} />
                                        <span>อีเมล: {selectedSupplier.contact_email}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Summary + Dates */}
                <div className="po-card">
                    <div className="po-total-display">
                        <div className="po-total-label">จำนวนเงินรวมทั้งสิ้น</div>
                        <div className="po-total-amount">{formatCurrency(totalAmount)}</div>
                    </div>
                    <div className="po-dates-grid">
                        <div className="po-date-field">
                            <label>วันที่:</label>
                            <ThaiDateInput
                                value={formData.order_date}
                                onChange={(val) => setFormData(prev => ({ ...prev, order_date: val }))}
                            />
                        </div>
                        <div className="po-date-field">
                            <label>เครดิต (วัน):</label>
                            <input
                                type="number"
                                className="form-control"
                                value={formData.credit_days}
                                onChange={(e) => setFormData(prev => ({ ...prev, credit_days: e.target.value }))}
                            />
                        </div>
                        <div className="po-date-field">
                            <label>ครบกำหนด:</label>
                            <ThaiDateInput
                                value={formData.expected_date}
                                onChange={(val) => setFormData(prev => ({ ...prev, expected_date: val }))}
                            />
                        </div>
                        <div className="po-date-field">
                            <label>ผู้สั่งซื้อ:</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="ชื่อผู้สั่งซื้อ"
                                value={formData.buyer_name}
                                onChange={(e) => setFormData(prev => ({ ...prev, buyer_name: e.target.value }))}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* === Warehouse & Notes === */}
            <div className="po-form-notes-grid">
                <div className="po-card">
                    <div className="po-card-title">คลังสินค้า (ระบุในใบสั่งซื้อ)</div>
                    <select
                        className="form-control"
                        value={formData.warehouse_id}
                        onChange={(e) => setFormData(prev => ({ ...prev, warehouse_id: e.target.value }))}
                    >
                        <option value="">-- เลือกคลังสินค้า --</option>
                        {warehouses.map(w => (
                            <option key={w.id} value={w.id}>{w.name} ({w.code})</option>
                        ))}
                    </select>
                </div>
                <div className="po-card">
                    <div className="po-card-title">รายละเอียด / หมายเหตุ</div>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="รายละเอียดเพิ่มเติม..."
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    />
                </div>
            </div>

            {/* === Items Table === */}
            <div className="po-card">
                <div className="po-items-header">
                    <div className="po-card-title">รายการสินค้า</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <label style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                            <input
                                type="checkbox"
                                checked={formData.include_vat}
                                onChange={(e) => setFormData(prev => ({ ...prev, include_vat: e.target.checked }))}
                                style={{ marginRight: '6px' }}
                            />
                            ราคารวมภาษี
                        </label>
                    </div>
                </div>

                <div className="data-table-wrapper">
                    <table className="data-table po-items-table">
                        <thead>
                            <tr>
                                <th style={{ width: '50px' }}>ลำดับ</th>
                                <th>ชื่อสินค้า / รายละเอียด</th>
                                <th style={{ width: '100px' }}>จำนวน</th>
                                <th style={{ width: '80px' }}>หน่วย</th>
                                <th style={{ width: '120px' }}>ราคาต่อหน่วย</th>
                                <th style={{ width: '130px' }}>ราคารวม</th>
                                <th style={{ width: '50px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, index) => (
                                <tr key={item._key || item.id}>
                                    <td style={{ textAlign: 'center', color: 'var(--text-tertiary)' }}>{index + 1}</td>
                                    <td>
                                        <select
                                            className="form-control po-item-select"
                                            value={item.product_id || ''}
                                            onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                                        >
                                            <option value="">-- เลือกหรือพิมพ์ชื่อ --</option>
                                            {products.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                        <input
                                            type="text"
                                            className="form-control po-item-desc"
                                            placeholder="รายละเอียดเพิ่มเติม..."
                                            value={item.description || ''}
                                            onChange={(e) => updateItem(index, 'description', e.target.value)}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            className="form-control"
                                            value={item.quantity}
                                            min="0"
                                            step="0.01"
                                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={item.unit}
                                            onChange={(e) => updateItem(index, 'unit', e.target.value)}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            className="form-control"
                                            value={item.unit_price}
                                            min="0"
                                            step="0.01"
                                            onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                                        />
                                    </td>
                                    <td className="price-cell" style={{ fontWeight: 600 }}>
                                        {formatCurrency(item.total_price)}
                                    </td>
                                    <td>
                                        <button className="action-btn danger" onClick={() => removeItem(index)}>
                                            <Trash2 />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="po-add-row">
                    <button className="btn btn-secondary" onClick={addItem}>
                        <Plus size={16} />
                        เพิ่มแถวรายการ
                    </button>
                </div>

                {/* Totals */}
                <div className="po-totals">
                    <div className="po-totals-row">
                        <span>รวมเป็นเงิน</span>
                        <span>{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="po-totals-row">
                        <span>
                            ส่วนลด
                            <input
                                type="number"
                                className="po-discount-input"
                                value={formData.discount_percent}
                                min="0"
                                max="100"
                                step="0.01"
                                onChange={(e) => setFormData(prev => ({ ...prev, discount_percent: e.target.value }))}
                            />
                            %
                        </span>
                        <span>{formatCurrency(discountAmount)}</span>
                    </div>
                    {formData.include_vat && (
                        <div className="po-totals-row">
                            <span>
                                VAT
                                <input
                                    type="number"
                                    className="po-discount-input"
                                    value={formData.vat_percent}
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    onChange={(e) => setFormData(prev => ({ ...prev, vat_percent: e.target.value }))}
                                />
                                %
                            </span>
                            <span>{formatCurrency(vatAmount)}</span>
                        </div>
                    )}
                    <div className="po-totals-row po-grand-total">
                        <span>ยอดรวมทั้งสิ้น</span>
                        <span>{formatCurrency(totalAmount)}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PurchaseOrderForm
