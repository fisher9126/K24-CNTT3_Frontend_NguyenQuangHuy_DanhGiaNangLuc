import React from 'react'


export default function ConfirmDialog({ message, onYes, onNo, busy }) {
  return (
    <div className="dialog-backdrop">
      <div className="dialog" data-testid="confirm-dialog">
        <p>{message}</p>
        <div className="actions">
          <button type="button" className="btn" data-testid="confirm-no" onClick={onNo} disabled={busy}>
            Huỷ
          </button>
          <button type="button" className="btn btn-danger" data-testid="confirm-yes" onClick={onYes} disabled={busy}>
            Đồng ý
          </button>
        </div>
      </div>
    </div>
  )
}
