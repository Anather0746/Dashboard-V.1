import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import InventoryPage from './pages/InventoryPage.jsx'
import TransferPage from './pages/TransferPage.jsx'
import WarehousePage from './pages/WarehousePage.jsx'
import LowStockPage from './pages/LowStockPage.jsx'
import PurchaseOrderPage from './pages/PurchaseOrderPage.jsx'
import ToastContainer from './components/ToastContainer.jsx'
import { Menu } from 'lucide-react'

function App() {
    const [currentPage, setCurrentPage] = useState('dashboard')
    const [toasts, setToasts] = useState([])
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const addToast = (message, type = 'success') => {
        const id = Date.now()
        setToasts(prev => [...prev, { id, message, type }])
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id))
        }, 3500)
    }

    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id))
    }

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <Dashboard addToast={addToast} />
            case 'products':
                return <InventoryPage addToast={addToast} />
            case 'transfer':
                return <TransferPage addToast={addToast} />
            case 'warehouse':
                return <WarehousePage addToast={addToast} />
            case 'low-stock':
                return <LowStockPage addToast={addToast} />
            case 'purchase-order':
                return <PurchaseOrderPage addToast={addToast} />
            case 'goods-receipt':
                return <div className="page-header"><h2>ใบรับสินค้า</h2><p>เร็วๆ นี้...</p></div>
            default:
                return <Dashboard addToast={addToast} />
        }
    }

    return (
        <div className="app-layout">
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <Menu size={20} />
            </button>

            {sidebarOpen && <div className="mobile-overlay" onClick={() => setSidebarOpen(false)} />}

            <Sidebar
                currentPage={currentPage}
                onNavigate={(page) => { setCurrentPage(page); setSidebarOpen(false) }}
                isOpen={sidebarOpen}
            />

            <main className="main-content" key={currentPage}>
                {renderPage()}
            </main>

            <ToastContainer toasts={toasts} onClose={removeToast} />
        </div>
    )
}

export default App
