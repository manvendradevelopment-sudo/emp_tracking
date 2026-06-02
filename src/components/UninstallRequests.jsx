import React, { useState } from 'react';
import { useTracking } from '../context/TrackingContext';
import { ShieldAlert, CheckCircle, XCircle, Clock, FileText } from 'lucide-react';

export default function UninstallRequests() {
  const { uninstallRequests, approveUninstall, rejectUninstall } = useTracking();
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modalAction, setModalAction] = useState(null); // 'approve' or 'reject'
  const [adminNote, setAdminNote] = useState('');

  const pending = uninstallRequests.filter(r => r.status === 'pending');
  const resolved = uninstallRequests.filter(r => r.status !== 'pending');

  const handleOpenModal = (req, action) => {
    setSelectedRequest(req);
    setModalAction(action);
    setAdminNote('');
  };

  const handleConfirmAction = () => {
    if (!selectedRequest) return;
    
    if (modalAction === 'approve') {
      approveUninstall(selectedRequest.id, adminNote);
    } else if (modalAction === 'reject') {
      rejectUninstall(selectedRequest.id, adminNote);
    }

    setSelectedRequest(null);
    setModalAction(null);
    setAdminNote('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Description */}
      <div style={{ textAlign: 'left' }}>
        <h2 style={{ fontSize: '20px', color: 'var(--text-primary)', margin: 0 }}>Uninstall Requests Queue</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Review and remotely authorize applications for uninstallation. Approved requests send a remote wipe/revoke command to the device admin service.
        </p>
      </div>

      {/* Pending Queue */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
        <h3 style={{ fontSize: '15px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={18} color="var(--accent-yellow)" /> Pending Action ({pending.length})
        </h3>

        {pending.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No pending uninstall requests.
          </div>
        ) : (
          <div className="table-container">
            <table className="dense-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Reason</th>
                  <th>Remarks / Notes</th>
                  <th>Requested At</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.map(req => (
                  <tr key={req.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'white' }}>{req.employee_name}</div>
                      <span className="monospace-data" style={{ fontSize: '11px' }}>{req.employee_eid}</span>
                    </td>
                    <td>
                      <span style={{ 
                        fontSize: '11px', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        backgroundColor: 'rgba(245,158,11,0.1)',
                        color: 'var(--accent-yellow)',
                        fontWeight: 600
                      }}>
                        {req.reason.toUpperCase().replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ maxWidth: '300px', whiteSpace: 'normal', fontSize: '12px' }}>
                      {req.remarks}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {new Date(req.requested_at).toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          className="btn btn-success" 
                          style={{ padding: '4px 10px', fontSize: '11px' }}
                          onClick={() => handleOpenModal(req, 'approve')}
                        >
                          Approve
                        </button>
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: '4px 10px', fontSize: '11px' }}
                          onClick={() => handleOpenModal(req, 'reject')}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Resolved Archive */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
        <h3 style={{ fontSize: '15px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle size={18} color="var(--accent-teal)" /> Resolved & Audited Requests
        </h3>

        {resolved.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No archived requests.
          </div>
        ) : (
          <div className="table-container">
            <table className="dense-table" style={{ opacity: 0.85 }}>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Resolved At</th>
                  <th>Admin Notes</th>
                </tr>
              </thead>
              <tbody>
                {resolved.map(req => (
                  <tr key={req.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'white' }}>{req.employee_name}</div>
                      <span className="monospace-data" style={{ fontSize: '11px' }}>{req.employee_eid}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                        {req.reason.toUpperCase().replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <span className={`status-pill ${
                        req.status === 'approved' ? 'status-online' : 'status-offline'
                      }`} style={{ padding: '2px 6px', fontSize: '9px' }}>
                        {req.status}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                      {new Date(req.resolved_at).toLocaleString()}
                    </td>
                    <td style={{ maxWidth: '300px', whiteSpace: 'normal', fontSize: '12px', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                      {req.admin_note || 'No notes added.'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approval/Rejection Modal */}
      {selectedRequest && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {modalAction === 'approve' ? (
                  <>
                    <CheckCircle size={20} color="var(--accent-green)" /> Confirm Uninstall Approval
                  </>
                ) : (
                  <>
                    <XCircle size={20} color="var(--accent-red)" /> Confirm Uninstall Rejection
                  </>
                )}
              </h3>
              <button 
                onClick={() => { setSelectedRequest(null); setModalAction(null); }} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '16px' }}
              >
                ✕
              </button>
            </div>
            
            <div style={{ textAlign: 'left', fontSize: '13px', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                Staff Member: <b>{selectedRequest.employee_name}</b> ({selectedRequest.employee_eid})
              </div>
              <div>
                Employee Reason: <i>"{selectedRequest.remarks}"</i>
              </div>
              {modalAction === 'approve' ? (
                <div style={{ color: 'var(--accent-yellow)', fontSize: '12px', marginTop: '4px', backgroundColor: 'rgba(245,158,11,0.05)', padding: '8px', border: '1px solid rgba(245,158,11,0.1)', borderRadius: '4px' }}>
                  ⚠️ <b>WARNING:</b> Approving this request sends a remote push message to the device. The Device Administrator permission will be revoked immediately and tracking service terminated.
                </div>
              ) : null}
            </div>

            <div className="form-group">
              <label>Admin Audit Notes</label>
              <textarea 
                className="form-control" 
                rows="3"
                placeholder={modalAction === 'approve' ? "Verify resignation. Remotely authorized." : "Reason for rejection..."}
                value={adminNote}
                onChange={e => setAdminNote(e.target.value)}
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setSelectedRequest(null); setModalAction(null); }}>
                Cancel
              </button>
              <button 
                className={modalAction === 'approve' ? 'btn btn-success' : 'btn btn-danger'}
                onClick={handleConfirmAction}
              >
                Confirm {modalAction === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
