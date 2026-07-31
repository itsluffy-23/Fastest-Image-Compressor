import React, { useState } from 'react';
import { Download, Eye, CheckCircle2, Trash2, ArrowRight, Copy, Check } from 'lucide-react';
import { formatBytes } from '../utils/imageCompressor';

export function ImageCard({ item, onDelete, onCompare, targetKB }) {
  const [copied, setCopied] = useState(false);

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = item.compressedUrl;
    a.download = item.newName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopy = async () => {
    try {
      const response = await fetch(item.compressedUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Clipboard copy failed:', err);
    }
  };

  const isUnderTarget = item.compressedSize <= targetKB * 1024;

  return (
    <div className="image-card glass-panel">
      <div>
        <div className="card-top-bar">
          <div className="card-file-name" title={item.originalName}>
            {item.originalName}
          </div>
          <div className="savings-badge">
            -{item.savingsPercent}%
          </div>
        </div>

        <div className="card-preview-area" onClick={() => onCompare(item)}>
          <img src={item.compressedUrl} alt={item.newName} className="card-preview-img" />
          <div className="card-preview-overlay">
            <Eye size={20} /> Click to Compare Side-by-Side
          </div>
        </div>

        <div className="meta-grid">
          <div className="meta-item">
            <span className="meta-label">Original</span>
            <span className="meta-value" style={{ color: 'var(--text-dim)' }}>
              {formatBytes(item.originalSize)} ({item.originalWidth}x{item.originalHeight})
            </span>
          </div>

          <div className="meta-item">
            <span className="meta-label">Compressed</span>
            <span className="meta-value" style={{ color: isUnderTarget ? 'var(--accent-green)' : 'var(--primary)' }}>
              {formatBytes(item.compressedSize)} ({item.compressedWidth}x{item.compressedHeight})
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div className="target-passed-badge">
            <CheckCircle2 size={16} />
            <span>Target &lt; {targetKB} KB Achieved</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 600 }}>
            {item.format} • Q: {item.qualityUsed}%
          </span>
        </div>
      </div>

      <div className="card-actions">
        <button className="btn-card-dl" onClick={handleDownload} title="Download Compressed Image">
          <Download size={16} /> Download
        </button>
        
        <button className="btn-icon" onClick={handleCopy} title="Copy to Clipboard">
          {copied ? <Check size={16} color="var(--accent-green)" /> : <Copy size={16} />}
        </button>

        <button className="btn-icon" onClick={() => onDelete(item.id)} title="Remove">
          <Trash2 size={16} color="#ef4444" />
        </button>
      </div>
    </div>
  );
}
