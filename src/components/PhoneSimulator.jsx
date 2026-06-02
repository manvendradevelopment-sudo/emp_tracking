import React, { useState, useEffect, useRef } from 'react';
import { useTracking } from '../context/TrackingContext';
import { Smartphone, Battery, Wifi, ShieldCheck, Key, Eye, Play, Pause, AlertTriangle, Compass, Send } from 'lucide-react';

// Route coordinates helper
const ROUTES = {
  sales: [
    { latitude: 28.6139, longitude: 77.2090, speed: 0.0 },
    { latitude: 28.6155, longitude: 77.2110, speed: 12.0 },
    { latitude: 28.6180, longitude: 77.2150, speed: 15.4 },
    { latitude: 28.6210, longitude: 77.2190, speed: 8.2 },
    { latitude: 28.6250, longitude: 77.2250, speed: 22.0 },
    { latitude: 28.6290, longitude: 77.2300, speed: 4.5 },
    { latitude: 28.6270, longitude: 77.2220, speed: 18.0 },
    { latitude: 28.6200, longitude: 77.2120, speed: 0.0 }
  ],
  engineering: [
    { latitude: 28.5355, longitude: 77.2748, speed: 0.0 },
    { latitude: 28.5370, longitude: 77.2780, speed: 5.2 },
    { latitude: 28.5395, longitude: 77.2820, speed: 14.0 },
    { latitude: 28.5420, longitude: 77.2880, speed: 0.0 },
    { latitude: 28.5450, longitude: 77.2920, speed: 8.5 },
    { latitude: 28.5480, longitude: 77.2970, speed: 0.0 }
  ],
  delivery: [
    { latitude: 28.5562, longitude: 77.1000, speed: 0.0 },
    { latitude: 28.5600, longitude: 77.1080, speed: 28.5 },
    { latitude: 28.5640, longitude: 77.1150, speed: 32.1 },
    { latitude: 28.5680, longitude: 77.1220, speed: 25.0 },
    { latitude: 28.5720, longitude: 77.1300, speed: 0.0 }
  ]
};

