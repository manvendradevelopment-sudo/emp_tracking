import React, { useState } from 'react';
import { useTracking } from '../context/TrackingContext';
import { Settings as SettingsIcon, Shield, Clock, Key, Trash2 } from 'lucide-react';

export default function Settings() {
  const { settings, setSettings, geofences, deleteGeofence, clearDatabase } = useTracking();
  
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [orgCode, setOrgCode] = useState(settings.orgCode);
  const [shiftStart, setShiftStart] = useState(settings.shiftStart);
  const [shiftEnd, setShiftEnd] = useState(settings.shiftEnd);
  const [trackingMode, setTrackingMode] = useState(settings.trackingMode);
  const [pingInterval, setPingInterval] = useState(settings.pingInterval);
  const [secretCode, setSecretCode] = useState(settings.secretCode);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSettings({
      ...settings,
      companyName,
      orgCode,
      shiftStart,
      shiftEnd,
      trackingMode,
      pingInterval: parseInt(pingInterval),
      secretCode
    });
    alert('Organization policies updated successfully.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', textAlign: 'left' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '20px', color: 'var(--text-primary)', margin: 0 }}>System Settings</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Configure tracking intervals, digital consent parameters, shift settings, and geo-fences.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
        
        {/* Org Settings Form */}
        <div className="glass-card">
          <h3 style={{ fontSize: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <SettingsIcon size={18} color="var(--accent-cyan)" /> Organization Policies
          </h3>

          <form onSubmit={handleSaveSettings}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Company Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Registration Code (Shared with staff)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={orgCode}
                  onChange={e => setOrgCode(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Default Shift Start</label>
                <input 
                  type="time" 
                  className="form-control" 
                  value={shiftStart}
                  onChange={e => setShiftStart(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Default Shift End</label>
                <input 
                  type="time" 
                  className="form-control" 
                  value={shiftEnd}
                  onChange={e => setShiftEnd(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>GPS Update Interval</label>
                <select 
                  className="form-control"
                  value={pingInterval}
                  onChange={e => setPingInterval(e.target.value)}
                  style={{ background: 'var(--bg-primary)' }}
                >
                  <option value="10">10 seconds (Precision)</option>
                  <option value="30">30 seconds (Default)</option>
                  <option value="60">1 minute (Eco-mode)</option>
                  <option value="300">5 minutes (Battery saver)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Employee Secret Dial Code</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={secretCode}
                  onChange={e => setSecretCode(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Tracking Mode</label>
              <select 
                className="form-control"
                value={trackingMode}
                onChange={e => setTrackingMode(e.target.value)}
                style={{ background: 'var(--bg-primary)', width: '100%' }}
              >
                <option value="always">Always-on (24/7 Monitoring)</option>
                <option value="work_hours">Work Shift Only (Consent Restricted)</option>
                <option value="manual">Manual Check-In/Out triggered by Staff</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
              Save Settings
            </button>
          </form>
        </div>

        {/* Geo-fence manager list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="var(--accent-teal)" /> Active Geo-fences
            </h3>

            {geofences.length === 0 ? (
              <div style={{ padding: '20px', color: 'var(--text-secondary)', textAlign: 'center' }}>
                No active geo-fences. Define areas in the Live Map tab.
              </div>
            ) : (
              <div className="table-container">
                <table className="dense-table" style={{ fontSize: '12px' }}>
                  <thead>
                    <tr>
                      <th>Zone Name</th>
                      <th>Radius</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {geofences.map(fence => (
                      <tr key={fence.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'white' }}>{fence.name}</div>
                          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                            Center: {fence.center[0].toFixed(4)}, {fence.center[1].toFixed(4)}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>{fence.radius}m</td>
                        <td>
                          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '4px 8px', borderColor: 'transparent' }}
                              onClick={() => deleteGeofence(fence.id)}
                            >
                              <Trash2 size={13} color="var(--accent-red)" />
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

          {/* Reset database card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '15px', color: 'white' }}>Danger Zone</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Resetting will wipe all telemetry history, registrations, alerts, and settings back to original defaults.
            </p>
            <button className="btn btn-danger" onClick={clearDatabase}>
              Wipe Database Context
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
