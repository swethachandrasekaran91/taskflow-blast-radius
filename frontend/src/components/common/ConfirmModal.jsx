import React from 'react'
import { AlertTriangle, X } from 'lucide-react'

export const ConfirmModal = ({ isOpen, title, message, confirmText = 'Delete', confirmVariant = 'danger', onConfirm, onCancel, loading }) => {
  if (!isOpen) return null

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-box confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-icon-wrap">
          <AlertTriangle className="confirm-icon" size={24} />
        </div>

        <div className="confirm-content">
          <h3 className="confirm-title">{title}</h3>
          <p className="confirm-message">{message}</p>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`btn ${confirmVariant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmText}
          </button>
        </div>

        <button className="modal-close-btn" onClick={onCancel} aria-label="Close dialog">
          <X size={18} />
        </button>
      </div>
    </div>
  )
}

export default ConfirmModal
