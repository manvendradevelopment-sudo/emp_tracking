import React, { createContext, useContext, useState, useEffect } from 'react';

const TrackingContext = createContext();

// Default coordinates centered around Delhi, India
const DELHI_COORDS = { lat: 28.6139, lng: 77.2090 };

const DEFAULT_EMPLOYEES = [
  {
    id: 'emp-001',
    employee_id: 'EMP-001',
    full_name: 'John Doe',
    email: 'john.doe@company.com',
    mobile: '+91 98765 43210',
    department: 'Sales',
    designation: 'Sales Lead',
    manager_id: 'mgr-01',
    org_code: 'AG-2026',
    device_model: 'Samsung Galaxy S23 Ultra',
    os_version: 'Android 14',
    app_version: 'v2.0.4',
    consent_given: true,
    consent_timestamp: '2026-05-28T09:15:30.000Z',
    status: 'active', // active, inactive, suspended, on_leave
    shift_start: '09:00',
    shift_end: '18:00',
    registered_at: '2026-05-28T09:20:00.000Z',
    last_seen: '2026-05-30T15:58:30.000Z',
    battery_level: 84,
    network_type: 'mobile',
    speed: 4.2
  },
  {
    id: 'emp-002',
    employee_id: 'EMP-002',
    full_name: 'Sarah Smith',
    email: 'sarah.s@company.com',
    mobile: '+91 99999 88888',
    department: 'Engineering',
    designation: 'Field Engineer',
    manager_id: 'mgr-01',
    org_code: 'AG-2026',
    device_model: 'iPhone 15 Pro',
    os_version: 'iOS 17.4',
    app_version: 'v2.0.1',
    consent_given: true,
    consent_timestamp: '2026-05-29T10:04:15.000Z',
    status: 'active',
    shift_start: '09:00',
    shift_end: '18:00',
    registered_at: '2026-05-29T10:10:00.000Z',
    last_seen: '2026-05-30T15:45:00.000Z',
    battery_level: 14, // Low battery trigger
    network_type: 'wifi',
    speed: 0.0
  },
  {
    id: 'emp-003',
    employee_id: 'EMP-003',
    full_name: 'David Lee',
    email: 'david.lee@company.com',
    mobile: '+91 88888 77777',
    department: 'Delivery',
    designation: 'Delivery Associate',
    manager_id: 'mgr-02',
    org_code: 'AG-2026',
    device_model: 'OnePlus 11 5G',
    os_version: 'Android 13',
    app_version: 'v2.0.4',
    consent_given: true,
    consent_timestamp: '2026-05-25T08:30:10.000Z',
    status: 'active',
    shift_start: '08:00',
    shift_end: '17:00',
    registered_at: '2026-05-25T08:35:00.000Z',
    last_seen: '2026-05-30T13:10:00.000Z', // Offline trigger (> 2 hours)
    battery_level: 56,
    network_type: 'mobile',
    speed: 0.0
  },
  {
    id: 'emp-004',
    employee_id: 'EMP-004',
    full_name: 'Priya Sharma',
    email: 'priya.s@company.com',
    mobile: '+91 77777 66666',
    department: 'Sales',
    designation: 'Key Account Manager',
    manager_id: 'mgr-01',
    org_code: 'AG-2026',
    device_model: 'Google Pixel 8 Pro',
    os_version: 'Android 14',
    app_version: 'v2.0.4',
    consent_given: true,
    consent_timestamp: '2026-05-20T09:02:11.000Z',
    status: 'on_leave',
    shift_start: '09:00',
    shift_end: '18:00',
    registered_at: '2026-05-20T09:10:00.000Z',
    last_seen: '2026-05-29T18:02:00.000Z',
    battery_level: 98,
    network_type: 'none',
    speed: 0.0
  },
  {
    id: 'emp-005',
    employee_id: 'EMP-005',
    full_name: 'Rakesh Patel',
    email: 'rakesh.patel@company.com',
    mobile: '+91 91234 56789',
    department: 'Delivery',
    designation: 'Dispatch Officer',
    manager_id: 'mgr-02',
    org_code: 'AG-2026',
    device_model: 'Redmi Note 12 Pro',
    os_version: 'Android 12',
    app_version: 'v1.9.8',
    consent_given: true,
    consent_timestamp: '2026-05-10T11:45:00.000Z',
    status: 'suspended',
    shift_start: '09:00',
    shift_end: '18:00',
    registered_at: '2026-05-10T12:00:00.000Z',
    last_seen: '2026-05-25T17:30:00.000Z',
    battery_level: 45,
    network_type: 'mobile',
    speed: 0.0
  }
];