export default function PhoneSimulator() {
  const { 
    employees, 
    locationHistory, 
    addLocationPing, 
    requestUninstall, 
    uninstallRequests, 
    settings,
    simulatorEmployeeId, 
    setSimulatorEmployeeId,
    registerEmployee
  } = useTracking();

  // Employee details linked in state
  const currentEmp = employees.find(e => e.id === simulatorEmployeeId);
  const pendingRequest = uninstallRequests.find(r => r.employee_id === simulatorEmployeeId && r.status === 'pending');
  const isApproved = uninstallRequests.find(r => r.employee_id === simulatorEmployeeId && r.status === 'approved');

  // Simulator Controller States
  const [activeRouteKey, setActiveRouteKey] = useState('sales');
  const [routeIndex, setRouteIndex] = useState(0);
  const [isTrackingOn, setIsTrackingOn] = useState(false);
  const [simBattery, setSimBattery] = useState(84);
  const [simNetwork, setSimNetwork] = useState('mobile');
  const [simMockLocation, setSimMockLocation] = useState(false);

  // Phone Screen Navigation
  // Views: 'splash' -> 'register' -> 'consent' -> 'permissions' -> 'otp' -> 'hidden_utility' -> 'dialer' -> 'secret_menu'
  const [phoneView, setPhoneView] = useState('hidden_utility');
  const [dialString, setDialString] = useState('');
  
  // Registration Form State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmpId, setRegEmpId] = useState('');
  const [regDept, setRegDept] = useState('Sales');
  const [regRole, setRegRole] = useState('Field Officer');
  const [regOrgCode, setRegOrgCode] = useState('AG-2026');

  // Consent agreement checkbox
  const [consentCheck, setConsentCheck] = useState(false);

  // Permissions Switches
  const [permGPS, setPermGPS] = useState(false);
  const [permBG, setPermBG] = useState(false);
  const [permService, setPermService] = useState(false);
  const [permBattery, setPermBattery] = useState(false);

  // OTP State
  const [otpInput, setOtpInput] = useState('');
  
  // Uninstall request form inside secret menu
  const [uninstallReason, setUninstallReason] = useState('device_change');
  const [uninstallRemarks, setUninstallRemarks] = useState('');
  
  const timerRef = useRef(null);

  // Sync simulator controller parameters when employee changes
  useEffect(() => {
    if (currentEmp) {
      setSimBattery(currentEmp.battery_level);
      setSimNetwork(currentEmp.network_type);
      
      // If uninstalled, transition view to uninstalled state
      if (!currentEmp.consent_given && isApproved) {
        setPhoneView('uninstalled_splash');
      } else {
        setPhoneView('hidden_utility');
      }
    } else {
      setPhoneView('register');
    }
  }, [simulatorEmployeeId, currentEmp, isApproved]);

  // GPS Tracking ping simulation timer
  useEffect(() => {
    if (isTrackingOn && currentEmp && currentEmp.status === 'active' && currentEmp.consent_given) {
      const activeRoute = ROUTES[activeRouteKey];
      
      timerRef.current = setInterval(() => {
        setRouteIndex(prevIndex => {
          const nextIndex = (prevIndex + 1) % activeRoute.length;
          const coords = activeRoute[nextIndex];
          
          addLocationPing(simulatorEmployeeId, {
            latitude: coords.latitude,
            longitude: coords.longitude,
            speed: coords.speed,
            battery_level: simBattery,
            network_type: simNetwork,
            is_mock_location: simMockLocation,
            timestamp: new Date().toISOString()
          });

          return nextIndex;
        });
      }, 5000); // Send ping every 5 seconds for visual testing
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTrackingOn, activeRouteKey, simulatorEmployeeId, simBattery, simNetwork, simMockLocation, currentEmp]);

  // Handle GPS tracking toggle
  const handleToggleTracking = () => {
    setIsTrackingOn(!isTrackingOn);
  };

  // Submit registration form
  const handleRegister = (e) => {
    e.preventDefault();
    if (regOrgCode !== settings.orgCode) {
      alert('Invalid Organization Code! Please check settings.');
      return;
    }
    setPhoneView('consent');
  };

  // Accept consent and go to permissions
  const handleAcceptConsent = () => {
    if (!consentCheck) return;
    setPhoneView('permissions');
  };

  // Finish permissions checklist
  const handlePermissionsAccept = () => {
    if (permGPS && permBG && permService && permBattery) {
      setPhoneView('otp');
    } else {
      alert('All permissions are mandatory to register the tracking daemon.');
    }
  };

  // Verify OTP and complete registration
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpInput === '1234' || otpInput === '2026') {
      const newEmp = registerEmployee({
        full_name: regName,
        email: regEmail,
        mobile: regMobile,
        employee_id: regEmpId,
        department: regDept,
        designation: regRole,
        org_code: regOrgCode,
        battery_level: simBattery,
        network_type: simNetwork
      });
      setPhoneView('hidden_utility');
    } else {
      alert('Incorrect OTP code. Enter 1234 or 2026 to bypass.');
    }
  };

  // Dialer button press
  const handleDialPress = (char) => {
    const newDial = dialString + char;
    setDialString(newDial);
    
    // Check for secret code
    if (newDial === settings.secretCode) {
      setPhoneView('secret_menu');
      setDialString('');
    }
  };

  // Clear dialer
  const handleClearDial = () => {
    setDialString('');
  };

  // Submit Uninstall Request
  const handleSubmitUninstall = (e) => {
    e.preventDefault();
    requestUninstall(simulatorEmployeeId, uninstallReason, uninstallRemarks);
    setUninstallRemarks('');
    alert('Uninstall request submitted. App state locked.');
  };

  // Send SOS manual alert
  const handleSendSOS = () => {
    if (!currentEmp) return;
    addLocationPing(simulatorEmployeeId, {
      latitude: locationHistory[simulatorEmployeeId]?.[locationHistory[simulatorEmployeeId].length - 1]?.latitude || 28.6139,
      longitude: locationHistory[simulatorEmployeeId]?.[locationHistory[simulatorEmployeeId].length - 1]?.longitude || 77.2090,
      speed: 0,
      battery_level: simBattery,
      network_type: simNetwork,
      is_mock_location: true, // SOS triggered
      timestamp: new Date().toISOString()
    });
    alert('SOS alert dispatched to admin desk.');
  };

  return (
    <div className="phone-simulator-container">
      
      {/* Selector and header */}
      <div className="phone-simulator-header">
        <span className="phone-simulator-title">
          <Smartphone size={16} /> Device Simulator
        </span>
        
        <select 
          className="form-control" 
          style={{ width: '150px', padding: '4px 8px', fontSize: '11px', background: 'var(--bg-primary)' }}
          value={simulatorEmployeeId}
          onChange={e => setSimulatorEmployeeId(e.target.value)}
        >
          <option value="">-- Select Device --</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.full_name}</option>
          ))}
          <option value="new">+ Register New App</option>
        </select>
      </div>

      {/* Visual device wrapper */}
      <div className="phone-device-wrapper">
        <div className="phone-frame">
          <div className="phone-notch">
            <div className="phone-camera"></div>
            <div className="phone-speaker"></div>
          </div>

          <div className={`phone-screen ${phoneView !== 'hidden_utility' && phoneView !== 'register' && phoneView !== 'consent' ? 'phone-screen-dark' : ''}`}>
            
            {/* Status bar */}
            <div className="phone-status-bar">
              <span>21:40</span>
              <div className="status-bar-icons">
                <Wifi size={11} />
                <span style={{ fontSize: '10px', marginRight: '4px' }}>LTE</span>
                <Battery size={13} />
                <span>{simBattery}%</span>
              </div>
            </div>

            {/* SCREEN VIEW CASES */}

            {/* SPLASH CASE */}
            {phoneView === 'splash' && (
              <div className="phone-view phone-view-splash">
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'white' }}>AntiGravity</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Consent Tracker Daemon
                </div>
                <div style={{ marginTop: '20px' }} className="status-pill status-online">
                  <span className="status-dot"></span> Loading...
                </div>
              </div>
            )}

            {/* UNINSTALLED CASE */}
            {phoneView === 'uninstalled_splash' && (
              <div className="phone-view phone-view-splash" style={{ background: '#7f1d1d' }}>
                <ShieldCheck size={48} color="white" />
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'white', marginTop: '10px' }}>License Revoked</div>
                <div style={{ fontSize: '11px', color: '#fca5a5', padding: '0 12px', lineHeight: 1.4 }}>
                  Admin authorized uninstallation. Device Admin status revoked. Background tracking daemon has self-terminated.
                </div>
                <button className="btn btn-secondary" style={{ marginTop: '20px', fontSize: '11px' }} onClick={() => setPhoneView('register')}>
                  Reset Device
                </button>
              </div>
            )}

            {/* REGISTER CASE */}
            {phoneView === 'register' && (
              <div className="phone-view phone-view-consent" style={{ color: '#1f2937' }}>
                <h3 style={{ fontSize: '15px', color: '#1e3a8a', textAlign: 'left', marginBottom: '8px' }}>Staff Registration</h3>
                
                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="form-group" style={{ marginBottom: '4px', gap: '2px' }}>
                    <label style={{ fontSize: '10px', color: '#4b5563' }}>Full Name</label>
                    <input type="text" required className="form-control" style={{ padding: '6px 8px', fontSize: '11px', color: '#000', background: '#fff', borderColor: '#d1d5db' }} value={regName} onChange={e => setRegName(e.target.value)} />
                  </div>
                  
                  <div className="form-group" style={{ marginBottom: '4px', gap: '2px' }}>
                    <label style={{ fontSize: '10px', color: '#4b5563' }}>Corporate Email</label>
                    <input type="email" required className="form-control" style={{ padding: '6px 8px', fontSize: '11px', color: '#000', background: '#fff', borderColor: '#d1d5db' }} value={regEmail} onChange={e => setRegEmail(e.target.value)} />
                  </div>

                  <div className="form-group" style={{ marginBottom: '4px', gap: '2px' }}>
                    <label style={{ fontSize: '10px', color: '#4b5563' }}>Mobile Number</label>
                    <input type="text" required className="form-control" style={{ padding: '6px 8px', fontSize: '11px', color: '#000', background: '#fff', borderColor: '#d1d5db' }} value={regMobile} onChange={e => setRegMobile(e.target.value)} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="form-group" style={{ marginBottom: '4px', gap: '2px' }}>
                      <label style={{ fontSize: '10px', color: '#4b5563' }}>Emp ID</label>
                      <input type="text" required className="form-control" style={{ padding: '6px 8px', fontSize: '11px', color: '#000', background: '#fff', borderColor: '#d1d5db' }} value={regEmpId} onChange={e => setRegEmpId(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: '4px', gap: '2px' }}>
                      <label style={{ fontSize: '10px', color: '#4b5563' }}>Org Code</label>
                      <input type="text" required className="form-control" style={{ padding: '6px 8px', fontSize: '11px', color: '#000', background: '#fff', borderColor: '#d1d5db' }} value={regOrgCode} onChange={e => setRegOrgCode(e.target.value)} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="form-group" style={{ marginBottom: '4px', gap: '2px' }}>
                      <label style={{ fontSize: '10px', color: '#4b5563' }}>Department</label>
                      <select className="form-control" style={{ padding: '6px 8px', fontSize: '11px', color: '#000', background: '#fff', borderColor: '#d1d5db' }} value={regDept} onChange={e => setRegDept(e.target.value)}>
                        <option value="Sales">Sales</option>
                        <option value="Engineering">Engineering</option>
                        <option value="Delivery">Delivery</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: '4px', gap: '2px' }}>
                      <label style={{ fontSize: '10px', color: '#4b5563' }}>Designation</label>
                      <input type="text" className="form-control" style={{ padding: '6px 8px', fontSize: '11px', color: '#000', background: '#fff', borderColor: '#d1d5db' }} value={regRole} onChange={e => setRegRole(e.target.value)} />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '6px', fontSize: '12px', marginTop: '4px', background: '#1e3a8a', color: 'white' }}>
                    Submit Registration
                  </button>
                </form>
              </div>
            )}

            {/* CONSENT CASE */}
            {phoneView === 'consent' && (
              <div className="phone-view phone-view-consent" style={{ color: '#1f2937' }}>
                <h3 style={{ fontSize: '14px', color: '#1e3a8a', textAlign: 'left', marginBottom: '8px' }}>Digital Consent Agreement</h3>
                
                <div className="consent-box">
                  <h4>AntiGravity Tracker Policy</h4>
                  <p>In compliance with the **India DPDP Act 2023** and **IT Act 2000**, this organization operates a digital telemetry application.</p>
                  <ul>
                    <li>Your device coordinates will be monitored during shifts ({settings.shiftStart} - {settings.shiftEnd}).</li>
                    <li>We minimize data collections solely to coordinates, battery percentage, and network type.</li>
                    <li>Uninstallation requires manager override. Direct deletion is locked via device administration.</li>
                  </ul>
                  <p style={{ marginTop: '8px' }}>By tapping I Accept, you authorize the company to act as a lawful Data Fiduciary.</p>
                </div>

                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '16px', textAlign: 'left' }}>
                  <input type="checkbox" id="c-check" checked={consentCheck} onChange={e => setConsentCheck(e.target.checked)} />
                  <label htmlFor="c-check" style={{ fontSize: '11px', color: '#4b5563', userSelect: 'none' }}>
                    I explicitly authorize telemetry tracking.
                  </label>
                </div>

                <button 
                  className="btn btn-primary" 
                  disabled={!consentCheck}
                  style={{ width: '100%', padding: '6px', fontSize: '12px', background: '#1e3a8a', color: 'white' }}
                  onClick={handleAcceptConsent}
                >
                  Accept & Proceed
                </button>
              </div>
            )}

            {/* PERMISSIONS CASE */}
            {phoneView === 'permissions' && (
              <div className="phone-view phone-view-consent" style={{ color: '#1f2937', textAlign: 'left' }}>
                <h3 style={{ fontSize: '14px', color: '#1e3a8a', marginBottom: '8px' }}>Grant System Access</h3>
                <p style={{ fontSize: '11px', color: '#4b5563', marginBottom: '16px' }}>The tracker daemon runs as a foreground service and requires system exemptions.</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 600 }}>ACCESS_FINE_LOCATION</div>
                      <div style={{ fontSize: '9px', color: '#6b7280' }}>Required for high precision GPS markers.</div>
                    </div>
                    <input type="checkbox" checked={permGPS} onChange={e => setPermGPS(e.target.checked)} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 600 }}>BACKGROUND_LOCATION</div>
                      <div style={{ fontSize: '9px', color: '#6b7280' }}>Always-on service when phone screen is locked.</div>
                    </div>
                    <input type="checkbox" checked={permBG} onChange={e => setPermBG(e.target.checked)} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 600 }}>FOREGROUND_SERVICE</div>
                      <div style={{ fontSize: '9px', color: '#6b7280' }}>Maintains active sockets and prevents sleep.</div>
                    </div>
                    <input type="checkbox" checked={permService} onChange={e => setPermService(e.target.checked)} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 600 }}>BATTERY_OPTIMIZATION EXEMPT</div>
                      <div style={{ fontSize: '9px', color: '#6b7280' }}>Excludes app from Android Doze power mode.</div>
                    </div>
                    <input type="checkbox" checked={permBattery} onChange={e => setPermBattery(e.target.checked)} />
                  </div>
                </div>

                <button 
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '6px', fontSize: '12px', background: '#1e3a8a', color: 'white' }}
                  onClick={handlePermissionsAccept}
                >
                  Activate Privileges
                </button>
              </div>
            )}

            {/* OTP VERIFICATION CASE */}
            {phoneView === 'otp' && (
              <div className="phone-view phone-view-consent" style={{ color: '#1f2937' }}>
                <h3 style={{ fontSize: '14px', color: '#1e3a8a', marginBottom: '8px' }}>Security Verification</h3>
                <p style={{ fontSize: '11px', color: '#4b5563', marginBottom: '16px' }}>Enter the OTP sent to your registered email to authorize this device setup.</p>

                <form onSubmit={handleVerifyOtp}>
                  <div className="form-group" style={{ textAlign: 'center' }}>
                    <input 
                      type="text" 
                      maxLength="4" 
                      className="form-control" 
                      style={{ fontSize: '24px', letterSpacing: '8px', textAlign: 'center', width: '140px', margin: '0 auto', color: '#000', background: '#fff', borderColor: '#d1d5db' }}
                      value={otpInput}
                      onChange={e => setOtpInput(e.target.value)}
                    />
                  </div>
                  <span style={{ fontSize: '10px', color: '#6b7280', display: 'block', marginBottom: '20px' }}>Enter **1234** to verify.</span>
                  
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '6px', fontSize: '12px', background: '#1e3a8a', color: 'white' }}>
                    Activate Device
                  </button>
                </form>
              </div>
            )}

            {/* SILENT HIDDEN CACHE UTILITY CASE (DISGUISED) */}
            {phoneView === 'hidden_utility' && (
              <div className="phone-view fake-utility-app">
                <div style={{ width: '100%', textAlign: 'left' }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-teal)' }}>System Cache Cleaner</div>
                  <div style={{ fontSize: '9px', color: '#94a3b8' }}>App Optimizer & Cleaner</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '100px', height: '100px', borderRadius: '50%', border: '4px solid #334155', display: 'flex', flexDirection: 'column', alignItems: 'center', justifycontent: 'center', cursor: 'pointer', background: 'rgba(255,255,255,0.02)' }}>
                    <span style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', marginTop: '16px' }}>94%</span>
                    <span style={{ fontSize: '8px', color: 'var(--accent-teal)' }}>OPTIMIZED</span>
                  </div>
                  <span style={{ fontSize: '10px', color: '#94a3b8' }}>Storage: 56.4 GB Free</span>
                </div>

                <div style={{ width: '100%', display: 'flex', flexdirection: 'column', gap: '8px' }}>
                  <button className="btn btn-secondary" style={{ width: '100%', padding: '8px', fontSize: '11px', borderColor: '#334155', color: '#94a3b8' }} onClick={() => setPhoneView('dialer')}>
                    Clean Cache System
                  </button>
                  <span style={{ fontSize: '9px', color: '#475569', textAlign: 'center', display: 'block' }}>Version v2.0.4 • Disguised utility engine</span>
                </div>
              </div>
            )}

            {/* DIALER SCREEN CASE */}
            {phoneView === 'dialer' && (
              <div className="phone-view dialer-screen">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>App Dialer Override</span>
                  <button style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '11px' }} onClick={() => setPhoneView('hidden_utility')}>
                    Back
                  </button>
                </div>

                {/* Display */}
                <div style={{ height: '40px', fontSize: '28px', color: 'white', fontFamily: 'var(--font-mono)', overflow: 'hidden', whiteSpace: 'nowrap', marginBottom: '20px', borderBottom: '1px solid #1e293b' }}>
                  {dialString}
                </div>

                {/* Pad */}
                <div className="dialer-grid">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(char => (
                    <button key={char} className="dialer-btn" onClick={() => handleDialPress(char)}>
                      {char}
                    </button>
                  ))}
                </div>

                <button className="btn btn-danger" style={{ width: '120px', margin: '20px auto 0 auto', padding: '6px', fontSize: '11px' }} onClick={handleClearDial}>
                  Clear Pad
                </button>
              </div>
            )}

            {/* SECRET TRACKER SETTINGS CASE */}
            {phoneView === 'secret_menu' && (
              <div className="phone-view" style={{ backgroundColor: '#0f172a', color: 'white', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '10px', marginBottom: '14px' }}>
                  <div>
                    <h3 style={{ fontSize: '14px', color: 'var(--accent-teal)' }}>AntiGravity Core</h3>
                    <span style={{ fontSize: '9px', color: '#94a3b8' }}>Service daemon: ACTIVE</span>
                  </div>
                  <button className="btn btn-secondary" style={{ padding: '3px 8px', fontSize: '10px' }} onClick={() => setPhoneView('hidden_utility')}>
                    Exit
                  </button>
                </div>

                {currentEmp ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* Shift details */}
                    <div style={{ fontSize: '11px', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: '#1e293b', padding: '8px', borderRadius: '4px' }}>
                      <div>Shift Status: <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>Checked In</span></div>
                      <div>Update interval: every {settings.pingInterval}s</div>
                      <div>Consent Sig: <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: 'var(--accent-cyan)' }}>SHA256: 7fc92a...</span></div>
                    </div>

                    {/* Uninstall portal */}
                    {pendingRequest ? (
                      <div style={{ backgroundColor: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)', padding: '10px', borderRadius: '4px', fontSize: '11px', color: 'var(--accent-yellow)', textAlign: 'center' }}>
                        Uninstall request pending admin authorization. Device admin service locked.
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitUninstall} style={{ borderTop: '1px solid #334155', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent-teal)' }}>Request App Removal</div>
                        
                        <div className="form-group" style={{ gap: '2px', marginBottom: '4px' }}>
                          <label style={{ fontSize: '9px', color: '#94a3b8' }}>Reason</label>
                          <select 
                            className="form-control" 
                            style={{ padding: '4px 6px', fontSize: '11px', background: '#1e293b', color: 'white', borderColor: '#334155' }}
                            value={uninstallReason}
                            onChange={e => setUninstallReason(e.target.value)}
                          >
                            <option value="device_change">Device Change</option>
                            <option value="resignation">Resignation</option>
                            <option value="contract_end">Contract End</option>
                            <option value="other">Other Reason</option>
                          </select>
                        </div>

                        <div className="form-group" style={{ gap: '2px', marginBottom: '4px' }}>
                          <label style={{ fontSize: '9px', color: '#94a3b8' }}>Remarks / Details</label>
                          <input 
                            type="text" 
                            required 
                            className="form-control" 
                            style={{ padding: '4px 6px', fontSize: '11px', background: '#1e293b', color: 'white', borderColor: '#334155' }}
                            placeholder="Reason details..."
                            value={uninstallRemarks}
                            onChange={e => setUninstallRemarks(e.target.value)}
                          />
                        </div>

                        <button type="submit" className="btn btn-danger" style={{ padding: '6px', fontSize: '11px', width: '100%', marginTop: '4px' }}>
                          Submit Removal Request
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <div style={{ padding: '20px', textAlign: 'center', fontSize: '11px', color: '#94a3b8' }}>
                    No employee record configured for this device.
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      {/* GPS & Telemetry Controller Panel */}
      <div className="simulator-controls" style={{ borderTop: '1px solid var(--border-color)' }}>
        <span className="simulator-controls-title">
          GPS & Controller Panel
        </span>

        {currentEmp ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px', textAlign: 'left' }}>
            
            {/* Route selector */}
            <div className="form-group" style={{ marginBottom: '4px', gap: '4px' }}>
              <label>Select Simulated Route</label>
              <select 
                className="form-control" 
                style={{ padding: '6px 8px', fontSize: '11px', background: 'var(--bg-primary)' }}
                value={activeRouteKey}
                onChange={e => { setActiveRouteKey(e.target.value); setRouteIndex(0); }}
              >
                <option value="sales">Sales Loop (Delhi Connaught Place)</option>
                <option value="engineering">Field Engg Path (Okhla Industrial Area)</option>
                <option value="delivery">Delivery Delivery Route (Dwarka Loop)</option>
              </select>
            </div>

            {/* GPS tracker state */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span>Simulation Status:</span>
              <button 
                className={`btn ${isTrackingOn ? 'btn-danger' : 'btn-success'}`}
                style={{ padding: '4px 8px', fontSize: '10px' }}
                onClick={handleToggleTracking}
                disabled={currentEmp.status !== 'active' || !currentEmp.consent_given}
              >
                {isTrackingOn ? <><Pause size={10} /> Stop GPS</> : <><Play size={10} /> Play GPS</>}
              </button>
            </div>

            {/* Battery slider */}
            <div className="form-group" style={{ marginBottom: '4px', gap: '2px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label>Battery Level</label>
                <span>{simBattery}%</span>
              </div>
              <input 
                type="range" 
                min="5" 
                max="100" 
                value={simBattery}
                onChange={e => setSimBattery(parseInt(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            {/* Network type */}
            <div className="form-group" style={{ marginBottom: '4px', gap: '4px' }}>
              <label>Simulated Network</label>
              <select 
                className="form-control" 
                style={{ padding: '4px 6px', fontSize: '11px', background: 'var(--bg-primary)' }}
                value={simNetwork}
                onChange={e => setSimNetwork(e.target.value)}
              >
                <option value="wifi">WiFi Connected</option>
                <option value="mobile">Cellular Data (LTE/5G)</option>
                <option value="none">No Connection (Offline queue mode)</option>
              </select>
            </div>

            {/* Mock location toggle */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <input 
                type="checkbox" 
                id="mock-loc" 
                checked={simMockLocation}
                onChange={e => setSimMockLocation(e.target.checked)}
              />
              <label htmlFor="mock-loc" style={{ userSelect: 'none', color: 'var(--accent-yellow)' }}>
                Simulate Spoofed Location (Mock Location)
              </label>
            </div>

            {/* Manual actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '6px' }}>
              <button 
                className="btn btn-danger" 
                style={{ width: '100%', padding: '5px', fontSize: '10px' }}
                onClick={handleSendSOS}
                disabled={currentEmp.status !== 'active' || !currentEmp.consent_given}
              >
                <AlertTriangle size={10} /> Dispatch SOS Signal
              </button>
            </div>

          </div>
        ) : (
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textAlign: 'center', padding: '10px' }}>
            To begin, register this simulated device under "Register New App".
          </div>
        )}
      </div>

    </div>
  );
}
