import React from 'react';
import { useTracking } from '../context/TrackingContext';
import { Bell, AlertTriangle, AlertCircle, Info, Check, Trash2 } from 'lucide-react';

export default function AlertsHub() {
  const { alerts, markAlertAsRead, markAllAlertsAsRead, clearDatabase } = useTracking();

  const unreadAlerts = alerts.filter(a => !a.read);
  const readAlerts = alerts.filter(a => a.read);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', textAlign: 'left' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '20px', color: 'var(--text-primary)', margin: 0 }}>System Alerts Hub</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Real-time critical events and telemetry flags.
          </p>
        </div>
        
        {unreadAlerts.length > 0 && (
          <button className="btn btn-secondary" onClick={markAllAlertsAsRead}>
            <Check size={14} /> Mark All Read
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Main alerts list */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={18} color="var(--accent-cyan)" /> Telemetry Event Logs ({alerts.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {alerts.length === 0 ? (
              <div style={{ padding: '60px', color: 'var(--text-secondary)', textAlign: 'center' }}>
                No active notifications or alerts.
              </div>
            ) : (
              alerts.map(alert => (
                <div 
                  key={alert.id} 
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    backgroundColor: alert.read ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 240, 255, 0.02)',
                    border: '1px solid',
                    borderColor: alert.read ? 'var(--border-color)' : 'var(--border-color-glow)',
                    boxShadow: alert.read ? 'none' : 'var(--glow-shadow)',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ marginTop: '2px' }}>
                      {alert.severity === 'danger' && <AlertCircle size={20} color="var(--accent-red)" />}
                      {alert.severity === 'warning' && <AlertTriangle size={20} color="var(--accent-yellow)" />}
                      {alert.severity === 'info' && <Info size={20} color="var(--accent-cyan)" />}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, color: 'white', fontSize: '14px' }}>{alert.employee_name}</span>
                        <span style={{ 
                          fontSize: '9px', 
                          padding: '1px 5px', 
                          borderRadius: '4px',
                          backgroundColor: alert.severity === 'danger' ? 'rgba(239,68,68,0.1)' : 
                                           alert.severity === 'warning' ? 'rgba(245,158,11,0.1)' : 'rgba(0,240,255,0.1)',
                          color: alert.severity === 'danger' ? 'var(--accent-red)' : 
                                 alert.severity === 'warning' ? 'var(--accent-yellow)' : 'var(--accent-cyan)',
                          fontWeight: 600
                        }}>
                          {alert.type.toUpperCase().replace('_', ' ')}
                        </span>
                      </div>
                      <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{alert.message}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                        {new Date(alert.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {!alert.read && (
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 8px', borderRadius: '50%', width: '28px', height: '28px' }}
                      onClick={() => markAlertAsRead(alert.id)}
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Info panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              Classification Legend
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertCircle size={16} color="var(--accent-red)" />
                <div>
                  <span style={{ fontWeight: 600, color: 'white' }}>Danger (Critical):</span>
                  <div style={{ color: 'var(--text-secondary)' }}>SOS signals, geo-fence escapes, or spoofed location detection.</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertTriangle size={16} color="var(--accent-yellow)" />
                <div>
                  <span style={{ fontWeight: 600, color: 'white' }}>Warning (Medium):</span>
                  <div style={{ color: 'var(--text-secondary)' }}>Battery level drops below 15% or device goes offline during shift hours.</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Info size={16} color="var(--accent-cyan)" />
                <div>
                  <span style={{ fontWeight: 600, color: 'white' }}>Info (Low):</span>
                  <div style={{ color: 'var(--text-secondary)' }}>New worker registrations, check-in pings, or normal area transitions.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              Logs Management
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Clear state logs to reset alerts or reset database parameters back to mock defaults.
            </p>
            <button className="btn btn-danger" style={{ width: '100%' }} onClick={clearDatabase}>
              Reset State Engine
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
