import React, { useState, useRef, useEffect } from 'react';
import { Crop, X, RotateCcw, Zap } from 'lucide-react';

export function CropModal({ file, onApplyCrop, onCancel }) {
  const [imgUrl, setImgUrl] = useState('');
  const [imgDims, setImgDims] = useState({ width: 1, height: 1 });
  const [aspect, setAspect] = useState('free'); // 'free', '1:1', '4:3', '16:9', '9:16'
  
  // Crop rect percentage coordinates [0..100]
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 100, height: 100 });
  const containerRef = useRef(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImgUrl(url);

    const img = new Image();
    img.onload = () => {
      setImgDims({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const applyAspect = (ratioType) => {
    setAspect(ratioType);
    if (ratioType === 'free') {
      setCrop({ x: 0, y: 0, width: 100, height: 100 });
      return;
    }

    let r = 1;
    if (ratioType === '1:1') r = 1;
    if (ratioType === '16:9') r = 16 / 9;
    if (ratioType === '4:3') r = 4 / 3;
    if (ratioType === '9:16') r = 9 / 16;

    const imgAspect = imgDims.width / imgDims.height;

    let wPct = 90;
    let hPct = 90;

    if (imgAspect > r) {
      hPct = 90;
      wPct = (hPct / imgAspect) * r;
    } else {
      wPct = 90;
      hPct = (wPct * imgAspect) / r;
    }

    const xPct = (100 - wPct) / 2;
    const yPct = (100 - hPct) / 2;

    setCrop({ x: Math.max(0, xPct), y: Math.max(0, yPct), width: Math.min(100, wPct), height: Math.min(100, hPct) });
  };

  const handleCropDone = () => {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const realX = (crop.x / 100) * img.naturalWidth;
      const realY = (crop.y / 100) * img.naturalHeight;
      const realW = (crop.width / 100) * img.naturalWidth;
      const realH = (crop.height / 100) * img.naturalHeight;

      canvas.width = Math.max(1, Math.round(realW));
      canvas.height = Math.max(1, Math.round(realH));

      const ctx = canvas.getContext('2d');
      ctx.drawImage(
        img,
        realX, realY, realW, realH,
        0, 0, canvas.width, canvas.height
      );

      canvas.toBlob((blob) => {
        const croppedFile = new File([blob], `cropped_${file.name}`, { type: file.type || 'image/jpeg' });
        onApplyCrop(croppedFile);
      }, file.type || 'image/jpeg', 0.95);
    };
    img.src = imgUrl;
  };

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-content glass-panel" style={{ maxWidth: '780px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Crop size={22} color="var(--primary)" />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Crop Image Before Compressing</h3>
          </div>
          <button className="btn-icon" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>

        {/* Aspect Ratio Toolbar */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Aspect Ratio:</span>
          {['free', '1:1', '4:3', '16:9', '9:16'].map((r) => (
            <button
              key={r}
              className={`pill-btn ${aspect === r ? 'active' : ''}`}
              onClick={() => applyAspect(r)}
            >
              {r.toUpperCase()}
            </button>
          ))}
          <button className="pill-btn" onClick={() => setCrop({ x: 0, y: 0, width: 100, height: 100 })} style={{ marginLeft: 'auto' }}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>

        {/* Interactive Image Container */}
        <div
          ref={containerRef}
          style={{
            position: 'relative',
            width: '100%',
            height: '380px',
            background: '#0f172a',
            borderRadius: '12px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none'
          }}
        >
          <img
            src={imgUrl}
            alt="To crop"
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />

          {/* Darkened Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              clipPath: `polygon(
                0% 0%, 0% 100%, 
                ${crop.x}% 100%, ${crop.x}% ${crop.y}%, 
                ${crop.x + crop.width}% ${crop.y}%, ${crop.x + crop.width}% ${crop.y + crop.height}%, 
                ${crop.x}% ${crop.y + crop.height}%, ${crop.x}% 100%, 
                100% 100%, 100% 0%
              )`
            }}
          />

          {/* Crop Rectangle Box */}
          <div
            style={{
              position: 'absolute',
              left: `${crop.x}%`,
              top: `${crop.y}%`,
              width: `${crop.width}%`,
              height: `${crop.height}%`,
              border: '2px dashed #ffffff',
              boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.4)',
              cursor: 'move',
              boxSizing: 'border-box'
            }}
          >
            {/* Grid Lines */}
            <div style={{ position: 'absolute', inset: 0, border: '1px solid rgba(255,255,255,0.3)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', left: '33.33%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.3)' }} />
            <div style={{ position: 'absolute', left: '66.66%', top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.3)' }} />
            <div style={{ position: 'absolute', top: '33.33%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.3)' }} />
            <div style={{ position: 'absolute', top: '66.66%', left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.3)' }} />
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
          <button className="btn-secondary" onClick={() => onApplyCrop(file)}>
            Skip Crop & Compress Directly
          </button>

          <button className="btn-primary" onClick={handleCropDone}>
            <Zap size={18} /> Apply Crop & Compress (&lt;40KB)
          </button>
        </div>
      </div>
    </div>
  );
}