const DEFAULT_HISTORY = {
  'emp-001': [
    { timestamp: '2026-05-30T09:00:00Z', latitude: 28.6139, longitude: 77.2090, accuracy: 5, speed: 0, battery_level: 100, network_type: 'wifi' },
    { timestamp: '2026-05-30T10:00:00Z', latitude: 28.6150, longitude: 77.2130, accuracy: 8, speed: 3.5, battery_level: 96, network_type: 'mobile' },
    { timestamp: '2026-05-30T11:00:00Z', latitude: 28.6185, longitude: 77.2210, accuracy: 5, speed: 5.8, battery_level: 92, network_type: 'mobile' },
    { timestamp: '2026-05-30T12:00:00Z', latitude: 28.6250, longitude: 77.2280, accuracy: 6, speed: 12.0, battery_level: 89, network_type: 'mobile' },
    { timestamp: '2026-05-30T13:00:00Z', latitude: 28.6310, longitude: 77.2340, accuracy: 5, speed: 1.5, battery_level: 86, network_type: 'wifi' },
    { timestamp: '2026-05-30T14:30:00Z', latitude: 28.6290, longitude: 77.2250, accuracy: 5, speed: 4.8, battery_level: 85, network_type: 'mobile' },
    { timestamp: '2026-05-30T15:58:30Z', latitude: 28.6200, longitude: 77.2150, accuracy: 5, speed: 4.2, battery_level: 84, network_type: 'mobile' }
  ],
  'emp-002': [
    { timestamp: '2026-05-30T09:30:00Z', latitude: 28.5355, longitude: 77.2748, accuracy: 5, speed: 0, battery_level: 30, network_type: 'wifi' },
    { timestamp: '2026-05-30T10:30:00Z', latitude: 28.5380, longitude: 77.2800, accuracy: 7, speed: 1.2, battery_level: 26, network_type: 'mobile' },
    { timestamp: '2026-05-30T12:30:00Z', latitude: 28.5420, longitude: 77.2860, accuracy: 5, speed: 0, battery_level: 21, network_type: 'wifi' },
    { timestamp: '2026-05-30T14:00:00Z', latitude: 28.5460, longitude: 77.2910, accuracy: 5, speed: 2.1, battery_level: 18, network_type: 'mobile' },
    { timestamp: '2026-05-30T15:45:00Z', latitude: 28.5490, longitude: 77.2950, accuracy: 8, speed: 0, battery_level: 14, network_type: 'wifi' }
  ],
  'emp-003': [
    { timestamp: '2026-05-30T08:05:00Z', latitude: 28.5562, longitude: 77.1000, accuracy: 5, speed: 0, battery_level: 80, network_type: 'mobile' },
    { timestamp: '2026-05-30T09:30:00Z', latitude: 28.5600, longitude: 77.1080, accuracy: 12, speed: 8.5, battery_level: 74, network_type: 'mobile' },
    { timestamp: '2026-05-30T11:00:00Z', latitude: 28.5650, longitude: 77.1190, accuracy: 6, speed: 15.2, battery_level: 68, network_type: 'mobile' },
    { timestamp: '2026-05-30T13:10:00Z', latitude: 28.5720, longitude: 77.1300, accuracy: 5, speed: 0, battery_level: 56, network_type: 'mobile' }
  ]
};

const DEFAULT_UNINSTALLS = [
  {
    id: 'un-01',
    employee_id: 'emp-002',
    employee_name: 'Sarah Smith',
    employee_eid: 'EMP-002',
    reason: 'device_change',
    remarks: 'Upgrading to a new company phone tomorrow. Need device approval revoked.',
    status: 'pending', // pending, approved, rejected, deferred
    requested_at: '2026-05-30T14:15:00.000Z',
    resolved_at: null,
    resolved_by: null,
    admin_note: null
  },
  {
    id: 'un-02',
    employee_id: 'emp-005',
    employee_name: 'Rakesh Patel',
    employee_eid: 'EMP-005',
    reason: 'contract_end',
    remarks: 'Contract expired on May 24th.',
    status: 'approved',
    requested_at: '2026-05-25T11:00:00.000Z',
    resolved_at: '2026-05-25T14:30:00.000Z',
    resolved_by: 'Super Admin',
    admin_note: 'Verified contract termination with HR. Approved uninstall.'
  }
];

