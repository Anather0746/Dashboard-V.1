import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

function ProductModal({ product, categories, warehouses, onSave, onClose }) {
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        description: '',
        quantity: 0,
        price: 0,
        category: '',
        warehouse_id: ''
    })
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)

    const isEditing = !!product

    useEffect(() => {
        if (product) {
            setFormData({
                name: product.name || '',
                sku: product.sku || '',
                description: product.description || '',
                quantity: product.quantity || 0,
                price: product.price || 0,
                category: product.category || '',
                warehouse_id: product.warehouse_id || ''
            })
        }
    }, [product])

    const validate = () => {
        const newErrors = {}
        if (!formData.name.trim()) newErrors.name = 'กรุณากรอกชื่อสินค้า'
        if (!formData.sku.trim()) newErrors.sku = 'กรุณากรอกรหัสสินค้า (SKU)'
        if (formData.quantity < 0) newErrors.quantity = 'จำนวนต้องไม่ติดลบ'
        if (formData.price < 0) newErrors.price = 'ราคาต้องไม่ติดลบ'
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validate()) return

        setSaving(true)
        await onSave({
            name: formData.name.trim(),
            sku: formData.sku.trim(),
            description: formData.description.trim(),
            quantity: parseInt(formData.quantity, 10),
            price: parseFloat(formData.price),
            category: formData.category.trim() || null,
            warehouse_id: formData.warehouse_id || null
        })
        setSaving(false)
    }

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }))
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{isEditing ? '✏️ แก้ไขสินค้า' : '➕ เพิ่มสินค้าใหม่'}</h3>
                    <button className="modal-close" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label>ชื่อสินค้า *</label>
                            <input
                                className="form-control"
                                type="text"
                                placeholder="เช่น น้ำดื่มตรา XYZ 600 ml"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                            />
                            {errors.name && <div className="form-error">{errors.name}</div>}
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>รหัสสินค้า (SKU) *</label>
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="เช่น WATER-001"
                                    value={formData.sku}
                                    onChange={(e) => handleChange('sku', e.target.value)}
                                    disabled={isEditing}
                                />
                                {errors.sku && <div className="form-error">{errors.sku}</div>}
                            </div>

                            <div className="form-group">
                                <label>คลังสินค้า</label>
                                <select
                                    className="form-control"
                                    value={formData.warehouse_id}
                                    onChange={(e) => handleChange('warehouse_id', e.target.value)}
                                >
                                    <option value="">-- เลือกคลังสินค้า --</option>
                                    {warehouses.map(wh => (
                                        <option key={wh.id} value={wh.id}>{wh.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>จำนวนคงเหลือ *</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={formData.quantity}
                                    onChange={(e) => handleChange('quantity', e.target.value)}
                                />
                                {errors.quantity && <div className="form-error">{errors.quantity}</div>}
                            </div>

                            <div className="form-group">
                                <label>ราคาต่อหน่วย (บาท) *</label>
                                <input
                                    className="form-control"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={formData.price}
                                    onChange={(e) => handleChange('price', e.target.value)}
                                />
                                {errors.price && <div className="form-error">{errors.price}</div>}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>รายละเอียด</label>
                            <textarea
                                className="form-control"
                                placeholder="คำอธิบายเพิ่มเติมเกี่ยวกับสินค้า..."
                                value={formData.description}
                                onChange={(e) => handleChange('description', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            ยกเลิก
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'กำลังบันทึก...' : (isEditing ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้า')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default ProductModal
