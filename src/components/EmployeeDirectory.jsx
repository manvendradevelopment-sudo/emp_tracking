import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { useTracking } from '../context/TrackingContext';
import { Download, Upload, MapPin, Play, Pause, RefreshCw, Battery, ShieldCheck, Mail, Phone, Calendar, Clock, Trash } from 'lucide-react';

export default function EmployeeDirectory() {
  const { 
    employees, 
    locationHistory, 
    attendance, 
    registerEmployee, 
    suspendEmployee,
    clearDatabase
  } = useTracking();

  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  
  // Replay states
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);
  const replayTimer = useRef(null);
  
  const miniMapRef = useRef(null);
  const miniMapInstance = useRef(null);
  const pathLineRef = useRef(null);
  const replayMarkerRef = useRef(null);

  const selectedEmp = employees.find(e => e.id === selectedEmpId);
  const empHistory = selectedEmpId ? (locationHistory[selectedEmpId] || []) : [];
  const empAttendance = selectedEmpId ? attendance.filter(a => a.employee_id === selectedEmpId) : [];

  // Initialize Mini Map for Location History Polyline
  useEffect(() => {
    if (!miniMapRef.current || !selectedEmpId) return;

    // Clean old instance
    if (miniMapInstance.current) {
      miniMapInstance.current.remove();
      miniMapInstance.current = null;
    }

    // Coordinates array
    const coords = empHistory.map(h => [h.latitude, h.longitude]);
    const center = coords.length > 0 ? coords[coords.length - 1] : [28.6139, 77.2090];

    const map = L.map(miniMapRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView(center, 14);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 20
    }).addTo(map);

    miniMapInstance.current = map;

    // Draw Polyline
    if (coords.length > 0) {
      const polyline = L.polyline(coords, {
        color: '#00f0ff',
        weight: 3,
        opacity: 0.8
      }).addTo(map);
      
      pathLineRef.current = polyline;

      // Fit bounds
      map.fitBounds(polyline.getBounds(), { padding: [20, 20] });

      // Add Start Marker (Green)
      L.circleMarker(coords[0], {
        radius: 6,
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 1
      }).addTo(map).bindTooltip('Start Shift', { permanent: false });

      // Add End/Current Marker (Blue)
      L.circleMarker(coords[coords.length - 1], {
        radius: 6,
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 1
      }).addTo(map).bindTooltip('Last Seen', { permanent: false });

      // Create Replay Marker
      const rMarker = L.circleMarker(coords[0], {
        radius: 8,
        color: '#00d4aa',
        fillColor: '#00d4aa',
        fillOpacity: 0.9,
        weight: 2
      }).addTo(map);

      replayMarkerRef.current = rMarker;
    }

    return () => {
      if (miniMapInstance.current) {
        miniMapInstance.current.remove();
        miniMapInstance.current = null;
      }
    };
  }, [selectedEmpId, empHistory.length]);

  // Path Replay Animation Timer
  useEffect(() => {
    if (isReplaying) {
      const coords = empHistory.map(h => [h.latitude, h.longitude]);
      if (coords.length === 0) return;

      replayTimer.current = setInterval(() => {
        setReplayIndex(prev => {
          const next = prev + 1;
          if (next >= coords.length) {
            setIsReplaying(false);
            clearInterval(replayTimer.current);
            return 0;
          }
          
          // Move marker
          if (replayMarkerRef.current) {
            replayMarkerRef.current.setLatLng(coords[next]);
            if (miniMapInstance.current) {
              miniMapInstance.current.panTo(coords[next]);
            }
          }
          return next;
        });
      }, 800);
    } else {
      if (replayTimer.current) {
        clearInterval(replayTimer.current);
      }
    }

    return () => {
      if (replayTimer.current) clearInterval(replayTimer.current);
    };
  }, [isReplaying, empHistory]);

  const handleStartReplay = () => {
    setIsReplaying(true);
    setReplayIndex(0);
  };

  const handleStopReplay = () => {
    setIsReplaying(false);
  };

  // Bulk Export CSV
  const handleExportCSV = () => {
    const headers = ['Employee ID', 'Full Name', 'Email', 'Mobile', 'Department', 'Designation', 'Device', 'OS', 'Status', 'Consent Timestamp'];
    const rows = employees.map(e => [
      e.employee_id,
      e.full_name,
      e.email,
      e.mobile,
      e.department,
      e.designation,
      e.device_model,
      e.os_version,
      e.status,
      e.consent_timestamp
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AntiGravity_Staff_List_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Bulk Import CSV parser
  const handleImportCSV = () => {
    if (!csvText) return;
    const lines = csvText.split('\n');
    
    let addedCount = 0;
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Basic comma split (does not handle nested commas in quotes for simplicity)
      const parts = line.split(',');
      if (parts.length >= 4) {
        const empDetails = {
          employee_id: parts[0]?.trim(),
          full_name: parts[1]?.trim(),
          email: parts[2]?.trim(),
          mobile: parts[3]?.trim(),
          department: parts[4]?.trim() || 'Sales',
          designation: parts[5]?.trim() || 'Field Representative',
          org_code: 'AG-2026',
          battery_level: 100,
          network_type: 'mobile'
        };
        registerEmployee(empDetails);
        addedCount++;
      }
    }
    
    setIsImportOpen(false);
    setCsvText('');
    alert(`Successfully imported ${addedCount} employees from CSV.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Action Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ textAlign: 'left' }}>
          <h2 style={{ fontSize: '20px', color: 'var(--text-primary)', margin: 0 }}>Employee Management</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>View digital consent agreements, telemetry parameters, and historical paths.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={() => setIsImportOpen(true)}>
            <Upload size={14} /> Import CSV
          </button>
          <button className="btn btn-secondary" onClick={handleExportCSV}>
            <Download size={14} /> Export List
          </button>
        </div>
      </div>

      {/* Main split: Directory and Details */}
      <div className="split-view" style={{ gridTemplateColumns: '1.2fr 1fr', height: 'calc(100vh - 140px)' }}>
        
        {/* Table list */}
        <div className="table-container" style={{ display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <table className="dense-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Dept / Role</th>
                <th>Device Telemetry</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr 
                  key={emp.id} 
                  onClick={() => setSelectedEmpId(emp.id)}
                  style={{
                    backgroundColor: selectedEmpId === emp.id ? 'rgba(0, 240, 255, 0.04)' : 'transparent',
                    cursor: 'pointer'
                  }}
                >
                  <td className="monospace-data">{emp.employee_id}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'white' }}>{emp.full_name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{emp.email}</div>
                  </td>
                  <td>
                    <div>{emp.department}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{emp.designation}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Battery size={13} color={emp.battery_level < 20 ? 'var(--accent-red)' : 'var(--text-secondary)'} />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{emp.battery_level}%</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>• {emp.network_type.toUpperCase()}</span>
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      Seen: {new Date(emp.last_seen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </td>
                  <td>
                    <span className={`status-pill ${
                      emp.status === 'active' ? 'status-online' : 
                      emp.status === 'on_leave' ? 'status-leave' : 'status-offline'
                    }`} style={{ padding: '2px 6px', fontSize: '10px' }}>
                      {emp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Details Pane */}
        {selectedEmp ? (
          <div className="glass-card" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left', padding: '20px' }}>
            
            {/* Header info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', color: 'white' }}>{selectedEmp.full_name}</h3>
                <span className="monospace-data" style={{ fontSize: '11px' }}>ID: {selectedEmp.employee_id}</span>
              </div>
              <div>
                {selectedEmp.status === 'active' ? (
                  <button 
                    className="btn btn-danger" 
                    style={{ padding: '4px 10px', fontSize: '11px' }}
                    onClick={() => suspendEmployee(selectedEmp.id, 'suspended')}
                  >
                    Suspend App
                  </button>
                ) : selectedEmp.status === 'suspended' ? (
                  <button 
                    className="btn btn-success" 
                    style={{ padding: '4px 10px', fontSize: '11px' }}
                    onClick={() => suspendEmployee(selectedEmp.id, 'active')}
                  >
                    Activate App
                  </button>
                ) : null}
              </div>
            </div>

            {/* Profile Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={14} color="var(--text-secondary)" />
                <span>{selectedEmp.email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={14} color="var(--text-secondary)" />
                <span>{selectedEmp.mobile}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={14} color="var(--text-secondary)" />
                <span>Shift: {selectedEmp.shift_start} - {selectedEmp.shift_end}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={14} color="var(--text-secondary)" />
                <span>Device: {selectedEmp.device_model} ({selectedEmp.os_version})</span>
              </div>
            </div>

            {/* DPDP Legal Consent Log Card */}
            <div style={{ backgroundColor: 'rgba(0, 240, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--accent-teal)', marginBottom: '8px' }}>
                <ShieldCheck size={16} /> Legal Compliance Consent Record
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                <div>Consent Obtained: <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>YES (Explicit Acceptance)</span></div>
                <div>Timestamp: <span style={{ color: 'white', fontFamily: 'var(--font-mono)' }}>{new Date(selectedEmp.consent_timestamp).toLocaleString()}</span></div>
                <div>DPDP 2023 Class: <span style={{ color: 'white' }}>Data Principal Authorization Signed</span></div>
                <div>Storage Policy: <span style={{ color: 'white' }}>Minimal Telemetry Only (Battery, GPS, Connection)</span></div>
              </div>
            </div>

            {/* Path Replay Map Section */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ fontSize: '13px', color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={14} color="var(--accent-cyan)" /> Route Polyline (Today)
                </h4>
                
                {empHistory.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {!isReplaying ? (
                      <button className="btn btn-secondary" style={{ padding: '3px 8px', fontSize: '10px' }} onClick={handleStartReplay}>
                        <Play size={10} /> Replay
                      </button>
                    ) : (
                      <button className="btn btn-danger" style={{ padding: '3px 8px', fontSize: '10px' }} onClick={handleStopReplay}>
                        <Pause size={10} /> Pause ({replayIndex + 1}/{empHistory.length})
                      </button>
                    )}
                  </div>
                )}
              </div>

              {empHistory.length === 0 ? (
                <div style={{ height: '180px', border: '1px solid var(--border-color)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '12px', backgroundColor: 'var(--bg-primary)' }}>
                  No location history logged for today.
                </div>
              ) : (
                <div style={{ height: '180px', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden', position: 'relative' }}>
                  <div ref={miniMapRef} style={{ width: '100%', height: '100%' }} />
                </div>
              )}
            </div>

            {/* Attendance list */}
            <div>
              <h4 style={{ fontSize: '13px', color: 'white', marginBottom: '8px' }}>Attendance Log (May 2026)</h4>
              <div className="table-container">
                <table className="dense-table" style={{ fontSize: '11px' }}>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Check In</th>
                      <th>Last Seen</th>
                      <th>Distance</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {empAttendance.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No attendance logs today.</td>
                      </tr>
                    ) : (
                      empAttendance.map(att => (
                        <tr key={att.id}>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{att.date}</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{att.first_ping}</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{att.last_ping}</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{att.distance_covered} km</td>
                          <td>
                            <span className={`status-pill ${
                              att.status === 'present' ? 'status-online' : 'status-idle'
                            }`} style={{ padding: '1px 4px', fontSize: '9px' }}>
                              {att.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ) : (
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            Select an employee to inspect details.
          </div>
        )}
      </div>

      {/* CSV Import Modal */}
      {isImportOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Bulk Import via CSV</h3>
              <button 
                onClick={() => setIsImportOpen(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '16px' }}
              >
                ✕
              </button>
            </div>
            
            <div className="form-group">
              <label>Paste CSV Contents (Comma Separated)</label>
              <textarea 
                className="form-control" 
                rows="8"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                placeholder="employee_id,full_name,email,mobile,department,designation&#10;EMP-006,Alice Brown,alice.b@company.com,+91 99999 55555,Engineering,Field Engineer"
                value={csvText}
                onChange={e => setCsvText(e.target.value)}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>* First line must contain column headers. Minimum columns: employee_id, full_name, email, mobile.</span>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsImportOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleImportCSV} disabled={!csvText}>Import Staff</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