const DEFAULT_ALERTS = [
  {
    id: 'alert-01',
    employee_id: 'emp-002',
    employee_name: 'Sarah Smith',
    type: 'low_battery', // low_battery, geofence_breach, offline, sos, registration
    message: 'Device battery level is critical (14%).',
    timestamp: '2026-05-30T15:45:00.000Z',
    read: false,
    severity: 'warning' // info, warning, danger
  },
  {
    id: 'alert-02',
    employee_id: 'emp-003',
    employee_name: 'David Lee',
    type: 'offline',
    message: 'Device has been offline for more than 2 hours during shift hours.',
    timestamp: '2026-05-30T15:10:00.000Z',
    read: false,
    severity: 'danger'
  }
];

const DEFAULT_ATTENDANCE = [
  {
    id: 'att-01',
    employee_id: 'emp-001',
    employee_name: 'John Doe',
    date: '2026-05-30',
    first_ping: '09:00:00',
    last_ping: '15:58:30',
    hours_active: '6h 58m',
    distance_covered: 12.8, // km
    status: 'present' // present, late, absent
  },
  {
    id: 'att-02',
    employee_id: 'emp-002',
    employee_name: 'Sarah Smith',
    date: '2026-05-30',
    first_ping: '09:30:00',
    last_ping: '15:45:00',
    hours_active: '6h 15m',
    distance_covered: 4.5,
    status: 'late' // Shift starts at 09:00, logged in at 09:30
  },
  {
    id: 'att-03',
    employee_id: 'emp-003',
    employee_name: 'David Lee',
    date: '2026-05-30',
    first_ping: '08:05:00',
    last_ping: '13:10:00',
    hours_active: '5h 05m',
    distance_covered: 8.2,
    status: 'present'
  }
];

const DEFAULT_GEOFENCES = [
  {
    id: 'geo-01',
    name: 'Main HQ Office',
    center: [28.6139, 77.2090],
    radius: 400, // meters
    type: 'circle',
    assigned_groups: ['Sales', 'Engineering'],
    alert_on: 'exit'
  },
  {
    id: 'geo-02',
    name: 'Okhla Tech Zone',
    center: [28.5355, 77.2748],
    radius: 600,
    type: 'circle',
    assigned_groups: ['Engineering'],
    alert_on: 'entry'
  }
];

const DEFAULT_SETTINGS = {
  companyName: 'AntiGravity Corp',
  orgCode: 'AG-2026',
  shiftStart: '09:00',
  shiftEnd: '18:00',
  trackingMode: 'work_hours', // always, work_hours, manual
  pingInterval: 30, // seconds
  secretCode: '*#9999#',
  dataRetention: 90 // days
};

