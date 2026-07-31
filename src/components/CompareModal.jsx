import React from 'react';
import { X, Download, ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import { formatBytes } from '../utils/imageCompressor';

export function CompareModal({ item, onClose }) {
  if (!item) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = item.compressedUrl;
    a.download = item.newName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content glass-panel glow-effect" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ArrowLeftRight size={22} color="var(--primary)" />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>
              Visual Quality Comparison - {item.originalName}
            </h3>
          </div>

          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="compare-grid">
          <div className="compare-pane">
            <div className="pane-label">
              <span>Original Image</span>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {formatBytes(item.originalSize)} ({item.originalWidth}×{item.originalHeight})
              </span>
            </div>
            <div className="pane-image-container">
              <img src={item.originalUrl} alt="Original" className="pane-image" />
            </div>
          </div>

          <div className="compare-pane">
            <div className="pane-label">
              <span style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={18} /> Compressed (&lt; 40KB)
              </span>
              <span style={{ fontSize: '0.88rem', color: 'var(--accent-green)', fontWeight: 700 }}>
                {formatBytes(item.compressedSize)} ({item.compressedWidth}×{item.compressedHeight})
              </span>
            </div>
            <div className="pane-image-container">
              <img src={item.compressedUrl} alt="Compressed" className="pane-image" />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Reduced by <b style={{ color: 'var(--accent-green)' }}>{item.savingsPercent}%</b> using <b>{item.format}</b> format (Quality {item.qualityUsed}%).
          </div>
          <button className="btn-primary" onClick={handleDownload}>
            <Download size={18} /> Download Compressed File
          </button>
        </div>
      </div>
    </div>
  );
}
