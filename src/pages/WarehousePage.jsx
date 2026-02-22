import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
import WarehouseModal from '../components/WarehouseModal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import {
    Warehouse,
    Plus,
    Edit3,
    Trash2,
    RefreshCw,
    MapPin,
    User,
    Mail,
    Phone,
    MessageCircle,
    CheckCircle,
    Star
} from 'lucide-react'

function WarehousePage({ addToast }) {
    const [warehouses, setWarehouses] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingWarehouse, setEditingWarehouse] = useState(null)
    const [showConfirm, setShowConfirm] = useState(false)
    const [deletingWarehouse, setDeletingWarehouse] = useState(null)

    useEffect(() => {
        fetchWarehouses()
    }, [])

    const fetchWarehouses = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('warehouses')
                .select('*')
                .order('is_default', { ascending: false })
                .order('created_at', { ascending: true })

            if (error) throw error
            setWarehouses(data || [])
        } catch (err) {
            addToast('โหลดข้อมูลคลังล้มเหลว: ' + err.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async (warehouseData) => {
        try {
            if (editingWarehouse) {
                const { error } = await supabase
                    .from('warehouses')
                    .update(warehouseData)
                    .eq('id', editingWarehouse.id)

                if (error) throw error
                addToast('แก้ไขคลังสินค้าสำเร็จ!', 'success')
            } else {
                const { error } = await supabase
                    .from('warehouses')
                    .insert([warehouseData])

                if (error) throw error
                addToast('สร้างคลังสินค้าสำเร็จ!', 'success')
            }

            setShowModal(false)
            setEditingWarehouse(null)
            fetchWarehouses()
        } catch (err) {
            addToast('เกิดข้อผิดพลาด: ' + err.message, 'error')
        }
    }

    const handleDelete = async () => {
        if (!deletingWarehouse) return
        if (deletingWarehouse.is_default) {
            addToast('ไม่สามารถลบคลังหลักได้', 'error')
            setShowConfirm(false)
            setDeletingWarehouse(null)
            return
        }
        try {
            const { error } = await supabase
                .from('warehouses')
                .delete()
                .eq('id', deletingWarehouse.id)

            if (error) throw error
            addToast('ลบคลังสินค้าสำเร็จ!', 'success')
            fetchWarehouses()
        } catch (err) {
            addToast('ลบไม่สำเร็จ: ' + err.message, 'error')
        } finally {
            setShowConfirm(false)
            setDeletingWarehouse(null)
        }
    }

    const openEditModal = (wh) => {
        setEditingWarehouse(wh)
        setShowModal(true)
    }

    const openAddModal = () => {
        setEditingWarehouse(null)
        setShowModal(true)
    }

    const openDeleteConfirm = (wh) => {
        setDeletingWarehouse(wh)
        setShowConfirm(true)
    }

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
    }

    return (
        <>
            <div className="page-header">
                <h2>คลังสินค้า</h2>
                <p>จัดการคลังสินค้าทั้งหมดในระบบ</p>
            </div>

            <div className="data-section" style={{ marginBottom: 'var(--spacing-lg)' }}>
                <div className="data-header">
                    <h3>🏭 คลังสินค้าทั้งหมด ({warehouses.length})</h3>
                    <div className="data-actions">
                        <button className="btn btn-secondary" onClick={fetchWarehouses}>
                            <RefreshCw size={16} />
                        </button>
                        <button className="btn btn-primary" onClick={openAddModal}>
                            <Plus size={16} />
                            สร้างคลังใหม่
                        </button>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="loading-spinner"><div className="spinner"></div></div>
            ) : warehouses.length === 0 ? (
                <div className="data-section">
                    <div className="empty-state">
                        <Warehouse size={64} />
                        <h3>ยังไม่มีคลังสินค้า</h3>
                        <p>เริ่มสร้างคลังสินค้าแรกกันเลย!</p>
                        <button className="btn btn-primary btn-lg" onClick={openAddModal}>
                            <Plus size={16} />
                            สร้างคลังใหม่
                        </button>
                    </div>
                </div>
            ) : (
                <div className="warehouse-grid">
                    {warehouses.map(wh => (
                        <div className={`warehouse-card ${wh.is_default ? 'default' : ''}`} key={wh.id}>
                            <div className="warehouse-card-header">
                                <div className="warehouse-card-title">
                                    <Warehouse size={20} />
                                    <div>
                                        <h4>{wh.name}</h4>
                                        <span className="warehouse-code">{wh.code}</span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    {wh.is_default && (
                                        <span className="badge success" style={{ gap: '4px', display: 'inline-flex', alignItems: 'center' }}>
                                            <Star size={12} />
                                            คลังหลัก
                                        </span>
                                    )}
                                    <span className={`badge ${wh.status === 'active' ? 'success' : 'neutral'}`}>
                                        {wh.status === 'active' ? 'ใช้งาน' : 'ปิด'}
                                    </span>
                                </div>
                            </div>

                            {wh.purpose && (
                                <div className="warehouse-card-purpose">
                                    <MapPin size={14} />
                                    <span>{wh.purpose}</span>
                                </div>
                            )}

                            <div className="warehouse-card-contact">
                                <div className="warehouse-contact-title">ผู้ดูแลคลัง</div>
                                {wh.contact_name && (
                                    <div className="warehouse-contact-item">
                                        <User size={14} />
                                        <span>{wh.contact_name}</span>
                                    </div>
                                )}
                                {wh.contact_email && (
                                    <div className="warehouse-contact-item">
                                        <Mail size={14} />
                                        <span>{wh.contact_email}</span>
                                    </div>
                                )}
                                {wh.contact_phone && (
                                    <div className="warehouse-contact-item">
                                        <Phone size={14} />
                                        <span>{wh.contact_phone}</span>
                                    </div>
                                )}
                                {wh.contact_line_id && (
                                    <div className="warehouse-contact-item">
                                        <MessageCircle size={14} />
                                        <span>{wh.contact_line_id}</span>
                                    </div>
                                )}
                                {!wh.contact_name && !wh.contact_email && !wh.contact_phone && !wh.contact_line_id && (
                                    <div className="warehouse-contact-item" style={{ color: 'var(--text-tertiary)' }}>
                                        <span>ยังไม่ได้ระบุผู้ดูแล</span>
                                    </div>
                                )}
                            </div>

                            <div className="warehouse-card-footer">
                                <span className="warehouse-date">สร้างเมื่อ {formatDate(wh.created_at)}</span>
                                <div className="action-btns">
                                    <button className="action-btn" title="แก้ไข" onClick={() => openEditModal(wh)}>
                                        <Edit3 />
                                    </button>
                                    {!wh.is_default && (
                                        <button className="action-btn danger" title="ลบ" onClick={() => openDeleteConfirm(wh)}>
                                            <Trash2 />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <WarehouseModal
                    warehouse={editingWarehouse}
                    onSave={handleSave}
                    onClose={() => { setShowModal(false); setEditingWarehouse(null) }}
                />
            )}

            {showConfirm && (
                <ConfirmDialog
                    title="ยืนยันการลบคลัง"
                    message={`คุณต้องการลบคลัง "${deletingWarehouse?.name}" หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้`}
                    onConfirm={handleDelete}
                    onCancel={() => { setShowConfirm(false); setDeletingWarehouse(null) }}
                />
            )}
        </>
    )
}

export default WarehousePage
