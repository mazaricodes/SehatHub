import { useState, useRef, useEffect } from 'react';
import { UploadCloud } from 'lucide-react';

export default function ImageUploader({ onImageSelected, selectedFile }) {
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (selectedFile) {
      const url = URL.createObjectURL(selectedFile);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreview(null);
    }
  }, [selectedFile]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onImageSelected(file);
    }
  };

  return (
    <div
      className="upload-zone"
      onClick={() => fileInputRef.current.click()}
      style={{ cursor: 'pointer', position: 'relative' }}
    >
      <input
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      {!preview ? (
        <>
          <UploadCloud
            className="upload-icon"
            size={48}
          />
          <h4 style={{
            color: '#e2e8f0',
            margin: '0 0 0.5rem 0',
            fontSize: '1.05rem',
            fontWeight: '600',
            letterSpacing: '0.02em',
          }}>
            Click or Drag to Upload
          </h4>
          <p style={{
            color: '#64748b',
            marginTop: '0.5rem',
            fontSize: '0.875rem',
            letterSpacing: '0.02em',
          }}>
            Supports JPG, PNG, WEBP
          </p>
        </>
      ) : (
        <div>
          <p style={{
            fontWeight: '600',
            marginBottom: '1rem',
            color: '#00f5ff',
            fontSize: '0.95rem',
            textShadow: '0 0 10px rgba(0, 245, 255, 0.4)',
          }}>
            ✓ Image Selected (Click to change)
          </p>
          <img
            src={preview}
            alt="Preview"
            className="file-preview"
          />
        </div>
      )}
    </div>
  );
}
