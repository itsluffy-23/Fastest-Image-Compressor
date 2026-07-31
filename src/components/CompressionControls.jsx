import React from 'react';
import { Sliders, Target, FileType } from 'lucide-react';

export function CompressionControls({ targetKB, setTargetKB, format, setFormat, onRecompressAll, hasImages }) {
  const presets = [20, 40, 50, 100];

  return (
    <div className="settings-bar glass-panel">
      <div className="settings-group">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Target size={18} color="var(--primary)" />
          <span className="settings-label">Target Size Limit:</span>
        </div>

        <div className="preset-pills">
          {presets.map((val) => (
            <button
              key={val}
              className={`pill-btn ${targetKB === val ? 'active' : ''}`}
              onClick={() => setTargetKB(val)}
            >
              &lt; {val} KB {val === 40 ? '★ Best' : ''}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 8 }}>
          <input
            type="number"
            min="5"
            max="500"
            className="custom-target-input"
            value={targetKB}
            onChange={(e) => setTargetKB(Math.max(5, parseInt(e.target.value) || 40))}
          />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>KB</span>
        </div>
      </div>

      <div className="settings-group">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <FileType size={18} color="var(--accent-blue)" />
          <span className="settings-label">Format:</span>
        </div>

        <select
          className="format-select"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
        >
          <option value="image/webp">WebP (Best Compression)</option>
          <option value="image/jpeg">JPEG (Universal)</option>
        </select>

        {hasImages && (
          <button className="btn-secondary" onClick={onRecompressAll} title="Apply new settings to uploaded images">
            <Sliders size={16} /> Re-Compress
          </button>
        )}
      </div>
    </div>
  );
}
