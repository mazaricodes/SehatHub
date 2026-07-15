import { useState, useEffect } from 'react';
import { Utensils, Loader2, Trash2, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import ImageUploader from '../../components/ImageUploader';
import { processNutriScan, getSessionSummary, endSession } from '../../services/api';
import SpeakButton from '../../components/SpeakButton';
import Card3D from '../../components/Card3D';

export default function NutriScanTab({ isOffline, isDemo, accessibilityMode, sessionId }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalCalories, setTotalCalories] = useState(0);
  const [sessionEntries, setSessionEntries] = useState([]);
  const [showEntries, setShowEntries] = useState(false);

  const fetchSummary = async () => {
    if (!sessionId) return;
    try {
      const summary = await getSessionSummary(sessionId);
      setTotalCalories(summary.total_calories || 0);
      setSessionEntries(summary.entries.filter(e => e.tab === 'nutriscan').reverse());
    } catch (e) {
      console.error('Failed to fetch session summary', e);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, [sessionId]);

  const handleProcess = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const data = await processNutriScan(file, isOffline, isDemo, sessionId);
      setResult(data);
      if (!isDemo && !data.degraded) {
        await fetchSummary();
      }
    } catch (err) {
      setError(err.message || 'Failed to process food image.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetLog = async () => {
    if (!sessionId) return;
    try {
      await endSession(sessionId);
      setTotalCalories(0);
      setSessionEntries([]);
      const newSessionId = crypto.randomUUID();
      sessionStorage.setItem('sessionId', newSessionId);
      window.location.reload(); // Reload to apply new session ID globally easily
    } catch (err) {
      console.error('Reset failed', err);
    }
  };

  const handleTrySample = async (samplePath) => {
    try {
      setLoading(true);
      setError('');
      setResult(null);
      const response = await fetch(samplePath);
      const blob = await response.blob();
      const filename = samplePath.substring(samplePath.lastIndexOf('/') + 1);
      const fileObj = new File([blob], filename, { type: 'image/jpeg' });
      setFile(fileObj);
      
      // Force mock=true for samples
      const data = await processNutriScan(fileObj, isOffline, true, sessionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to load and process sample.');
    } finally {
      setLoading(false);
    }
  };

  const getSafetyBadge = (score) => {
    const s = score.toLowerCase();
    const isVisual = accessibilityMode === 'visual';
    const visualClass = isVisual ? ' badge-visual-alert' : '';
    const criticalClass = isVisual && s.includes('high') ? ' badge-visual-alert-critical' : '';

    if (s.includes('high')) return <span className={`badge badge-high${visualClass}${criticalClass}`}>{score}</span>;
    if (s.includes('medium')) return <span className={`badge badge-medium${visualClass}`}>{score}</span>;
    return <span className={`badge badge-low${visualClass}`}>{score}</span>;
  }

  return (
    <div>
      <h2 className="glow-text" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <Utensils color="var(--primary-color)" /> NutriScan (Cal AI)
      </h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Upload a photo of local food. Gemma 4 Vision estimates macros and provides a diabetic safety score.
      </p>

      {/* Tactile sample buttons */}
      <div style={{ display: 'flex', gap: '0.85rem', marginBottom: '1.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Try a sample:</span>
        <button 
          className="btn" 
          style={{ 
            padding: '0.45rem 0.9rem', 
            fontSize: '0.85rem', 
            background: 'rgba(5, 150, 105, 0.06)', 
            color: 'var(--primary-color)', 
            border: '1px solid rgba(5, 150, 105, 0.25)',
            borderBottom: '3px solid var(--button-3d-edge-primary)',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 2px 4px rgba(15,23,42,0.05)'
          }}
          onClick={() => handleTrySample('/samples/food_sample1.jpg')}
          disabled={loading}
        >
          Biryani
        </button>
        <button 
          className="btn" 
          style={{ 
            padding: '0.45rem 0.9rem', 
            fontSize: '0.85rem', 
            background: 'rgba(5, 150, 105, 0.06)', 
            color: 'var(--primary-color)', 
            border: '1px solid rgba(5, 150, 105, 0.25)',
            borderBottom: '3px solid var(--button-3d-edge-primary)',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 2px 4px rgba(15,23,42,0.05)'
          }}
          onClick={() => handleTrySample('/samples/food_sample2.jpg')}
          disabled={loading}
        >
          Daal Chawal
        </button>
      </div>

      {/* Sleek Glass Cabin Control Total Drawer */}
      <div style={{ 
        background: '#ffffff', 
        border: '1px solid #cbd5e1', 
        borderRadius: 'var(--radius-md)', 
        padding: '1.25rem 1.5rem', 
        marginBottom: '2rem', 
        boxShadow: 'var(--shadow-3d-sm)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <h3 style={{ margin: 0, color: 'var(--primary-color)', fontSize: '1.2rem', fontFamily: 'Outfit, sans-serif' }}>
            Today's Total: <span style={{ color: 'var(--text-primary)' }}>{totalCalories} kcal</span>
          </h3>
          <div style={{ display: 'flex', gap: '0.65rem' }}>
            <button 
              className="btn" 
              style={{ 
                padding: '0.45rem 0.95rem', 
                fontSize: '0.85rem', 
                background: 'rgba(15, 23, 42, 0.04)', 
                border: '1px solid #cbd5e1', 
                borderBottom: '3px solid #94a3b8',
                color: 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
              onClick={() => setShowEntries(!showEntries)}
            >
              {showEntries ? <ChevronUp size={15} /> : <ChevronDown size={15} />} 
              {showEntries ? 'Hide Log' : 'View Log'}
            </button>
            <button 
              className="btn" 
              style={{ 
                padding: '0.45rem 0.95rem', 
                fontSize: '0.85rem', 
                background: 'rgba(185, 28, 28, 0.1)', 
                color: '#b91c1c', 
                border: '1px solid #f87171',
                borderBottom: '3px solid var(--button-3d-edge-danger)',
                borderRadius: 'var(--radius-md)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
              onClick={handleResetLog}
              title="Reset today's log"
            >
              <Trash2 size={15} /> Reset
            </button>
          </div>
        </div>

        {showEntries && (
          <div style={{ marginTop: '1.25rem', borderTop: '1px solid #cbd5e1', paddingTop: '1.25rem' }}>
            {sessionEntries.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontStyle: 'italic' }}>No foods logged yet today. (Note: Demo/Mock analyses are not logged.)</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '180px', overflowY: 'auto', paddingRight: '4px' }}>
                {sessionEntries.map((entry, idx) => (
                  <div 
                    key={idx} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      padding: '0.75rem 1rem', 
                      background: '#f8fafc', 
                      borderRadius: 'var(--radius-md)', 
                      fontSize: '0.875rem', 
                      border: '1px solid #cbd5e1',
                      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)'
                    }}
                  >
                    <div>
                      <strong style={{ color: 'var(--text-primary)' }}>{entry.result.food_identified}</strong>
                      <span style={{ color: 'var(--text-secondary)', marginLeft: '0.75rem', fontSize: '0.75rem' }}>
                        {new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    <span style={{ fontWeight: '700', color: 'var(--primary-color)' }}>{entry.result.estimated_calories} kcal</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <ImageUploader onImageSelected={setFile} selectedFile={file} />
      </div>

      <button className="btn" onClick={handleProcess} disabled={loading || !file} style={{ marginBottom: '2rem' }}>
        {loading ? <span className="loading"><Loader2 className="spinner" size={20} /> Analyzing Food...</span> : 'Analyze Meal'}
      </button>

      {error && <p style={{ color: 'var(--danger-color)', marginTop: '1rem', fontWeight: '600' }}>{error}</p>}

      {result?.degraded && (
        <div style={{ 
          padding: '0.85rem', 
          background: 'rgba(217,119,6,0.1)', 
          color: 'var(--warning-color)', 
          borderRadius: 'var(--radius-md)', 
          marginBottom: '1.25rem', 
          border: '1px solid rgba(217,119,6,0.2)', 
          fontSize: '0.875rem', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem',
          fontWeight: '600'
        }}>
          <AlertTriangle size={16} /> Showing example data — live AI analysis is temporarily unavailable.
        </div>
      )}

      {result && (() => {
        const speechTextEn = `Food identified: ${result.food_identified || 'Unknown'}. Calories: ${result.estimated_calories || 0}. Advice: ${result.advice || ''}`;

        return (
          <Card3D>
            <div className="result-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 className="glow-text" style={{ fontSize: '1.35rem', marginBottom: '0.35rem', fontFamily: 'Outfit, sans-serif' }}>
                    {result?.food_identified || 'Unknown Food'}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    Estimated Energy: <strong style={{ color: 'var(--primary-color)', fontSize: '1.15rem' }}>{result?.estimated_calories || 0} kcal</strong>
                  </p>
                </div>
                {getSafetyBadge(result?.glycemic_safety_score || 'Unknown')}
              </div>
              
              <div className="neon-divider" />
              <div style={{ marginTop: '1.25rem' }}>
                <h4 style={{ marginBottom: '0.45rem', color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>Dietary Advice</h4>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{result?.advice || 'No advice provided.'}</p>
              </div>

              {accessibilityMode === 'visual' ? (
                <div className="captions-summary">
                  <p style={{ color: 'var(--text-primary)' }}>{speechTextEn}</p>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
                  <SpeakButton text={speechTextEn} lang="en-US" autoPlay={accessibilityMode === 'voice'} label="Speak Analysis" />
                </div>
              )}
            </div>
          </Card3D>
        );
      })()}
    </div>
  );
}
