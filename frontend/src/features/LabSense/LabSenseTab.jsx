import { useState } from 'react';
import { Microscope, Loader2, AlertTriangle } from 'lucide-react';
import ImageUploader from '../../components/ImageUploader';
import { processLabSense } from '../../services/api';
import SpeakButton from '../../components/SpeakButton';
import Card3D from '../../components/Card3D';

export default function LabSenseTab({ isOffline, isDemo, accessibilityMode, sessionId }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleProcess = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const data = await processLabSense(file, isOffline, isDemo, sessionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to process lab report.');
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
      const data = await processLabSense(fileObj, isOffline, true, sessionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to load and process sample.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="glow-text" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <Microscope color="var(--primary-color)" /> LabSense
      </h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Upload a blood test report. Gemma 4 Vision identifies out-of-range markers and explains them simply.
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
          onClick={() => handleTrySample('/samples/lab_sample1.jpg')}
          disabled={loading}
        >
          Lab Report 1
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
          onClick={() => handleTrySample('/samples/lab_sample2.jpg')}
          disabled={loading}
        >
          Lab Report 2
        </button>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <ImageUploader onImageSelected={setFile} selectedFile={file} />
      </div>

      <button className="btn" onClick={handleProcess} disabled={loading || !file} style={{ marginBottom: '2rem' }}>
        {loading ? <span className="loading"><Loader2 className="spinner" size={20} /> Analyzing Report...</span> : 'Analyze Lab Report'}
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
        const biomarkerText = (result.biomarkers || []).map(b => `${b.name}: ${b.value}, ${b.status}`).join('. ');
        const todayMeal = result.diet_plan?.[0]?.meals_summary || '';
        const speechTextEn = `${result.summary_explanation || ''}. Biomarkers: ${biomarkerText}. Today's diet: ${todayMeal}`;
        const isVisual = accessibilityMode === 'visual';
        const visualClass = isVisual ? ' badge-visual-alert' : '';

        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginTop: '1.5rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              {isVisual ? (
                <div className="captions-summary">
                  <p style={{ color: 'var(--text-primary)' }}>{speechTextEn}</p>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <SpeakButton text={speechTextEn} lang="en-US" autoPlay={accessibilityMode === 'voice'} label="Speak Analysis" />
                </div>
              )}
            </div>
            
            {/* Left Column: Biomarkers */}
            <Card3D>
              <div className="result-card" style={{ height: '100%' }}>
                <h3 className="glow-text" style={{ fontSize: '1.25rem', fontFamily: 'Outfit, sans-serif' }}>Lab Analysis & Biomarkers</h3>
                <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>{result?.summary_explanation || 'No summary provided.'}</p>
              
                <div className="neon-divider" />
                <h4 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>Biomarker Details</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.75rem' }}>
                  {(result?.biomarkers || []).map((marker, idx) => {
                    const statusLower = (marker?.status || '').toLowerCase();
                    let badgeClass = '';
                    let extraStyle = { backgroundColor: '#f1f5f9', color: 'var(--text-secondary)', border: '1px solid #cbd5e1' };
                    let criticalClass = '';
                    if (statusLower === 'high') {
                      badgeClass = 'badge-high';
                      criticalClass = isVisual ? ' badge-visual-alert-critical' : '';
                      extraStyle = {};
                    } else if (statusLower === 'low') {
                      badgeClass = 'badge-medium';
                      extraStyle = {};
                    }
                    return (
                      <div 
                        key={idx} 
                        style={{ 
                          padding: '1rem 1.25rem', 
                          backgroundColor: '#f8fafc', 
                          borderRadius: 'var(--radius-md)', 
                          border: '1px solid #cbd5e1', 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.02)'
                        }}
                      >
                        <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{marker?.name || 'Unknown'}</span>
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                          <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>{marker?.value || '-'}</span>
                          <span className={`badge ${badgeClass}${visualClass}${criticalClass}`} style={extraStyle}>
                            {marker?.status || 'Unknown'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div 
                  style={{ 
                    padding: '1.25rem', 
                    background: 'linear-gradient(180deg, rgba(5,150,105,0.06), rgba(5,150,105,0.02))', 
                    borderRadius: 'var(--radius-md)', 
                    border: '1px solid #cbd5e1',
                    borderLeft: '5px solid var(--primary-color)'
                  }}
                >
                  <h4 style={{ color: 'var(--primary-color)', marginBottom: '0.35rem', fontFamily: 'Outfit, sans-serif' }}>Dietary Advice</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>{result?.dietary_advice || 'No dietary advice provided.'}</p>
                </div>
              </div>
            </Card3D>

            {/* Right Column: Diet Plan */}
            <Card3D>
              <div className="result-card" style={{ height: '100%' }}>
                <h3 className="glow-text" style={{ fontSize: '1.25rem', fontFamily: 'Outfit, sans-serif' }}>7-Day Diet Plan</h3>
                <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                  Tailored nutrition strategy designed using only verified local Pakistani foods:
                </p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                  {(result?.diet_plan || []).map((dayPlan, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        padding: '1.1rem', 
                        background: '#f8fafc', 
                        borderRadius: 'var(--radius-md)', 
                        border: '1px solid #cbd5e1', 
                        borderLeft: '4px solid var(--primary-color)',
                        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.02)'
                      }}
                    >
                      <h4 style={{ color: 'var(--primary-color)', marginBottom: '0.45rem', fontSize: '1.05rem', fontFamily: 'Outfit, sans-serif' }}>{dayPlan?.day || `Day ${idx + 1}`}</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>{dayPlan?.meals_summary || '-'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card3D>
          </div>
        );
      })()}
    </div>
  );
}
