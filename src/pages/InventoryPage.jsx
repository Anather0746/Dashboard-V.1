import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase.js'
import ProductModal from '../components/ProductModal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import {
    Plus,
    Search,
    Edit3,
    Trash2,
    Package,
    RefreshCw
} from 'lucide-react'

function InventoryPage({ addToast }) {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [warehouseFilter, setWarehouseFilter] = useState('all')
    const [warehouses, setWarehouses] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)
    const [showConfirm, setShowConfirm] = useState(false)
    const [deletingProduct, setDeletingProduct] = useState(null)

    // Pagination
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 10

    useEffect(() => {
        fetchProducts()
        fetchWarehouses()
    }, [])

    const fetchWarehouses = async () => {
        try {
            const { data, error } = await supabase
                .from('warehouses')
                .select('id, name')
                .eq('status', 'active')
            if (error) throw error
            setWarehouses(data || [])
        } catch (err) {
            console.error('Failed to fetch warehouses:', err)
        }
    }

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setProducts(data || [])
        } catch (err) {
            addToast('โหลดข้อมูลล้มเหลว: ' + err.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const categories = useMemo(() => {
        return [...new Set(products.map(p => p.category).filter(Boolean))]
    }, [products])

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchSearch = !searchQuery ||
                p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.sku?.toLowerCase().includes(searchQuery.toLowerCase())

            const matchCategory = categoryFilter === 'all' || p.category === categoryFilter

            const matchWarehouse = warehouseFilter === 'all' || p.warehouse_id === warehouseFilter

            return matchSearch && matchCategory && matchWarehouse
        })
    }, [products, searchQuery, categoryFilter, warehouseFilter])

    // Pagination Logic
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
    const paginatedProducts = filteredProducts.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    useEffect(() => {
        setCurrentPage(1)
    }, [searchQuery, categoryFilter, warehouseFilter])

    const handleSave = async (productData) => {
        try {
            if (editingProduct) {
                const { error } = await supabase
                    .from('products')
                    .update(productData)
                    .eq('id', editingProduct.id)

                if (error) throw error
                addToast('แก้ไขสินค้าสำเร็จ!', 'success')
            } else {
                const { error } = await supabase
                    .from('products')
                    .insert([productData])

                if (error) throw error
                addToast('เพิ่มสินค้าสำเร็จ!', 'success')
            }

            setShowModal(false)
            setEditingProduct(null)
            fetchProducts()
        } catch (err) {
            addToast('เกิดข้อผิดพลาด: ' + err.message, 'error')
        }
    }

    const handleDelete = async () => {
        if (!deletingProduct) return
        try {
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', deletingProduct.id)

            if (error) throw error
            addToast('ลบสินค้าสำเร็จ!', 'success')
            fetchProducts()
        } catch (err) {
            addToast('ลบไม่สำเร็จ: ' + err.message, 'error')
        } finally {
            setShowConfirm(false)
            setDeletingProduct(null)
        }
    }

    const openEditModal = (product) => {
        setEditingProduct(product)
        setShowModal(true)
    }

    const openAddModal = () => {
        setEditingProduct(null)
        setShowModal(true)
    }

    const openDeleteConfirm = (product) => {
        setDeletingProduct(product)
        setShowConfirm(true)
    }

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB'
        }).format(amount)
    }

    const formatNumber = (num) => {
        return new Intl.NumberFormat('th-TH').format(num)
    }

    return (
        <>
            <div className="page-header">
                <h2>คลังสินค้า</h2>
                <p>จัดการรายการสินค้าทั้งหมดในคลังของคุณ</p>
            </div>

            <div className="data-section">
                <div className="data-header">
                    <h3>📦 รายการสินค้า ({formatNumber(filteredProducts.length)})</h3>
                    <div className="data-actions">
                        <div className="search-box">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="ค้นหาสินค้า..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <select
                            className="filter-select"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                            <option value="all">ทุกหมวดหมู่</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>

                        <select
                            className="filter-select"
                            value={warehouseFilter}
                            onChange={(e) => setWarehouseFilter(e.target.value)}
                        >
                            <option value="all">ทุกคลังสินค้า</option>
                            {warehouses.map(wh => (
                                <option key={wh.id} value={wh.id}>{wh.name}</option>
                            ))}
                        </select>

                        <button className="btn btn-secondary" onClick={fetchProducts}>
                            <RefreshCw size={16} />
                        </button>

                        <button className="btn btn-primary" onClick={openAddModal}>
                            <Plus size={16} />
                            เพิ่มสินค้า
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-spinner">
                        <div className="spinner"></div>
                    </div>
                ) : paginatedProducts.length === 0 ? (
                    <div className="empty-state">
                        <Package size={64} />
                        <h3>ไม่พบสินค้า</h3>
                        <p>
                            {searchQuery || categoryFilter !== 'all' || warehouseFilter !== 'all'
                                ? 'ลองลบตัวกรองหรือค้นหาด้วยคำอื่น'
                                : 'เริ่มเพิ่มสินค้ากันเลย!'}
                        </p>
                        {!searchQuery && categoryFilter === 'all' && warehouseFilter === 'all' && (
                            <button className="btn btn-primary btn-lg" onClick={openAddModal}>
                                <Plus size={16} />
                                เพิ่มสินค้าใหม่
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="data-table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>สินค้า</th>
                                        <th>หมวดหมู่</th>
                                        <th>คลังสินค้า</th>
                                        <th>จำนวน</th>
                                        <th>ราคา</th>
                                        <th>สถานะ</th>
                                        <th style={{ textAlign: 'right' }}>จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedProducts.map(product => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="product-name-cell">
                                                    <span className="product-name">{product.name}</span>
                                                    <span className="product-sku">{product.sku}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="badge info">{product.category || '-'}</span>
                                            </td>
                                            <td>
                                                <span className="warehouse-name-cell">
                                                    {warehouses.find(w => w.id === product.warehouse_id)?.name || '-'}
                                                </span>
                                            </td>
                                            <td className="quantity-cell">{formatNumber(product.quantity)}</td>
                                            <td className="price-cell">{formatCurrency(product.price)}</td>
                                            <td>
                                                {product.quantity === 0 ? (
                                                    <span className="badge danger">หมดสต็อก</span>
                                                ) : product.quantity <= 10 ? (
                                                    <span className="badge warning">ใกล้หมด</span>
                                                ) : (
                                                    <span className="badge success">มีของ</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="action-btns" style={{ justifyContent: 'flex-end' }}>
                                                    <button className="action-btn" title="แก้ไข" onClick={() => openEditModal(product)}>
                                                        <Edit3 />
                                                    </button>
                                                    <button className="action-btn danger" title="ลบ" onClick={() => openDeleteConfirm(product)}>
                                                        <Trash2 />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 1 && (
                            <div className="table-footer">
                                <span>
                                    แสดง {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredProducts.length)} จาก {filteredProducts.length} รายการ
                                </span>
                                <div className="pagination">
                                    <button
                                        disabled={currentPage <= 1}
                                        onClick={() => setCurrentPage(p => p - 1)}
                                    >
                                        ก่อนหน้า
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                                        .filter(page => Math.abs(page - currentPage) <= 2 || page === 1 || page === totalPages)
                                        .map((page, index, arr) => {
                                            if (index > 0 && page - arr[index - 1] > 1) {
                                                return [
                                                    <button key={`dots-${page}`} disabled>...</button>,
                                                    <button
                                                        key={page}
                                                        className={page === currentPage ? 'active' : ''}
                                                        onClick={() => setCurrentPage(page)}
                                                    >
                                                        {page}
                                                    </button>
                                                ]
                                            }
                                            return (
                                                <button
                                                    key={page}
                                                    className={page === currentPage ? 'active' : ''}
                                                    onClick={() => setCurrentPage(page)}
                                                >
                                                    {page}
                                                </button>
                                            )
                                        })}
                                    <button
                                        disabled={currentPage >= totalPages}
                                        onClick={() => setCurrentPage(p => p + 1)}
                                    >
                                        ถัดไป
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {showModal && (
                <ProductModal
                    product={editingProduct}
                    categories={categories}
                    warehouses={warehouses}
                    onSave={handleSave}
                    onClose={() => { setShowModal(false); setEditingProduct(null) }}
                />
            )}

            {showConfirm && (
                <ConfirmDialog
                    title="ยืนยันการลบ"
                    message={`คุณต้องการลบ "${deletingProduct?.name}" หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้`}
                    onConfirm={handleDelete}
                    onCancel={() => { setShowConfirm(false); setDeletingProduct(null) }}
                />
            )}
        </>
    )
}

export default InventoryPage
