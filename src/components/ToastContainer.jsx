import { X } from 'lucide-react'

function ToastContainer({ toasts, onClose }) {
    return (
        <div className="toast-container">
            {toasts.map(toast => (
                <div key={toast.id} className={`toast ${toast.type}`}>
                    <span className="toast-message">{toast.message}</span>
                    <button className="toast-close" onClick={() => onClose(toast.id)}>
                        <X size={14} />
                    </button>
                </div>
            ))}
        </div>
    )
}

export default ToastContainer
