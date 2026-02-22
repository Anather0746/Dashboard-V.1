import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
import {
    AlertTriangle,
    Package,
    RefreshCw
} from 'lucide-react'

function LowStockPage({ addToast }) {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [threshold, setThreshold] = useState(10)

    useEffect(() => {
        fetchLowStock()
    }, [threshold])

    const fetchLowStock = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .lte('quantity', threshold)
                .order('quantity', { ascending: true })

            if (error) throw error
            setProducts(data || [])
        } catch (err) {
            addToast('โหลดข้อมูลล้มเหลว: ' + err.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount)
    }

    const formatNumber = (num) => new Intl.NumberFormat('th-TH').format(num)

    const outOfStock = products.filter(p => p.quantity === 0)
    const lowStock = products.filter(p => p.quantity > 0)

    return (
        <>
            <div className="page-header">
                <h2>สินค้าใกล้หมด</h2>
                <p>ติดตามสินค้าที่จำนวนคงเหลือต่ำหรือหมดสต็อก</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card red">
                    <div className="stat-icon red"><AlertTriangle size={24} /></div>
                    <div className="stat-info">
                        <div className="stat-label">หมดสต็อก</div>
                        <div className="stat-value">{formatNumber(outOfStock.length)}</div>
                    </div>
                </div>
                <div className="stat-card yellow">
                    <div className="stat-icon yellow"><Package size={24} /></div>
                    <div className="stat-info">
                        <div className="stat-label">ใกล้หมด (≤ {threshold})</div>
                        <div className="stat-value">{formatNumber(lowStock.length)}</div>
                    </div>
                </div>
            </div>

            <div className="data-section">
                <div className="data-header">
                    <h3>⚠️ รายการสินค้าใกล้หมด / หมดสต็อก</h3>
                    <div className="data-actions">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                            <span>เกณฑ์:</span>
                            <select
                                className="filter-select"
                                value={threshold}
                                onChange={(e) => setThreshold(parseInt(e.target.value))}
                            >
                                <option value="5">≤ 5 ชิ้น</option>
                                <option value="10">≤ 10 ชิ้น</option>
                                <option value="20">≤ 20 ชิ้น</option>
                                <option value="50">≤ 50 ชิ้น</option>
                            </select>
                        </div>
                        <button className="btn btn-secondary" onClick={fetchLowStock}>
                            <RefreshCw size={16} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-spinner"><div className="spinner"></div></div>
                ) : products.length === 0 ? (
                    <div className="empty-state">
                        <Package size={64} />
                        <h3>ยอดเยี่ยม! 🎉</h3>
                        <p>ไม่มีสินค้าที่จำนวนต่ำกว่าเกณฑ์ {threshold} ชิ้น</p>
                    </div>
                ) : (
                    <div className="data-table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>สินค้า</th>
                                    <th>หมวดหมู่</th>
                                    <th>จำนวนคงเหลือ</th>
                                    <th>ราคา/หน่วย</th>
                                    <th>สถานะ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(product => (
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
                                        <td className="quantity-cell" style={{ color: product.quantity === 0 ? 'var(--accent-danger)' : 'var(--accent-warning)' }}>
                                            {formatNumber(product.quantity)}
                                        </td>
                                        <td className="price-cell">{formatCurrency(product.price)}</td>
                                        <td>
                                            {product.quantity === 0 ? (
                                                <span className="badge danger">หมดสต็อก</span>
                                            ) : (
                                                <span className="badge warning">ใกล้หมด</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    )
}

export default LowStockPage
