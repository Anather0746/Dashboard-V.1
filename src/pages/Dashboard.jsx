import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
import {
    Package,
    Layers,
    TrendingUp,
    AlertTriangle,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react'

function Dashboard() {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalCategories: 0,
        totalValue: 0,
        lowStock: 0
    })
    const [recentProducts, setRecentProducts] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        setLoading(true)
        try {
            const { data: products, error } = await supabase
                .from('products')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error

            const allProducts = products || []

            const categories = [...new Set(allProducts.map(p => p.category).filter(Boolean))]
            const totalValue = allProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0)
            const lowStock = allProducts.filter(p => p.quantity <= 10).length

            setStats({
                totalProducts: allProducts.length,
                totalCategories: categories.length,
                totalValue,
                lowStock
            })

            setRecentProducts(allProducts.slice(0, 5))
        } catch (err) {
            console.error('Error fetching dashboard data:', err)
        } finally {
            setLoading(false)
        }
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

    if (loading) {
        return (
            <>
                <div className="page-header">
                    <h2>แดชบอร์ด</h2>
                    <p>ภาพรวมคลังสินค้าของคุณ</p>
                </div>
                <div className="loading-spinner">
                    <div className="spinner"></div>
                </div>
            </>
        )
    }

    return (
        <>
            <div className="page-header">
                <h2>แดชบอร์ด</h2>
                <p>ภาพรวมคลังสินค้าของคุณ</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card purple">
                    <div className="stat-icon purple">
                        <Package size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-label">สินค้าทั้งหมด</div>
                        <div className="stat-value">{formatNumber(stats.totalProducts)}</div>
                        <div className="stat-change positive">
                            <ArrowUpRight size={14} />
                            รายการ
                        </div>
                    </div>
                </div>

                <div className="stat-card teal">
                    <div className="stat-icon teal">
                        <Layers size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-label">หมวดหมู่</div>
                        <div className="stat-value">{formatNumber(stats.totalCategories)}</div>
                        <div className="stat-change positive">
                            <ArrowUpRight size={14} />
                            หมวด
                        </div>
                    </div>
                </div>

                <div className="stat-card yellow">
                    <div className="stat-icon yellow">
                        <TrendingUp size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-label">มูลค่ารวม</div>
                        <div className="stat-value">{formatCurrency(stats.totalValue)}</div>
                    </div>
                </div>

                <div className="stat-card red">
                    <div className="stat-icon red">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-label">สินค้าใกล้หมด</div>
                        <div className="stat-value">{formatNumber(stats.lowStock)}</div>
                        <div className="stat-change negative">
                            <ArrowDownRight size={14} />
                            ≤ 10 ชิ้น
                        </div>
                    </div>
                </div>
            </div>

            <div className="data-section">
                <div className="data-header">
                    <h3>🕒 เพิ่มล่าสุด</h3>
                </div>
                {recentProducts.length === 0 ? (
                    <div className="empty-state">
                        <Package size={64} />
                        <h3>ยังไม่มีสินค้า</h3>
                        <p>เริ่มเพิ่มสินค้าใหม่ในหน้า "คลังสินค้า"</p>
                    </div>
                ) : (
                    <div className="data-table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>สินค้า</th>
                                    <th>หมวดหมู่</th>
                                    <th>จำนวน</th>
                                    <th>ราคา</th>
                                    <th>สถานะ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentProducts.map(product => (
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

export default Dashboard
