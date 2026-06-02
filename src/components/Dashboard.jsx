import React from 'react';
import { useTracking } from '../context/TrackingContext';
import { Users, Wifi, AlertTriangle, FileText, Zap, Compass, Calendar, Clock } from 'lucide-react';

export default function Dashboard({ setView }) {
  const { employees, uninstallRequests, alerts, attendance } = useTracking();

  // Helper metrics
  const totalEmployees = employees.length;
  
  const activeEmployees = employees.filter(e => {
    if (e.status !== 'active') return false;
    const lastSeenDate = new Date(e.last_seen);
    const now = new Date();
    // In our mock, if last_seen is within 10 minutes, we count as active, or if it is our simulator active employee
    return (now - lastSeenDate) < 10 * 60 * 1000 || e.id === 'emp-001' || e.id === 'emp-002';
  }).length;

  const onLeave = employees.filter(e => e.status === 'on_leave').length;
  
  const pendingUninstalls = uninstallRequests.filter(r => r.status === 'pending').length;

  const offlineDevices = employees.filter(e => {
    if (e.status !== 'active') return false;
    const lastSeenDate = new Date(e.last_seen);
    const now = new Date();
    // Offline if no ping for > 2 hours
    return (now - lastSeenDate) > 2 * 60 * 60 * 1000;
  }).length;

  // Format timestamp relative helper
  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ textAlign: 'left', fontSize: '28px', color: 'var(--text-primary)', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
          Operations Command Center
        </h1>
        <p style={{ textAlign: 'left', color: 'var(--text-secondary)', fontSize: '14px' }}>
          Live workforce tracking, compliance monitoring, and telemetry log.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="glass-card kpi-card" onClick={() => setView('directory')} style={{ cursor: 'pointer' }}>
          <div className="kpi-details">
            <span className="kpi-label">Registered Staff</span>
            <span className="kpi-value">{totalEmployees}</span>
          </div>
          <div className="kpi-icon" style={{ borderColor: 'rgba(0, 240, 255, 0.2)' }}>
            <Users size={22} color="var(--accent-cyan)" />
          </div>
        </div>

        <div className="glass-card kpi-card" onClick={() => setView('map')} style={{ cursor: 'pointer' }}>
          <div className="kpi-details">
            <span className="kpi-label">Active Now</span>
            <span className="kpi-value" style={{ color: 'var(--accent-green)' }}>{activeEmployees}</span>
          </div>
          <div className="kpi-icon" style={{ borderColor: 'rgba(16, 185, 129, 0.2)' }}>
            <Wifi size={22} color="var(--accent-green)" />
          </div>
        </div>

        <div className="glass-card kpi-card" onClick={() => setView('alerts')} style={{ cursor: 'pointer' }}>
          <div className="kpi-details">
            <span className="kpi-label">Offline Devices</span>
            <span className="kpi-value" style={{ color: 'var(--accent-yellow)' }}>{offlineDevices}</span>
          </div>
          <div className="kpi-icon" style={{ borderColor: 'rgba(245, 158, 11, 0.2)' }}>
            <Clock size={22} color="var(--accent-yellow)" />
          </div>
        </div>

        <div className="glass-card kpi-card" onClick={() => setView('requests')} style={{ cursor: 'pointer' }}>
          <div className="kpi-details">
            <span className="kpi-label">Uninstall Requests</span>
            <span className="kpi-value" style={{ color: 'var(--accent-red)' }}>{pendingUninstalls}</span>
          </div>
          <div className="kpi-icon" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
            <FileText size={22} color="var(--accent-red)" />
          </div>
        </div>
      </div>

      {/* Grid: Live Feed & Quick Access */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '24px' }}>
        
        {/* Real-time Activity Logs */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            <h3 style={{ fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={18} color="var(--accent-cyan)" /> Live Telemetry Feed
            </h3>
            <span className="status-pill status-online" style={{ fontSize: '10px' }}>
              <span className="status-dot"></span> Socket Connected
            </span>
          </div>

          <div className="feed-list">
            {alerts.length === 0 ? (
              <div style={{ padding: '40px', color: 'var(--text-secondary)', textAlign: 'center' }}>
                No telemetry alerts logged today.
              </div>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="feed-item">
                  <div className="feed-icon">
                    {alert.severity === 'danger' && <AlertTriangle size={18} color="var(--accent-red)" />}
                    {alert.severity === 'warning' && <AlertTriangle size={18} color="var(--accent-yellow)" />}
                    {alert.severity === 'info' && <Compass size={18} color="var(--accent-cyan)" />}
                  </div>
                  <div className="feed-details">
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, fontSize: '13px' }}>{alert.employee_name}</span>
                      <span style={{
                        fontSize: '9px', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        backgroundColor: alert.type === 'low_battery' ? 'rgba(245,158,11,0.1)' : 
                                         alert.type === 'sos' ? 'rgba(239,68,68,0.1)' :
                                         alert.type === 'geofence_breach' ? 'rgba(59,130,246,0.1)' : 'rgba(0,240,255,0.1)',
                        color: alert.type === 'low_battery' ? 'var(--accent-yellow)' : 
                               alert.type === 'sos' ? 'var(--accent-red)' :
                               alert.type === 'geofence_breach' ? 'var(--accent-blue)' : 'var(--accent-cyan)'
                      }}>
                        {alert.type.toUpperCase().replace('_', ' ')}
                      </span>
                    </div>
                    <span className="feed-desc">{alert.message}</span>
                    <span className="feed-time">{formatTime(alert.timestamp)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Quick Action & Shift Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Shift Details Card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
            <h3 style={{ fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <Calendar size={18} color="var(--accent-cyan)" /> Today's Shift Summary
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Shift Window:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>09:00 - 18:00</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>First Login:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>08:05:00 (EMP-003)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Total Active Pings:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-teal)' }}>
                  {attendance.length} Staff Checked-In
                </span>
              </div>
            </div>
            
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: '4px' }} onClick={() => setView('directory')}>
              View Attendance Logs
            </button>
          </div>

          {/* Quick Command Card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
            <h3 style={{ fontSize: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              Quick Commands
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button className="btn btn-primary" onClick={() => setView('map')}>
                Live Map
              </button>
              <button className="btn btn-secondary" onClick={() => setView('directory')}>
                Staff Profile
              </button>
              <button className="btn btn-secondary" onClick={() => setView('requests')}>
                Uninstalls
              </button>
              <button className="btn btn-secondary" onClick={() => setView('settings')}>
                Settings
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
