import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
import { formatDateBE, formatCurrency } from '../lib/dateUtils.js'
import PurchaseOrderForm from './PurchaseOrderForm.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import '../styles/status-dropdown.css'
import {
    FileText,
    Plus,
    Edit3,
    Trash2,
    Eye,
    Search,
    RefreshCw,
    Filter,
    MoreHorizontal,
    Printer,
    Download,
    Copy,
    ChevronLeft,
    ChevronRight
} from 'lucide-react'
import { generateDocPrefix } from '../lib/dateUtils.js'

function PurchaseOrderPage({ addToast }) {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editingOrder, setEditingOrder] = useState(null)
    const [showConfirm, setShowConfirm] = useState(false)
    const [deletingOrder, setDeletingOrder] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [activeMenuId, setActiveMenuId] = useState(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(10)

    useEffect(() => {
        fetchOrders()

        const handleClickOutside = () => setActiveMenuId(null)
        window.addEventListener('click', handleClickOutside)
        return () => window.removeEventListener('click', handleClickOutside)
    }, [])

    const fetchOrders = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('purchase_orders')
                .select('*, suppliers(name)')
                .order('created_at', { ascending: false })

            if (error) throw error
            setOrders(data || [])
        } catch (err) {
            addToast('โหลดข้อมูลล้มเหลว: ' + err.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleStatusUpdate = async (orderId, newStatus) => {
        if (newStatus === 'ready_for_gr' || newStatus === 'ready_for_expense') {
            addToast('ฟีเจอร์นี้กำลังอยู่ระหว่างการพัฒนาครับ', 'info')
            return
        }

        try {
            const { error } = await supabase
                .from('purchase_orders')
                .update({ status: newStatus })
                .eq('id', orderId)

            if (error) throw error
            addToast('อัปเดตสถานะสำเร็จ', 'success')
            fetchOrders()
        } catch (err) {
            addToast('อัปเดตไม่สำเร็จ: ' + err.message, 'error')
        }
    }

    const handleDelete = async () => {
        if (!deletingOrder) return
        try {
            const { error } = await supabase
                .from('purchase_orders')
                .delete()
                .eq('id', deletingOrder.id)
            if (error) throw error
            addToast('ลบใบสั่งซื้อสำเร็จ!', 'success')
            fetchOrders()
        } catch (err) {
            addToast('ลบไม่สำเร็จ: ' + err.message, 'error')
        } finally {
            setShowConfirm(false)
            setDeletingOrder(null)
        }
    }

    const handleDuplicate = async (order) => {
        setLoading(true)
        try {
            // 1. Generate New PO Number
            const prefix = generateDocPrefix('PO')
            const { data: poData } = await supabase
                .from('purchase_orders')
                .select('po_number')
                .like('po_number', `${prefix}%`)
                .order('po_number', { ascending: false })
                .limit(1)

            let nextNum = 1
            if (poData && poData.length > 0) {
                const last = poData[0].po_number
                const lastNum = parseInt(last.slice(-4)) || 0
                nextNum = lastNum + 1
            }
            const newPoNumber = `${prefix}${String(nextNum).padStart(4, '0')}`

            // 2. Insert New PO
            const { data: newPo, error: poError } = await supabase
                .from('purchase_orders')
                .insert([{
                    po_number: newPoNumber,
                    supplier_id: order.supplier_id,
                    warehouse_id: order.warehouse_id,
                    order_date: new Date().toISOString().split('T')[0],
                    expected_date: order.expected_date,
                    credit_days: order.credit_days,
                    buyer_name: order.buyer_name,
                    status: 'draft',
                    notes: order.notes,
                    subtotal: order.subtotal,
                    discount_percent: order.discount_percent,
                    discount_amount: order.discount_amount,
                    vat_percent: order.vat_percent,
                    vat_amount: order.vat_amount,
                    total_amount: order.total_amount,
                    include_vat: order.include_vat
                }])
                .select()
                .single()

            if (poError) throw poError

            // 3. Fetch original items
            const { data: originalItems, error: itemsFetchError } = await supabase
                .from('purchase_order_items')
                .select('*')
                .eq('po_id', order.id)

            if (itemsFetchError) throw itemsFetchError

            // 4. Insert items for new PO
            if (originalItems && originalItems.length > 0) {
                const newItems = originalItems.map(item => ({
                    po_id: newPo.id,
                    product_id: item.product_id,
                    product_name: item.product_name,
                    description: item.description,
                    quantity: item.quantity,
                    unit: item.unit,
                    unit_price: item.unit_price,
                    total_price: item.total_price,
                    sort_order: item.sort_order
                }))

                const { error: itemsInsertError } = await supabase
                    .from('purchase_order_items')
                    .insert(newItems)

                if (itemsInsertError) throw itemsInsertError
            }

            addToast(`คัดลอกใบสั่งซื้อสำเร็จ! เลขที่ใหม่คือ ${newPo.po_number}`, 'success')
            fetchOrders()
        } catch (err) {
            addToast('คัดลอกล้มเหลว: ' + err.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const formatDate = formatDateBE

    const statusMap = {
        draft: { label: 'ร่าง', badge: 'neutral' },
        pending: { label: 'รออนุมัติ', badge: 'warning' },
        approved: { label: 'อนุมัติ', badge: 'success' },
        completed: { label: 'เสร็จสิ้น', badge: 'info' },
        cancelled: { label: 'ไม่อนุมัติ', badge: 'danger' },
        ready_for_gr: { label: 'สร้างใบรับสินค้า (รอพัฒนา)', badge: 'info' },
        ready_for_expense: { label: 'สร้างค่าใช้จ่าย (รอพัฒนา)', badge: 'info' }
    }

    const filteredOrders = orders.filter(o => {
        const matchSearch = !searchQuery ||
            o.po_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            o.suppliers?.name?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchStatus = statusFilter === 'all' || o.status === statusFilter
        return matchSearch && matchStatus
    })

    // Pagination Logic
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const paginatedOrders = filteredOrders.slice(startIndex, startIndex + itemsPerPage)

    // Reset to page 1 when filter or search changes
    useEffect(() => {
        setCurrentPage(1)
    }, [searchQuery, statusFilter, itemsPerPage])

    if (showForm) {
        return (
            <PurchaseOrderForm
                order={editingOrder}
                addToast={addToast}
                onClose={() => { setShowForm(false); setEditingOrder(null); fetchOrders() }}
            />
        )
    }

    return (
        <>
            <div className="page-header">
                <h2>ใบสั่งซื้อ</h2>
                <p>จัดการใบสั่งซื้อสินค้าจากผู้จำหน่าย</p>
            </div>

            <div className="data-section">
                <div className="data-header">
                    <h3>📄 รายการใบสั่งซื้อ ({filteredOrders.length})</h3>
                    <div className="data-actions">
                        <div className="search-box">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="ค้นหาเลข PO หรือผู้จำหน่าย..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="all">ทุกสถานะ</option>
                            <option value="draft">ร่าง</option>
                            <option value="pending">รออนุมัติ</option>
                            <option value="approved">อนุมัติ</option>
                            <option value="completed">เสร็จสิ้น</option>
                            <option value="cancelled">ยกเลิก</option>
                        </select>
                        <button className="btn btn-secondary" onClick={fetchOrders}>
                            <RefreshCw size={16} />
                        </button>
                        <button className="btn btn-primary" onClick={() => { setEditingOrder(null); setShowForm(true) }}>
                            <Plus size={16} />
                            สร้างใบสั่งซื้อ
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-spinner"><div className="spinner"></div></div>
                ) : filteredOrders.length === 0 ? (
                    <div className="empty-state">
                        <FileText size={64} />
                        <h3>ยังไม่มีใบสั่งซื้อ</h3>
                        <p>สร้างใบสั่งซื้อใหม่เพื่อเริ่มต้นการจัดซื้อ</p>
                        <button className="btn btn-primary btn-lg" onClick={() => { setEditingOrder(null); setShowForm(true) }}>
                            <Plus size={16} />
                            สร้างใบสั่งซื้อใหม่
                        </button>
                    </div>
                ) : (
                    <div className="data-table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>เลขที่ PO</th>
                                    <th>ผู้จำหน่าย</th>
                                    <th>วันที่สั่ง</th>
                                    <th>ยอดรวม</th>
                                    <th>สถานะ</th>
                                    <th>จัดการ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedOrders.map(order => {
                                    const st = statusMap[order.status] || statusMap.draft
                                    return (
                                        <tr key={order.id}>
                                            <td>
                                                <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{order.po_number}</span>
                                            </td>
                                            <td>{order.suppliers?.name || '-'}</td>
                                            <td>{formatDateBE(order.order_date)}</td>
                                            <td className="price-cell">{formatCurrency(order.total_amount)}</td>
                                            <td>
                                                <select
                                                    className={`status-select-inline ${st.badge}`}
                                                    value={order.status}
                                                    onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                                >
                                                    <option value="draft">ร่าง (Draft)</option>
                                                    <option value="approved">อนุมัติ (Approved)</option>
                                                    <option value="ready_for_gr">สร้างใบรับสินค้า (รอพัฒนา)</option>
                                                    <option value="ready_for_expense">สร้างค่าใช้จ่าย (รอพัฒนา)</option>
                                                    <option value="cancelled">ไม่อนุมัติ (Disapproved)</option>
                                                </select>
                                            </td>
                                            <td>
                                                <div className="action-dropdown-container">
                                                    <button
                                                        className={`action-trigger ${activeMenuId === order.id ? 'active' : ''}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            setActiveMenuId(activeMenuId === order.id ? null : order.id)
                                                        }}
                                                        title="จัดการ"
                                                    >
                                                        <MoreHorizontal size={18} />
                                                    </button>

                                                    {activeMenuId === order.id && (
                                                        <div className="action-menu" onClick={(e) => e.stopPropagation()}>
                                                            <button className="menu-item" onClick={() => { setEditingOrder(order); setShowForm(true); setActiveMenuId(null) }}>
                                                                <Edit3 size={14} /> <span>แก้ไข</span>
                                                            </button>
                                                            <button className="menu-item" onClick={() => { addToast('กำลังเตรียมไฟล์พิมพ์...', 'info'); setActiveMenuId(null) }}>
                                                                <Printer size={14} /> <span>พิมพ์</span>
                                                            </button>
                                                            <button className="menu-item" onClick={() => { addToast('กำลังสร้างไฟล์ดาวน์โหลด...', 'info'); setActiveMenuId(null) }}>
                                                                <Download size={14} /> <span>ดาวน์โหลด</span>
                                                            </button>
                                                            <button className="menu-item" onClick={() => { handleDuplicate(order); setActiveMenuId(null) }}>
                                                                <Copy size={14} /> <span>สร้างซ้ำ</span>
                                                            </button>
                                                            <div className="menu-divider"></div>
                                                            <button className="menu-item danger" onClick={() => { setDeletingOrder(order); setShowConfirm(true); setActiveMenuId(null) }}>
                                                                <Trash2 size={14} /> <span>ลบ</span>
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="table-pagination-footer">
                    <div className="pagination-info">
                        แสดง {startIndex + 1} ถึง {Math.min(startIndex + itemsPerPage, filteredOrders.length)} จาก {filteredOrders.length} รายการ
                    </div>
                    <div className="pagination-controls">
                        <div className="rows-per-page">
                            <span>รายการต่อหน้า:</span>
                            <select
                                value={itemsPerPage}
                                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                                className="rows-select"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                        <div className="page-buttons">
                            <button
                                className="btn-page"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <span className="page-number">หน้า {currentPage} / {totalPages || 1}</span>
                            <button
                                className="btn-page"
                                disabled={currentPage === totalPages || totalPages === 0}
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {showConfirm && (
                <ConfirmDialog
                    title="ยืนยันการลบ"
                    message={`คุณต้องการลบใบสั่งซื้อ "${deletingOrder?.po_number}" หรือไม่?`}
                    onConfirm={handleDelete}
                    onCancel={() => { setShowConfirm(false); setDeletingOrder(null) }}
                />
            )}
        </>
    )
}

export default PurchaseOrderPage
