import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
import {
    ArrowRightLeft,
    ArrowRight,
    Plus,
    Package,
    Calendar
} from 'lucide-react'

function TransferPage({ addToast }) {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        productId: '',
        fromWarehouse: '',
        toWarehouse: '',
        quantity: 1,
        note: ''
    })

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('name')
            if (error) throw error
            setProducts(data || [])
        } catch (err) {
            addToast('โหลดข้อมูลล้มเหลว: ' + err.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleTransfer = async (e) => {
        e.preventDefault()
        if (!formData.productId) {
            addToast('กรุณาเลือกสินค้า', 'error')
            return
        }
        if (!formData.fromWarehouse.trim() || !formData.toWarehouse.trim()) {
            addToast('กรุณาระบุคลังต้นทางและปลายทาง', 'error')
            return
        }
        if (formData.quantity < 1) {
            addToast('จำนวนต้องมากกว่า 0', 'error')
            return
        }

        const product = products.find(p => p.id === formData.productId)
        if (!product) return

        if (formData.quantity > product.quantity) {
            addToast(`จำนวนสินค้าไม่เพียงพอ (คงเหลือ ${product.quantity})`, 'error')
            return
        }

        addToast(`โอนสินค้า "${product.name}" จำนวน ${formData.quantity} ชิ้น สำเร็จ!`, 'success')
        setShowForm(false)
        setFormData({ productId: '', fromWarehouse: '', toWarehouse: '', quantity: 1, note: '' })
    }

    const formatNumber = (num) => new Intl.NumberFormat('th-TH').format(num)

    return (
        <>
            <div className="page-header">
                <h2>โอนสินค้า</h2>
                <p>จัดการการโอนย้ายสินค้าระหว่างคลัง</p>
            </div>

            {!showForm ? (
                <div className="data-section">
                    <div className="data-header">
                        <h3>🔄 รายการโอนสินค้า</h3>
                        <div className="data-actions">
                            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                                <Plus size={16} />
                                สร้างรายการโอน
                            </button>
                        </div>
                    </div>

                    <div className="empty-state">
                        <ArrowRightLeft size={64} />
                        <h3>ยังไม่มีรายการโอนสินค้า</h3>
                        <p>เริ่มสร้างรายการโอนสินค้าระหว่างคลังได้เลย</p>
                        <button className="btn btn-primary btn-lg" onClick={() => setShowForm(true)}>
                            <Plus size={16} />
                            สร้างรายการโอนใหม่
                        </button>
                    </div>
                </div>
            ) : (
                <div className="data-section">
                    <div className="data-header">
                        <h3>📝 สร้างรายการโอนสินค้า</h3>
                    </div>
                    <form onSubmit={handleTransfer} style={{ padding: 'var(--spacing-lg)' }}>
                        <div className="form-group">
                            <label>เลือกสินค้า *</label>
                            <select
                                className="form-control"
                                value={formData.productId}
                                onChange={(e) => setFormData(prev => ({ ...prev, productId: e.target.value }))}
                            >
                                <option value="">-- เลือกสินค้า --</option>
                                {products.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.name} (คงเหลือ: {formatNumber(p.quantity)})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>คลังต้นทาง *</label>
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="เช่น คลังหลัก"
                                    value={formData.fromWarehouse}
                                    onChange={(e) => setFormData(prev => ({ ...prev, fromWarehouse: e.target.value }))}
                                />
                            </div>
                            <div className="form-group">
                                <label>คลังปลายทาง *</label>
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="เช่น คลังสาขา 2"
                                    value={formData.toWarehouse}
                                    onChange={(e) => setFormData(prev => ({ ...prev, toWarehouse: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>จำนวนที่โอน *</label>
                            <input
                                className="form-control"
                                type="number"
                                min="1"
                                value={formData.quantity}
                                onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                            />
                        </div>

                        <div className="form-group">
                            <label>หมายเหตุ</label>
                            <textarea
                                className="form-control"
                                placeholder="รายละเอียดเพิ่มเติม..."
                                value={formData.note}
                                onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                                ยกเลิก
                            </button>
                            <button type="submit" className="btn btn-primary">
                                <ArrowRightLeft size={16} />
                                ยืนยันการโอน
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    )
}

export default TransferPage