export const TrackingProvider = ({ children }) => {
  // Load data from localStorage or fallback to defaults
  const [employees, setEmployees] = useState(() => {
    const local = localStorage.getItem('ag_employees');
    return local ? JSON.parse(local) : DEFAULT_EMPLOYEES;
  });

  const [locationHistory, setLocationHistory] = useState(() => {
    const local = localStorage.getItem('ag_location_history');
    return local ? JSON.parse(local) : DEFAULT_HISTORY;
  });

  const [uninstallRequests, setUninstallRequests] = useState(() => {
    const local = localStorage.getItem('ag_uninstall_requests');
    return local ? JSON.parse(local) : DEFAULT_UNINSTALLS;
  });

  const [alerts, setAlerts] = useState(() => {
    const local = localStorage.getItem('ag_alerts');
    return local ? JSON.parse(local) : DEFAULT_ALERTS;
  });

  const [attendance, setAttendance] = useState(() => {
    const local = localStorage.getItem('ag_attendance');
    return local ? JSON.parse(local) : DEFAULT_ATTENDANCE;
  });

  const [geofences, setGeofences] = useState(() => {
    const local = localStorage.getItem('ag_geofences');
    return local ? JSON.parse(local) : DEFAULT_GEOFENCES;
  });

  const [settings, setSettings] = useState(() => {
    const local = localStorage.getItem('ag_settings');
    return local ? JSON.parse(local) : DEFAULT_SETTINGS;
  });

  // Simulator Active Phone state
  const [simulatorEmployeeId, setSimulatorEmployeeId] = useState('emp-001');

  // Persistence hooks
  useEffect(() => {
    localStorage.setItem('ag_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('ag_location_history', JSON.stringify(locationHistory));
  }, [locationHistory]);

  useEffect(() => {
    localStorage.setItem('ag_uninstall_requests', JSON.stringify(uninstallRequests));
  }, [uninstallRequests]);

  useEffect(() => {
    localStorage.setItem('ag_alerts', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem('ag_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('ag_geofences', JSON.stringify(geofences));
  }, [geofences]);

  useEffect(() => {
    localStorage.setItem('ag_settings', JSON.stringify(settings));
  }, [settings]);

  // Helper: Trigger Alert
  const triggerAlert = (type, employeeId, message, severity = 'warning') => {
    const employee = employees.find(e => e.id === employeeId);
    const employeeName = employee ? employee.full_name : 'Unknown Device';

    const newAlert = {
      id: `alert-${Date.now()}`,
      employee_id: employeeId,
      employee_name: employeeName,
      type,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      severity
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  // Helper: Register Employee
  const registerEmployee = (details) => {
    const id = `emp-${Date.now()}`;
    const newEmployee = {
      id,
      employee_id: details.employee_id || `EMP-${Math.floor(100 + Math.random() * 900)}`,
      full_name: details.full_name,
      email: details.email,
      mobile: details.mobile,
      department: details.department || 'Sales',
      designation: details.designation || 'Field Representative',
      manager_id: 'mgr-01',
      org_code: details.org_code,
      device_model: details.device_model || 'Android Simulator',
      os_version: details.os_version || 'Android 14',
      app_version: 'v2.0.5',
      consent_given: true,
      consent_timestamp: new Date().toISOString(),
      status: 'active',
      shift_start: settings.shiftStart,
      shift_end: settings.shiftEnd,
      registered_at: new Date().toISOString(),
      last_seen: new Date().toISOString(),
      battery_level: details.battery_level || 100,
      network_type: details.network_type || 'mobile',
      speed: 0
    };

    setEmployees(prev => [...prev, newEmployee]);
    // Pre-populate empty history path
    setLocationHistory(prev => ({
      ...prev,
      [id]: [
        {
          timestamp: new Date().toISOString(),
          latitude: DELHI_COORDS.lat,
          longitude: DELHI_COORDS.lng,
          accuracy: 5,
          speed: 0,
          battery_level: details.battery_level || 100,
          network_type: details.network_type || 'mobile'
        }
      ]
    }));

    // Trigger alert
    triggerAlert('registration', id, `New employee registration: ${details.full_name} (${newEmployee.employee_id}).`, 'info');
    
    // Set active in simulator
    setSimulatorEmployeeId(id);
    return newEmployee;
  };

  // Helper: Add GPS Location Ping
  const addLocationPing = (employeeId, ping) => {
    // 1. Update employee stats
    setEmployees(prev => prev.map(emp => {
      if (emp.id === employeeId) {
        return {
          ...emp,
          last_seen: new Date().toISOString(),
          battery_level: ping.battery_level ?? emp.battery_level,
          network_type: ping.network_type ?? emp.network_type,
          speed: ping.speed ?? emp.speed,
          status: emp.status === 'inactive' ? 'active' : emp.status
        };
      }
      return emp;
    }));

    // 2. Append history
    const historyItem = {
      timestamp: ping.timestamp || new Date().toISOString(),
      latitude: parseFloat(ping.latitude),
      longitude: parseFloat(ping.longitude),
      accuracy: ping.accuracy || 5,
      speed: ping.speed || 0,
      battery_level: ping.battery_level ?? 100,
      network_type: ping.network_type ?? 'mobile',
      is_mock_location: ping.is_mock_location ?? false
    };

    setLocationHistory(prev => {
      const path = prev[employeeId] || [];
      return {
        ...prev,
        [employeeId]: [...path, historyItem]
      };
    });

    // 3. Process Business Logic:
    // A. Check mock location alert
    if (ping.is_mock_location) {
      triggerAlert('sos', employeeId, `Mock Location Detected! The employee may be spoofing GPS.`, 'danger');
    }

    // B. Check Low Battery Alert
    if (ping.battery_level !== undefined && ping.battery_level < 15) {
      const activeAlerts = alerts.filter(a => a.employee_id === employeeId && a.type === 'low_battery' && !a.read);
      if (activeAlerts.length === 0) {
        triggerAlert('low_battery', employeeId, `Device battery is critical (${ping.battery_level}%).`, 'warning');
      }
    }

    // C. Check Geo-fence Breaches
    const currentLoc = [parseFloat(ping.latitude), parseFloat(ping.longitude)];
    geofences.forEach(fence => {
      const distance = getDistance(currentLoc[0], currentLoc[1], fence.center[0], fence.center[1]); // in meters
      const isInside = distance <= fence.radius;
      
      // Get previous location to detect transition
      const history = locationHistory[employeeId] || [];
      if (history.length > 0) {
        const prevPing = history[history.length - 1];
        const prevDistance = getDistance(prevPing.latitude, prevPing.longitude, fence.center[0], fence.center[1]);
        const wasInside = prevDistance <= fence.radius;

        if (isInside && !wasInside && fence.alert_on === 'entry') {
          triggerAlert('geofence_breach', employeeId, `Entered geo-fenced zone: "${fence.name}".`, 'info');
        } else if (!isInside && wasInside && fence.alert_on === 'exit') {
          triggerAlert('geofence_breach', employeeId, `Exited geo-fenced zone: "${fence.name}".`, 'danger');
        }
      }
    });

    // D. Update Attendance
    const todayStr = new Date().toISOString().split('T')[0];
    setAttendance(prev => {
      const recordIndex = prev.findIndex(r => r.employee_id === employeeId && r.date === todayStr);
      const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
      
      const emp = employees.find(e => e.id === employeeId);
      const empName = emp ? emp.full_name : 'Unknown';

      // Estimate distance covered from location history
      const history = locationHistory[employeeId] || [];
      let totalDist = 0;
      if (history.length > 1) {
        for (let i = 1; i < history.length; i++) {
          totalDist += getDistance(history[i-1].latitude, history[i-1].longitude, history[i].latitude, history[i].longitude) / 1000;
        }
      }
      totalDist = parseFloat(totalDist.toFixed(2));

      if (recordIndex === -1) {
        // First ping of the day -> Check in!
        const shiftStartHours = parseInt(settings.shiftStart.split(':')[0]);
        const shiftStartMins = parseInt(settings.shiftStart.split(':')[1]);
        const currentHours = new Date().getHours();
        const currentMins = new Date().getMinutes();
        
        let status = 'present';
        if (currentHours > shiftStartHours || (currentHours === shiftStartHours && currentMins > shiftStartMins)) {
          status = 'late';
        }

        const newRecord = {
          id: `att-${Date.now()}`,
          employee_id: employeeId,
          employee_name: empName,
          date: todayStr,
          first_ping: timeStr,
          last_ping: timeStr,
          hours_active: '0h 01m',
          distance_covered: totalDist,
          status
        };
        return [...prev, newRecord];
      } else {
        // Update last ping
        return prev.map((rec, idx) => {
          if (idx === recordIndex) {
            const first = rec.first_ping;
            const diffMs = Math.abs(new Date(`${todayStr}T${timeStr}`) - new Date(`${todayStr}T${first}`));
            const diffHrs = Math.floor(diffMs / 3600000);
            const diffMins = Math.floor((diffMs % 3600000) / 60000);
            
            return {
              ...rec,
              last_ping: timeStr,
              hours_active: `${diffHrs}h ${diffMins}m`,
              distance_covered: totalDist
            };
          }
          return rec;
        });
      }
    });
  };

  // Helper: Haversine distance calculator
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // meters
    const phi1 = lat1 * Math.PI/180;
    const phi2 = lat2 * Math.PI/180;
    const deltaPhi = (lat2-lat1) * Math.PI/180;
    const deltaLambda = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(deltaPhi/2) * Math.sin(deltaPhi/2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(deltaLambda/2) * Math.sin(deltaLambda/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // in meters
  };

  // Helper: Submit Uninstall Request
  const requestUninstall = (employeeId, reason, remarks) => {
    const employee = employees.find(e => e.id === employeeId);
    const newRequest = {
      id: `un-${Date.now()}`,
      employee_id: employeeId,
      employee_name: employee ? employee.full_name : 'Unknown',
      employee_eid: employee ? employee.employee_id : 'EMP-XXX',
      reason,
      remarks,
      status: 'pending',
      requested_at: new Date().toISOString(),
      resolved_at: null,
      resolved_by: 'Admin',
      admin_note: null
    };

    setUninstallRequests(prev => [newRequest, ...prev]);
    triggerAlert('uninstall_request', employeeId, `${employee ? employee.full_name : 'An employee'} requested app uninstallation.`, 'warning');
  };

  // Helper: Approve Uninstall Request
  const approveUninstall = (id, adminNote = '') => {
    const req = uninstallRequests.find(r => r.id === id);
    if (!req) return;

    setUninstallRequests(prev => prev.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: 'approved',
          resolved_at: new Date().toISOString(),
          admin_note: adminNote
        };
      }
      return r;
    }));

    // Update Employee Status
    setEmployees(prev => prev.map(emp => {
      if (emp.id === req.employee_id) {
        return {
          ...emp,
          status: 'inactive',
          consent_given: false
        };
      }
      return emp;
    }));

    // Create system alert
    triggerAlert('sos', req.employee_id, `Uninstall approved. Device authorization revoked. App uninstalled remotely.`, 'info');
  };

  // Helper: Reject Uninstall Request
  const rejectUninstall = (id, adminNote = '') => {
    const req = uninstallRequests.find(r => r.id === id);
    if (!req) return;

    setUninstallRequests(prev => prev.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: 'rejected',
          resolved_at: new Date().toISOString(),
          admin_note: adminNote
        };
      }
      return r;
    }));

    triggerAlert('uninstall_request', req.employee_id, `Uninstall request was rejected by admin: ${adminNote}`, 'info');
  };

  // Helper: Delete / Deactivate Employee
  const suspendEmployee = (id, newStatus) => {
    setEmployees(prev => prev.map(emp => {
      if (emp.id === id) {
        return { ...emp, status: newStatus };
      }
      return emp;
    }));
    triggerAlert('sos', id, `Employee status changed to: ${newStatus}`, 'info');
  };

  // Helper: Clear/Reset database
  const clearDatabase = () => {
    localStorage.removeItem('ag_employees');
    localStorage.removeItem('ag_location_history');
    localStorage.removeItem('ag_uninstall_requests');
    localStorage.removeItem('ag_alerts');
    localStorage.removeItem('ag_attendance');
    localStorage.removeItem('ag_geofences');
    localStorage.removeItem('ag_settings');

    setEmployees(DEFAULT_EMPLOYEES);
    setLocationHistory(DEFAULT_HISTORY);
    setUninstallRequests(DEFAULT_UNINSTALLS);
    setAlerts(DEFAULT_ALERTS);
    setAttendance(DEFAULT_ATTENDANCE);
    setGeofences(DEFAULT_GEOFENCES);
    setSettings(DEFAULT_SETTINGS);
    setSimulatorEmployeeId('emp-001');
  };

  // Helper: Add new Geofence
  const addGeofence = (newFence) => {
    const fence = {
      id: `geo-${Date.now()}`,
      name: newFence.name || 'New Fence Area',
      center: newFence.center || [DELHI_COORDS.lat, DELHI_COORDS.lng],
      radius: newFence.radius || 300,
      type: 'circle',
      assigned_groups: newFence.assigned_groups || ['Sales'],
      alert_on: newFence.alert_on || 'entry'
    };
    setGeofences(prev => [...prev, fence]);
  };

  // Helper: Delete Geofence
  const deleteGeofence = (id) => {
    setGeofences(prev => prev.filter(f => f.id !== id));
  };

  // Helper: Mark alert as read
  const markAlertAsRead = (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  };

  const markAllAlertsAsRead = () => {
    setAlerts(prev => prev.map(a => ({ ...a, read: true })));
  };

  return (
    <TrackingContext.Provider value={{
      employees,
      setEmployees,
      locationHistory,
      addLocationPing,
      uninstallRequests,
      requestUninstall,
      approveUninstall,
      rejectUninstall,
      alerts,
      markAlertAsRead,
      markAllAlertsAsRead,
      attendance,
      geofences,
      addGeofence,
      deleteGeofence,
      settings,
      setSettings,
      suspendEmployee,
      clearDatabase,
      simulatorEmployeeId,
      setSimulatorEmployeeId,
      registerEmployee,
      delhiCenter: DELHI_COORDS
    }}>
      {children}
    </TrackingContext.Provider>
  );
};

export const useTracking = () => useContext(TrackingContext);
