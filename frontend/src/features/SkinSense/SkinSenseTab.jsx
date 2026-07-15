import { useState } from 'react';
import { ScanFace, Loader2, AlertTriangle } from 'lucide-react';
import ImageUploader from '../../components/ImageUploader';
import { processSkinSense } from '../../services/api';
import SpeakButton from '../../components/SpeakButton';
import Card3D from '../../components/Card3D';

export default function SkinSenseTab({ isOffline, isDemo, accessibilityMode, sessionId }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleProcess = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const data = await processSkinSense(file, isOffline, isDemo, sessionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze skin image.');
    } finally {
      setLoading(false);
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
      const data = await processSkinSense(fileObj, isOffline, true, sessionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to load and process sample.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityBadge = (severity) => {
    const s = severity.toLowerCase();
    const isVisual = accessibilityMode === 'visual';
    const visualClass = isVisual ? ' badge-visual-alert' : '';
    const criticalClass = isVisual && (s === 'severe' || s === 'moderate') ? ' badge-visual-alert-critical' : '';

    if (s === 'severe') return <span className={`badge badge-high${visualClass}${criticalClass}`}>{severity}</span>;
    if (s === 'moderate') return <span className={`badge badge-medium${visualClass}${criticalClass}`}>{severity}</span>;
    return <span className={`badge badge-low${visualClass}`}>{severity}</span>;
  }

  return (
    <div>
      <h2 className="glow-text" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <ScanFace color="var(--primary-color)" /> SkinSense
      </h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Upload a photo of a skin condition. Gemma 4 Vision identifies it with a severity assessment.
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
          onClick={() => handleTrySample('/samples/skin_sample1.jpg')}
          disabled={loading}
        >
          Condition 1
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
          onClick={() => handleTrySample('/samples/skin_sample2.jpg')}
          disabled={loading}
        >
          Condition 2
        </button>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <ImageUploader onImageSelected={setFile} selectedFile={file} />
      </div>

      <button className="btn" onClick={handleProcess} disabled={loading || !file} style={{ marginBottom: '2rem' }}>
        {loading ? <span className="loading"><Loader2 className="spinner" size={20} /> Analyzing Image...</span> : 'Analyze Condition'}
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
        const speechTextEn = `Condition: ${result.condition_identified || 'Unknown'}. Severity: ${result.severity || 'Unknown'}. ${result.description || ''}. Action: ${result.recommended_action || ''}. ${result.disclaimer || ''}`;
        const speechTextUr = `${result.condition_identified_urdu || result.condition_identified_roman_urdu || ''}. ${result.description_urdu || result.description_roman_urdu || ''}. ${result.recommended_action_urdu || result.recommended_action_roman_urdu || ''}. ${result.disclaimer_urdu || result.disclaimer_roman_urdu || ''}`;

        return (
          <Card3D>
            <div className="result-card" style={{ borderLeftColor: 'var(--danger-color) !important' }}>
              
              {/* Cockpit Disclaimer Panel */}
              <div 
                style={{ 
                  background: 'rgba(225, 29, 72, 0.05)', 
                  border: '1px solid rgba(225, 29, 72, 0.25)', 
                  borderLeft: '5px solid var(--danger-color)',
                  color: '#991b1b', 
                  padding: '1.25rem', 
                  borderRadius: 'var(--radius-md)', 
                  marginBottom: '1.75rem', 
                  display: 'flex', 
                  gap: '0.85rem', 
                  alignItems: 'flex-start',
                  boxShadow: 'var(--shadow-3d-sm)'
                }}
              >
                <AlertTriangle size={24} style={{ flexShrink: 0, marginTop: '0.1rem', color: 'var(--danger-color)', filter: 'drop-shadow(0 0 3px rgba(225, 29, 72, 0.2))' }} />
                <div>
                  <p style={{ fontWeight: '800', fontSize: '0.95rem', marginBottom: '0.35rem', color: 'var(--danger-color)', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'Outfit, sans-serif' }}>
                    Important Medical Disclaimer
                  </p>
                  <p style={{ fontSize: '0.9rem', lineHeight: '1.5', color: '#991b1b' }}>{result.disclaimer}</p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 className="glow-text" style={{ marginBottom: '0.35rem', fontSize: '1.35rem', fontFamily: 'Outfit, sans-serif' }}>
                    {result?.condition_identified || 'Unknown Condition'}
                  </h3>
                  {result?.requires_doctor_consult && (
                    <p style={{ color: 'var(--danger-color)', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      ⚠️ Medical Consultation Recommended
                    </p>
                  )}
                </div>
                {getSeverityBadge(result?.severity || 'Unknown')}
              </div>
              
              <p style={{ marginBottom: '1.25rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{result?.description}</p>

              <div className="neon-divider" />
              <div style={{ marginTop: '1.25rem' }}>
                <h4 style={{ marginBottom: '0.45rem', color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>Recommended Action</h4>
                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{result?.recommended_action || 'No action provided.'}</p>
              </div>

              {accessibilityMode === 'visual' ? (
                <div className="captions-summary">
                  <p style={{ marginBottom: '0.75rem', color: 'var(--text-primary)' }}><strong style={{ color: 'var(--primary-color)' }}>English:</strong> {speechTextEn}</p>
                  <p style={{ color: 'var(--text-primary)' }}><strong style={{ color: 'var(--primary-color)' }}>Urdu:</strong> {speechTextUr}</p>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
                  <SpeakButton text={speechTextEn} lang="en-US" autoPlay={accessibilityMode === 'voice'} label="Speak (English)" />
                  <SpeakButton text={speechTextUr} lang="ur-PK" autoPlay={false} label="Speak (Urdu)" />
                </div>
              )}
            </div>
          </Card3D>
        );
      })()}
    </div>
  );
}
