import { useState } from 'react'
import {
    LayoutDashboard,
    Package,
    Settings,
    ChevronDown,
    ShoppingBag,
    ArrowRightLeft,
    Warehouse,
    AlertTriangle,
    FileText,
    ClipboardList,
    PackageCheck
} from 'lucide-react'

function Sidebar({ currentPage, onNavigate, isOpen }) {
    const [inventoryOpen, setInventoryOpen] = useState(true)
    const [purchaseOpen, setPurchaseOpen] = useState(true)

    const inventorySubItems = [
        { id: 'products', label: 'สินค้า', icon: ShoppingBag },
        { id: 'transfer', label: 'โอนสินค้า', icon: ArrowRightLeft },
        { id: 'warehouse', label: 'คลังสินค้า', icon: Warehouse },
        { id: 'low-stock', label: 'สินค้าใกล้หมด', icon: AlertTriangle },
    ]

    const purchaseSubItems = [
        { id: 'purchase-order', label: 'ใบสั่งซื้อ', icon: ClipboardList },
        { id: 'goods-receipt', label: 'ใบรับสินค้า', icon: PackageCheck },
    ]

    const isInventoryActive = inventorySubItems.some(item => item.id === currentPage)
    const isPurchaseActive = purchaseSubItems.some(item => item.id === currentPage)

    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="sidebar-logo">
                <h1>📦 Inventory</h1>
                <p>ระบบบันทึกคลังสินค้า</p>
            </div>

            <nav className="sidebar-nav">
                <div className="sidebar-section-label">เมนูหลัก</div>

                {/* แดชบอร์ด */}
                <div
                    className={`sidebar-link ${currentPage === 'dashboard' ? 'active' : ''}`}
                    onClick={() => onNavigate('dashboard')}
                >
                    <LayoutDashboard />
                    <span>แดชบอร์ด</span>
                </div>

                {/* คลังสินค้า (Accordion) */}
                <div className="sidebar-accordion">
                    <div
                        className={`sidebar-link sidebar-accordion-trigger ${isInventoryActive ? 'active' : ''}`}
                        onClick={() => setInventoryOpen(!inventoryOpen)}
                    >
                        <Package />
                        <span>คลังสินค้า</span>
                        <ChevronDown
                            size={16}
                            className={`sidebar-accordion-arrow ${inventoryOpen ? 'open' : ''}`}
                        />
                    </div>

                    <div className={`sidebar-accordion-content ${inventoryOpen ? 'open' : ''}`}>
                        {inventorySubItems.map(item => (
                            <div
                                key={item.id}
                                className={`sidebar-link sidebar-sublink ${currentPage === item.id ? 'active' : ''}`}
                                onClick={() => onNavigate(item.id)}
                            >
                                <item.icon />
                                <span>{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* เอกสารซื้อ (Accordion) */}
                <div className="sidebar-accordion">
                    <div
                        className={`sidebar-link sidebar-accordion-trigger ${isPurchaseActive ? 'active' : ''}`}
                        onClick={() => setPurchaseOpen(!purchaseOpen)}
                    >
                        <FileText />
                        <span>เอกสารซื้อ</span>
                        <ChevronDown
                            size={16}
                            className={`sidebar-accordion-arrow ${purchaseOpen ? 'open' : ''}`}
                        />
                    </div>

                    <div className={`sidebar-accordion-content ${purchaseOpen ? 'open' : ''}`}>
                        {purchaseSubItems.map(item => (
                            <div
                                key={item.id}
                                className={`sidebar-link sidebar-sublink ${currentPage === item.id ? 'active' : ''}`}
                                onClick={() => onNavigate(item.id)}
                            >
                                <item.icon />
                                <span>{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="sidebar-section-label" style={{ marginTop: '24px' }}>ตั้งค่า</div>
                <div className="sidebar-link">
                    <Settings />
                    <span>ตั้งค่าระบบ</span>
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="sidebar-user-avatar">A</div>
                    <div className="sidebar-user-info">
                        <div className="sidebar-user-name">ผู้ดูแลระบบ</div>
                        <div className="sidebar-user-role">Admin</div>
                    </div>
                </div>
            </div>
        </aside>
    )
}

export default Sidebar
