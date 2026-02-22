import { useState } from 'react'
import { X } from 'lucide-react'

function WarehouseModal({ warehouse, onSave, onClose }) {
    const [formData, setFormData] = useState({
        name: warehouse?.name || '',
        code: warehouse?.code || '',
        purpose: warehouse?.purpose || '',
        contact_name: warehouse?.contact_name || '',
        contact_email: warehouse?.contact_email || '',
        contact_phone: warehouse?.contact_phone || '',
        contact_line_id: warehouse?.contact_line_id || '',
    })
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)

    const isEditing = !!warehouse

    const validate = () => {
        const newErrors = {}
        if (!formData.name.trim()) newErrors.name = 'กรุณากรอกชื่อคลังสินค้า'
        if (!formData.code.trim()) newErrors.code = 'กรุณากรอกรหัสคลังสินค้า'
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validate()) return

        setSaving(true)
        await onSave({
            name: formData.name.trim(),
            code: formData.code.trim(),
            purpose: formData.purpose.trim() || null,
            contact_name: formData.contact_name.trim() || null,
            contact_email: formData.contact_email.trim() || null,
            contact_phone: formData.contact_phone.trim() || null,
            contact_line_id: formData.contact_line_id.trim() || null,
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
            <div className="modal" style={{ maxWidth: '620px' }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{isEditing ? '✏️ แก้ไขคลังสินค้า' : '🏗️ สร้างคลังสินค้าใหม่'}</h3>
                    <button className="modal-close" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {/* ข้อมูลคลัง */}
                        <div className="form-section-label">ข้อมูลคลังสินค้า</div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>ชื่อคลังสินค้า *</label>
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="เช่น คลังสาขา 2"
                                    value={formData.name}
                                    onChange={(e) => handleChange('name', e.target.value)}
                                />
                                {errors.name && <div className="form-error">{errors.name}</div>}
                            </div>

                            <div className="form-group">
                                <label>รหัสคลังสินค้า *</label>
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="เช่น WH-002"
                                    value={formData.code}
                                    onChange={(e) => handleChange('code', e.target.value)}
                                    disabled={isEditing}
                                />
                                {errors.code && <div className="form-error">{errors.code}</div>}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>จุดประสงค์การใช้งาน</label>
                            <textarea
                                className="form-control"
                                placeholder="เช่น สำหรับเก็บสินค้าสาขาภาคเหนือ"
                                value={formData.purpose}
                                onChange={(e) => handleChange('purpose', e.target.value)}
                            />
                        </div>

                        {/* ข้อมูลผู้ดูแล */}
                        <div className="form-section-label" style={{ marginTop: '8px' }}>ชื่อผู้ติดต่อ / ผู้ดูแลคลัง</div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>ชื่อผู้ติดต่อ / ผู้ดูแล</label>
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="เช่น สมชาย ใจดี"
                                    value={formData.contact_name}
                                    onChange={(e) => handleChange('contact_name', e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label>อีเมล</label>
                                <input
                                    className="form-control"
                                    type="email"
                                    placeholder="เช่น somchai@email.com"
                                    value={formData.contact_email}
                                    onChange={(e) => handleChange('contact_email', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>เบอร์โทรศัพท์</label>
                                <input
                                    className="form-control"
                                    type="tel"
                                    placeholder="เช่น 081-234-5678"
                                    value={formData.contact_phone}
                                    onChange={(e) => handleChange('contact_phone', e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label>Line ID</label>
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="เช่น @somchai"
                                    value={formData.contact_line_id}
                                    onChange={(e) => handleChange('contact_line_id', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            ยกเลิก
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'กำลังบันทึก...' : (isEditing ? 'บันทึกการแก้ไข' : 'สร้างคลังสินค้า')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default WarehouseModal
