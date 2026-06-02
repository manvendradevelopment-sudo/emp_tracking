import React, { useState } from 'react';
import { TrackingProvider, useTracking } from './context/TrackingContext';
import Dashboard from './components/Dashboard';
import LiveMap from './components/LiveMap';
import EmployeeDirectory from './components/EmployeeDirectory';
import UninstallRequests from './components/UninstallRequests';
import AlertsHub from './components/AlertsHub';
import Settings from './components/Settings';
import PhoneSimulator from './components/PhoneSimulator';
import { 
  Activity, 
  Map, 
  Users, 
  Trash2, 
  Bell, 
  Settings as SettingsIcon, 
  Smartphone, 
  Terminal, 
  ShieldAlert 
} from 'lucide-react';

function AppContent() {
  const [view, setView] = useState('dashboard');
  const [showSimulator, setShowSimulator] = useState(true);
  const { alerts } = useTracking();

  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  return (
    <div className="app-container">
      
      {/* Sidebar navigation */}
      <nav className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Terminal size={22} /> ANTIGRAVITY
          </div>
        </div>

        <ul className="sidebar-menu">
          <li 
            className={`sidebar-item ${view === 'dashboard' ? 'active' : ''}`}
            onClick={() => setView('dashboard')}
          >
            <Activity size={18} /> Dashboard
          </li>
          <li 
            className={`sidebar-item ${view === 'map' ? 'active' : ''}`}
            onClick={() => setView('map')}
          >
            <Map size={18} /> Live Tracking Map
          </li>
          <li 
            className={`sidebar-item ${view === 'directory' ? 'active' : ''}`}
            onClick={() => setView('directory')}
          >
            <Users size={18} /> Employee Profiles
          </li>
          <li 
            className={`sidebar-item ${view === 'requests' ? 'active' : ''}`}
            onClick={() => setView('requests')}
          >
            <Trash2 size={18} /> Uninstall Requests
          </li>
          <li 
            className={`sidebar-item ${view === 'alerts' ? 'active' : ''}`}
            onClick={() => setView('alerts')}
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%', gap: '12px' }}>
              <Bell size={18} /> 
              <span>Alerts Hub</span>
              {unreadAlertsCount > 0 && (
                <span style={{ 
                  marginLeft: 'auto', 
                  backgroundColor: 'var(--accent-red)', 
                  color: 'white', 
                  fontSize: '10px', 
                  fontWeight: 'bold', 
                  padding: '2px 6px', 
                  borderRadius: '10px',
                  boxShadow: '0 0 8px rgba(239, 68, 68, 0.4)' 
                }}>
                  {unreadAlertsCount}
                </span>
              )}
            </div>
          </li>
          <li 
            className={`sidebar-item ${view === 'settings' ? 'active' : ''}`}
            onClick={() => setView('settings')}
          >
            <SettingsIcon size={18} /> Settings
          </li>
        </ul>

        <div className="sidebar-footer">
          <div className="user-profile-summary">
            <div className="user-avatar">AD</div>
            <div className="user-details" style={{ textAlign: 'left' }}>
              <span className="user-name">Manager Account</span>
              <span className="user-role">Operations Desk</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main panel layout */}
      <div className="main-layout">
        <div className="admin-panel">
          
          {/* Header Bar */}
          <header style={{
            height: '48px',
            backgroundColor: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            zIndex: 10
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', border: '1px solid var(--border-color)', padding: '2px 8px', borderRadius: '4px' }}>
                AUDIT ENGINE: ACTIVE
              </span>
            </div>

            <button 
              className={`btn ${showSimulator ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 12px', fontSize: '12px', height: '32px' }}
              onClick={() => setShowSimulator(!showSimulator)}
            >
              <Smartphone size={13} /> {showSimulator ? 'Hide Phone Sim' : 'Show Phone Sim'}
            </button>
          </header>

          {/* Sub-views routing */}
          <div className="content-container">
            {view === 'dashboard' && <Dashboard setView={setView} />}
            {view === 'map' && <LiveMap />}
            {view === 'directory' && <EmployeeDirectory />}
            {view === 'requests' && <UninstallRequests />}
            {view === 'alerts' && <AlertsHub />}
            {view === 'settings' && <Settings />}
          </div>
        </div>

        {/* Right side: Phone Simulator */}
        {showSimulator && <PhoneSimulator />}
      </div>

    </div>
  );
}

export default function App() {
  return (
    <TrackingProvider>
      <AppContent />
    </TrackingProvider>
  );
}
