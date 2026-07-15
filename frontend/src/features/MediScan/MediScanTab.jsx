import { useState } from 'react';
import { FileText, Loader2, AlertTriangle } from 'lucide-react';
import ImageUploader from '../../components/ImageUploader';
import { processMediScan } from '../../services/api';
import SpeakButton from '../../components/SpeakButton';
import Card3D from '../../components/Card3D';

export default function MediScanTab({ isOffline, isDemo, accessibilityMode, sessionId }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleProcess = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const data = await processMediScan(file, isOffline, isDemo, sessionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to process prescription.');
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
      const data = await processMediScan(fileObj, isOffline, true, sessionId);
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
        <FileText color="var(--primary-color)" /> MediScan
      </h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Upload a handwritten prescription. Gemma 4 Vision translates it into a clear, structured dosage card.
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
          onClick={() => handleTrySample('/samples/presc_sample1.jpg')}
          disabled={loading}
        >
          Prescription 1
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
          onClick={() => handleTrySample('/samples/presc_sample2.jpg')}
          disabled={loading}
        >
          Prescription 2
        </button>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <ImageUploader onImageSelected={setFile} selectedFile={file} />
      </div>

      <button className="btn" onClick={handleProcess} disabled={loading || !file} style={{ marginBottom: '2rem' }}>
        {loading ? <span className="loading"><Loader2 className="spinner" size={20} /> Processing...</span> : 'Translate Prescription'}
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

      {result && result?.medicines && result.medicines.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '1.5rem' }}>
          <h3 className="glow-text" style={{ marginBottom: '-0.5rem', fontSize: '1.2rem', fontFamily: 'Outfit, sans-serif' }}>
            Extracted Prescription ({(result?.medicines || []).length} Medicines)
          </h3>
          {(result?.medicines || []).map((med, index) => {
            const speechTextEn = `${med?.medicine_name || 'Unknown'}, dosage: ${med?.dosage || ''}, timing: ${med?.timing || ''}. Instructions: ${med?.instructions || ''}`;
            
            return (
              <Card3D key={index}>
                <div className="result-card">
                  <h4 style={{ color: 'var(--primary-color)', fontSize: '1.35rem', marginBottom: '1.25rem', fontFamily: 'Outfit, sans-serif' }}>
                    {med?.medicine_name || 'Unknown'}
                  </h4>
                  <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
                    <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid #cbd5e1' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem', fontWeight: '600' }}>Dosage</p>
                      <p style={{ fontWeight: '700', fontSize: '1.15rem', color: 'var(--text-primary)' }}>{med?.dosage || '-'}</p>
                    </div>
                    <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid #cbd5e1' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem', fontWeight: '600' }}>Timing</p>
                      <p style={{ fontWeight: '700', fontSize: '1.15rem', color: 'var(--text-primary)' }}>{med?.timing || '-'}</p>
                    </div>
                  </div>
                  <div className="neon-divider" />
                  <div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem', fontWeight: '600' }}>Instructions</p>
                    <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{med?.instructions || '-'}</p>
                  </div>
                  {accessibilityMode === 'visual' ? (
                    <div className="captions-summary">
                      <p style={{ color: 'var(--text-primary)' }}>{speechTextEn}</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
                      <SpeakButton text={speechTextEn} lang="en-US" autoPlay={accessibilityMode === 'voice' && index === 0} label="Speak Prescription" />
                    </div>
                  )}
                </div>
              </Card3D>
            );
          })}
        </div>
      )}
    </div>
  );
}
