import { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { triageSymptoms } from '../../services/api';
import SpeakButton from '../../components/SpeakButton';
import Card3D from '../../components/Card3D';

export default function TriageTab({ isOffline, isDemo, accessibilityMode, sessionId }) {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!symptoms) return;
    setLoading(true);
    setError('');
    try {
      const data = await triageSymptoms(symptoms, isOffline, isDemo, sessionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze symptoms.');
    } finally {
      setLoading(false);
    }
  };

  const handleTrySample = async (sampleText) => {
    setSymptoms(sampleText);
    setLoading(true);
    setError('');
    try {
      // Force mock=true for samples
      const data = await triageSymptoms(sampleText, isOffline, true, sessionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze symptoms.');
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyBadge = (urgency) => {
    const isVisual = accessibilityMode === 'visual';
    const visualClass = isVisual ? ' badge-visual-alert' : '';
    const criticalClass = isVisual && urgency.toLowerCase() === 'high' ? ' badge-visual-alert-critical' : '';

    switch(urgency.toLowerCase()) {
      case 'high': 
        return (
          <span className={`badge badge-high${visualClass}${criticalClass}`}>
            <AlertTriangle size={14} style={{ marginRight: '4px' }} /> High Urgency
          </span>
        );
      case 'medium': 
        return (
          <span className={`badge badge-medium${visualClass}`}>
            <Activity size={14} style={{ marginRight: '4px' }} /> Medium Urgency
          </span>
        );
      default: 
        return (
          <span className={`badge badge-low${visualClass}`}>
            <CheckCircle2 size={14} style={{ marginRight: '4px' }} /> Routine
          </span>
        );
    }
  };

  const speechTextEn = result ? `Urgency level is ${result.urgency || 'Low'}. Action steps: ${(result.action_steps || []).join('. ')}` : '';

  return (
    <div>
      <h2 className="glow-text" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <Activity color="var(--primary-color)" /> SehatTriage
      </h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Enter patient symptoms for offline, instant AI triage and action steps.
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
          onClick={() => handleTrySample("Severe crushing chest pain radiating to left arm and neck, shortness of breath, and sweating for the past 30 minutes.")}
        >
          High Urgency (Chest Pain)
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
          onClick={() => handleTrySample("Slight sore throat and mild runny nose for 2 days, no fever, no difficulty breathing.")}
        >
          Routine (Mild Sore Throat)
        </button>
      </div>
      
      <div className="input-group">
        <label>Patient Symptoms</label>
        <textarea 
          rows="4" 
          placeholder="e.g., high fever, joint pain, rash for 3 days"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
        />
        {symptoms.length > 0 && symptoms.trim().length < 3 && (
          <p style={{ color: 'var(--danger-color)', fontSize: '0.85rem', marginTop: '0.4rem', fontWeight: '600' }}>Symptoms text is too short.</p>
        )}
      </div>

      <button className="btn" onClick={handleAnalyze} disabled={loading || symptoms.trim().length < 3} style={{ marginBottom: '2rem' }}>
        {loading ? <span className="loading"><Activity className="spinner" size={20} /> Analyzing...</span> : 'Analyze Symptoms'}
      </button>

      {error && <p style={{ color: 'var(--danger-color)', marginTop: '1rem', fontWeight: '600' }}>{error}</p>}

      {result && (
        <Card3D>
          <div className="result-card">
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 className="glow-text" style={{ fontSize: '1.25rem', fontFamily: 'Outfit, sans-serif' }}>Triage Result</h3>
              {getUrgencyBadge(result?.urgency || 'Low')}
            </div>
            <div className="neon-divider" />
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.75rem', fontFamily: 'Outfit, sans-serif' }}>Immediate Action Steps:</h4>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {(result?.action_steps || []).map((step, idx) => (
                <li key={idx} style={{ lineHeight: '1.5' }}>
                  <span style={{ color: 'var(--primary-color)', fontWeight: '700', marginRight: '6px' }}>{idx + 1}.</span>
                  {step}
                </li>
              ))}
            </ul>
            
            {accessibilityMode === 'visual' ? (
              <div className="captions-summary">
                <p style={{ color: 'var(--text-primary)' }}>{speechTextEn}</p>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
                <SpeakButton text={speechTextEn} lang="en-US" autoPlay={accessibilityMode === 'voice'} label="Speak Instructions" />
              </div>
            )}
          </div>
        </Card3D>
      )}
    </div>
  );
}
