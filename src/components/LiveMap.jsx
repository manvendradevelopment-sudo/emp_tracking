import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useTracking } from '../context/TrackingContext';
import { Shield, MapPin, Eye, Compass, Search, Filter, Battery, Wifi, Award, Trash2 } from 'lucide-react';

export default function LiveMap() {
  const { 
    employees, 
    locationHistory, 
    geofences, 
    addGeofence, 
    deleteGeofence, 
    delhiCenter 
  } = useTracking();

  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef({});
  const circlesRef = useRef({});
  
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedEmployeeId, setFocusedEmployeeId] = useState(null);

  // Geo-fence creator state
  const [isDrawingFence, setIsDrawingFence] = useState(false);
  const [newFenceName, setNewFenceName] = useState('');
  const [newFenceRadius, setNewFenceRadius] = useState(300);
  const [newFenceCenter, setNewFenceCenter] = useState(null);

  // Status color mapper
  const getStatusColor = (emp) => {
    if (emp.status === 'on_leave') return '#3b82f6'; // Blue
    if (emp.status === 'suspended' || emp.status === 'inactive') return '#6b7280'; // Grey

    // Check if offline based on last seen time (e.g. > 30 mins)
    const lastSeen = new Date(emp.last_seen);
    const now = new Date();
    if ((now - lastSeen) > 30 * 60 * 1000) {
      return '#ef4444'; // Red (Offline)
    }
    
    // Check speed for idle vs online
    return emp.speed > 0.5 ? '#10b981' : '#f59e0b'; // Green (moving) vs Yellow (idle)
  };

  // Pulse Icon Creator
  const createPulsingIcon = (color) => {
    return L.divIcon({
      className: 'custom-pulsing-icon',
      html: `
        <div class="marker-pin-wrapper">
          <div class="marker-pin-pulse" style="background-color: ${color}"></div>
          <div class="marker-pin-core" style="background-color: ${color}"></div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  // 1. Initialize Map
  useEffect(() => {
    if (!mapRef.current) return;

    // Create map instance
    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: false
    }).setView([delhiCenter.lat, delhiCenter.lng], 13);

    // Dark Tile Layer from CartoDB
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 20
    }).addTo(map);

    mapInstance.current = map;

    // Handle map click for drawing geo-fence
    map.on('click', (e) => {
      // Access current drawing ref via setter callback or check state
      setNewFenceCenter(prev => {
        // If drawing mode is on, capture click coordinates
        return [e.latlng.lat, e.latlng.lng];
      });
    });

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, [delhiCenter]);

  // 2. Click Handler inside drawing mode
  const handleMapClickEvent = (e) => {
    if (isDrawingFence) {
      setNewFenceCenter([e.latlng.lat, e.latlng.lng]);
    }
  };

  useEffect(() => {
    if (!mapInstance.current) return;
    
    mapInstance.current.off('click');
    mapInstance.current.on('click', (e) => {
      if (isDrawingFence) {
        setNewFenceCenter([e.latlng.lat, e.latlng.lng]);
      }
    });
  }, [isDrawingFence]);

  // 3. Render Geofences
  useEffect(() => {
    if (!mapInstance.current) return;

    // Clear old circles
    Object.keys(circlesRef.current).forEach(id => {
      circlesRef.current[id].remove();
    });
    circlesRef.current = {};

    // Add new circles
    geofences.forEach(fence => {
      const circle = L.circle(fence.center, {
        color: '#00f0ff',
        fillColor: '#00f0ff',
        fillOpacity: 0.08,
        weight: 1.5,
        dashArray: '4, 4',
        radius: fence.radius
      }).addTo(mapInstance.current);

      circle.bindTooltip(`<b>${fence.name}</b><br/>Trigger: Exit alert`, {
        permanent: false,
        direction: 'top'
      });

      circlesRef.current[fence.id] = circle;
    });

    // If drawing a temporary circle
    if (isDrawingFence && newFenceCenter) {
      const tempCircle = L.circle(newFenceCenter, {
        color: '#00d4aa',
        fillColor: '#00d4aa',
        fillOpacity: 0.15,
        weight: 2,
        radius: newFenceRadius
      }).addTo(mapInstance.current);
      
      circlesRef.current['temp'] = tempCircle;
    }

  }, [geofences, isDrawingFence, newFenceCenter, newFenceRadius]);

  // 4. Render Employee Markers
  useEffect(() => {
    if (!mapInstance.current) return;

    const map = mapInstance.current;

    // Filter employees
    const filtered = employees.filter(emp => {
      const matchesDept = selectedDept === 'All' || emp.department === selectedDept;
      
      const lastSeen = new Date(emp.last_seen);
      const now = new Date();
      const isOnline = (now - lastSeen) < 30 * 60 * 1000 && emp.status === 'active';
      const matchesStatus = selectedStatus === 'All' || 
        (selectedStatus === 'Online' && isOnline) || 
        (selectedStatus === 'Offline' && !isOnline && emp.status === 'active') || 
        (selectedStatus === 'Leave' && emp.status === 'on_leave');

      const matchesSearch = emp.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        emp.employee_id.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesDept && matchesStatus && matchesSearch;
    });

    // Remove old markers that are no longer in list
    Object.keys(markersRef.current).forEach(id => {
      if (!filtered.find(emp => emp.id === id)) {
        markersRef.current[id].remove();
        delete markersRef.current[id];
      }
    });

    // Update / Create markers
    filtered.forEach(emp => {
      // Get last known location from history
      const history = locationHistory[emp.id] || [];
      if (history.length === 0) return;
      
      const lastPing = history[history.length - 1];
      const coords = [lastPing.latitude, lastPing.longitude];
      const color = getStatusColor(emp);

      const popupHtml = `
        <div style="font-family: var(--font-sans); width: 180px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <div style="width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg, var(--accent-cyan), var(--accent-teal)); display: flex; align-items: center; justify-content: center; font-weight: bold; color: black; font-size: 11px;">
              ${emp.full_name.split(' ').map(n=>n[0]).join('')}
            </div>
            <div>
              <div style="font-weight: 600; font-size: 13px; color: white;">${emp.full_name}</div>
              <div style="font-size: 10px; color: var(--text-secondary);">${emp.designation}</div>
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 4px; border-top: 1px solid var(--border-color); padding-top: 6px; font-size: 11px; color: var(--text-secondary);">
            <div style="display: flex; justify-content: space-between;">
              <span>Battery:</span>
              <span style="color: white; font-weight: 500;">${emp.battery_level}%</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>Network:</span>
              <span style="color: white; font-weight: 500;">${emp.network_type.toUpperCase()}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>Speed:</span>
              <span style="color: white; font-weight: 500;">${emp.speed.toFixed(1)} km/h</span>
            </div>
            <div style="font-size: 9px; color: var(--text-muted); margin-top: 4px; text-align: right;">
              Last Ping: ${new Date(emp.last_seen).toLocaleTimeString()}
            </div>
          </div>
        </div>
      `;

      if (markersRef.current[emp.id]) {
        // Update marker
        markersRef.current[emp.id].setLatLng(coords);
        markersRef.current[emp.id].setIcon(createPulsingIcon(color));
        markersRef.current[emp.id].setPopupContent(popupHtml);
      } else {
        // Create marker
        const marker = L.marker(coords, {
          icon: createPulsingIcon(color)
        }).addTo(map);

        marker.bindPopup(popupHtml);
        markersRef.current[emp.id] = marker;
      }
    });

  }, [employees, locationHistory, selectedDept, selectedStatus, searchQuery]);

  // Center on focused employee
  useEffect(() => {
    if (!focusedEmployeeId || !mapInstance.current) return;
    
    const history = locationHistory[focusedEmployeeId] || [];
    if (history.length === 0) return;
    
    const lastPing = history[history.length - 1];
    mapInstance.current.setView([lastPing.latitude, lastPing.longitude], 15);
    
    // Open popup
    if (markersRef.current[focusedEmployeeId]) {
      markersRef.current[focusedEmployeeId].openPopup();
    }
  }, [focusedEmployeeId, locationHistory]);

  const handleSaveGeofence = () => {
    if (!newFenceName) return;
    if (!newFenceCenter) return;

    addGeofence({
      name: newFenceName,
      center: newFenceCenter,
      radius: parseInt(newFenceRadius),
      assigned_groups: [selectedDept === 'All' ? 'Sales' : selectedDept]
    });

    // Reset draw state
    setIsDrawingFence(false);
    setNewFenceName('');
    setNewFenceRadius(300);
    setNewFenceCenter(null);
  };

  return (
    <div className="split-view" style={{ gridTemplateColumns: '1fr 300px', height: 'calc(100vh - 48px)' }}>
      {/* Map Side */}
      <div style={{ position: 'relative', height: '100%' }}>
        <div ref={mapRef} className="map-wrap" />

        {/* Floating Geo-fence creator dialog */}
        {isDrawingFence && (
          <div className="map-control-overlay" style={{ top: '20px', left: '60px', zIndex: 1000, width: '260px' }}>
            <h4 style={{ fontSize: '13px', color: 'var(--accent-teal)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Shield size={14} /> Create Geo-fence Zone
            </h4>
            
            <div className="form-group" style={{ marginBottom: '8px' }}>
              <label>Zone Name</label>
              <input 
                type="text" 
                className="form-control" 
                style={{ padding: '6px 8px', fontSize: '12px' }} 
                placeholder="e.g. Okhla HQ"
                value={newFenceName}
                onChange={e => setNewFenceName(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label>Radius ({newFenceRadius}m)</label>
              <input 
                type="range" 
                min="50" 
                max="1000" 
                step="50"
                value={newFenceRadius}
                onChange={e => setNewFenceRadius(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              {newFenceCenter ? (
                <span style={{ color: 'var(--accent-cyan)' }}>Center: {newFenceCenter[0].toFixed(4)}, {newFenceCenter[1].toFixed(4)}</span>
              ) : (
                <span style={{ color: 'var(--accent-red)' }}>* Click on map to set center</span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                className="btn btn-secondary" 
                style={{ flex: 1, padding: '4px 8px', fontSize: '11px' }}
                onClick={() => { setIsDrawingFence(false); setNewFenceCenter(null); }}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                style={{ flex: 1, padding: '4px 8px', fontSize: '11px' }}
                disabled={!newFenceCenter || !newFenceName}
                onClick={handleSaveGeofence}
              >
                Save Zone
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Map Control Sidebar */}
      <div style={{ backgroundColor: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        
        {/* Header and Search */}
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '15px', color: 'var(--text-primary)', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={16} color="var(--accent-cyan)" /> Live Tracking
          </h3>

          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              className="form-control" 
              style={{ width: '100%', paddingLeft: '32px', fontSize: '12px' }} 
              placeholder="Search staff name or ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '12px' }} />
          </div>
        </div>

        {/* Filters */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>
            <Filter size={11} /> Filters
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Department</label>
              <select 
                className="form-control" 
                style={{ width: '100%', padding: '6px 8px', fontSize: '12px', background: 'var(--bg-primary)' }}
                value={selectedDept}
                onChange={e => setSelectedDept(e.target.value)}
              >
                <option value="All">All Departments</option>
                <option value="Sales">Sales</option>
                <option value="Engineering">Engineering</option>
                <option value="Delivery">Delivery</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Telemetry Status</label>
              <select 
                className="form-control" 
                style={{ width: '100%', padding: '6px 8px', fontSize: '12px', background: 'var(--bg-primary)' }}
                value={selectedStatus}
                onChange={e => setSelectedStatus(e.target.value)}
              >
                <option value="All">All States</option>
                <option value="Online">Online / Moving</option>
                <option value="Offline">Offline (&gt;30 min)</option>
                <option value="Leave">On Leave</option>
              </select>
            </div>
          </div>
        </div>

        {/* List of active staff */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', paddingLeft: '8px', paddingBottom: '6px', textAlign: 'left', fontWeight: 600, textTransform: 'uppercase' }}>
            Devices ({employees.length})
          </div>

          {employees
            .filter(emp => {
              const matchesDept = selectedDept === 'All' || emp.department === selectedDept;
              const matchesSearch = emp.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || emp.employee_id.toLowerCase().includes(searchQuery.toLowerCase());
              return matchesDept && matchesSearch;
            })
            .map(emp => {
              const lastSeen = new Date(emp.last_seen);
              const now = new Date();
              const isOnline = (now - lastSeen) < 30 * 60 * 1000 && emp.status === 'active';
              
              let statusLabel = 'Offline';
              let classVal = 'status-offline';
              if (emp.status === 'on_leave') {
                statusLabel = 'Leave';
                classVal = 'status-leave';
              } else if (emp.status === 'suspended') {
                statusLabel = 'Suspended';
                classVal = 'status-offline';
              } else if (isOnline) {
                statusLabel = emp.speed > 0.5 ? 'Moving' : 'Idle';
                classVal = emp.speed > 0.5 ? 'status-online' : 'status-idle';
              }

              return (
                <div 
                  key={emp.id}
                  onClick={() => emp.status !== 'suspended' && setFocusedEmployeeId(emp.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px',
                    borderRadius: '6px',
                    cursor: emp.status === 'suspended' ? 'not-allowed' : 'pointer',
                    backgroundColor: focusedEmployeeId === emp.id ? 'rgba(0, 240, 255, 0.05)' : 'transparent',
                    border: '1px solid',
                    borderColor: focusedEmployeeId === emp.id ? 'var(--border-color-glow)' : 'transparent',
                    marginBottom: '4px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <div style={{ position: 'relative' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px' }}>
                        {emp.full_name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <span className="status-dot" style={{ 
                        position: 'absolute', 
                        bottom: 0, 
                        right: 0, 
                        width: '8px', 
                        height: '8px', 
                        backgroundColor: getStatusColor(emp), 
                        borderRadius: '50%', 
                        border: '1px solid var(--bg-secondary)' 
                      }} />
                    </div>
                    <div style={{ textAlign: 'left', minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: 'white', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {emp.full_name}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                        {emp.employee_id} • {emp.department}
                      </div>
                    </div>
                  </div>

                  <span className={`status-pill ${classVal}`} style={{ padding: '2px 6px', fontSize: '9px' }}>
                    {statusLabel}
                  </span>
                </div>
              );
            })}
        </div>

        {/* Footer: Draw Geo-fence button */}
        <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
          {!isDrawingFence ? (
            <button 
              className="btn btn-primary" 
              style={{ width: '100%', fontSize: '12px' }}
              onClick={() => { setIsDrawingFence(true); setNewFenceCenter(null); }}
            >
              <Shield size={14} /> Draw Geo-fence Zone
            </button>
          ) : (
            <div style={{ fontSize: '11px', color: 'var(--accent-teal)' }}>
              * Click on the map to set the geo-fence boundary center.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
