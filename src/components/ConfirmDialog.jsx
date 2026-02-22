import { AlertTriangle } from 'lucide-react'

function ConfirmDialog({ title, message, onConfirm, onCancel }) {
    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-body" style={{ padding: '32px' }}>
                    <div className="confirm-icon danger">
                        <AlertTriangle size={28} />
                    </div>
                    <div className="confirm-text">
                        <h3>{title}</h3>
                        <p>{message}</p>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onCancel}>
                        ยกเลิก
                    </button>
                    <button className="btn btn-danger" onClick={onConfirm}>
                        ลบสินค้า
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ConfirmDialog
