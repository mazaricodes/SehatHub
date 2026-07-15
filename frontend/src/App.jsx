import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Stethoscope, Activity, FileText, Microscope, Utensils, Info } from 'lucide-react';
import Background3D from './components/Background3D';
import TriageTab from './features/Triage/TriageTab';
import MediScanTab from './features/MediScan/MediScanTab';
import LabSenseTab from './features/LabSense/LabSenseTab';
import NutriScanTab from './features/NutriScan/NutriScanTab';
import ChatbotWidget from './components/ChatbotWidget';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

const tabs = [
  { id: 'triage', label: 'SehatTriage', icon: Activity },
  { id: 'mediscan', label: 'MediScan', icon: FileText },
  { id: 'labsense', label: 'LabSense', icon: Microscope },
  { id: 'nutriscan', label: 'NutriScan', icon: Utensils },
];

function App() {
  const [activeTab, setActiveTab] = useState('triage');
  const [mode, setMode] = useState('offline'); // 'offline' | 'online'
  const [accessibilityMode, setAccessibilityMode] = useState('none'); // 'none' | 'voice' | 'visual'
  const [sessionId, setSessionId] = useState('');

  useEffect(() => {
    let currentSessionId = sessionStorage.getItem('sessionId');
    if (!currentSessionId) {
      currentSessionId = crypto.randomUUID();
      sessionStorage.setItem('sessionId', currentSessionId);
    }
    setSessionId(currentSessionId);

    const handleUnload = () => {
      const id = sessionStorage.getItem('sessionId');
      if (id) {
        navigator.sendBeacon('http://localhost:8000/api/session/end', JSON.stringify({ session_id: id }));
      }
    };

    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide', handleUnload);
    };
  }, []);

  const renderTabContent = () => {
    const isOffline = mode === 'offline';
    const isDemo = false;
    switch(activeTab) {
      case 'triage': return <TriageTab isOffline={isOffline} isDemo={isDemo} accessibilityMode={accessibilityMode} sessionId={sessionId} />;
      case 'mediscan': return <MediScanTab isOffline={isOffline} isDemo={isDemo} accessibilityMode={accessibilityMode} sessionId={sessionId} />;
      case 'labsense': return <LabSenseTab isOffline={isOffline} isDemo={isDemo} accessibilityMode={accessibilityMode} sessionId={sessionId} />;
      case 'nutriscan': return <NutriScanTab isOffline={isOffline} isDemo={isDemo} accessibilityMode={accessibilityMode} sessionId={sessionId} />;
      default: return <TriageTab isOffline={isOffline} isDemo={isDemo} accessibilityMode={accessibilityMode} sessionId={sessionId} />;
    }
  };

  return (
    <>
      <Background3D />
      <div className="app-container">
        <header className="header">
          <div className="logo">
            <motion.div
              className="logo-icon"
              animate={{ boxShadow: ['0 0 5px rgba(5, 150, 105, 0.2)', '0 0 15px rgba(5, 150, 105, 0.5)', '0 0 5px rgba(5, 150, 105, 0.2)'] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Stethoscope size={28} />
            </motion.div>
            <div>
              <span className="glow-text">SehatHub AI</span>
              <span className="header-tagline">Next-Gen AI Healthcare Platform</span>
            </div>
          </div>

          <div className="header-controls">
            <div className="mode-toggle-group">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingRight: '4px' }}>
                <button
                  type="button"
                  className={`mode-btn ${mode === 'offline' ? 'active-offline' : ''}`}
                  onClick={() => setMode('offline')}
                >
                  Offline
                </button>
                <span className="info-tooltip" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <Info size={14} color="var(--primary-color)" />
                </span>
              </div>
              <button
                type="button"
                className={`mode-btn ${mode === 'online' ? 'active-online' : ''}`}
                onClick={() => setMode('online')}
              >
                Online
              </button>
            </div>

            <div className="mode-toggle-group">
              <button
                type="button"
                className={`access-btn ${accessibilityMode === 'none' ? 'active-standard' : ''}`}
                onClick={() => setAccessibilityMode('none')}
              >
                Standard
              </button>
              <button
                type="button"
                className={`access-btn ${accessibilityMode === 'voice' ? 'active-voice' : ''}`}
                onClick={() => setAccessibilityMode('voice')}
                title="Voice Assist Mode"
              >
                🔊 Voice
              </button>
              <button
                type="button"
                className={`access-btn ${accessibilityMode === 'visual' ? 'active-visual' : ''}`}
                onClick={() => setAccessibilityMode('visual')}
                title="Visual Alert Mode"
              >
                👁️ Visual
              </button>
            </div>
          </div>
        </header>

        <nav className="tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    className="tab-indicator"
                    layoutId="tab-indicator"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <main className="tab-content">
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderTabContent()}
              </motion.div>
            </AnimatePresence>
          </ErrorBoundary>
        </main>

        <ChatbotWidget
          sessionId={sessionId}
          isOffline={mode === 'offline'}
          isDemo={false}
          accessibilityMode={accessibilityMode}
        />
      </div>
    </>
  );
}

export default App;
