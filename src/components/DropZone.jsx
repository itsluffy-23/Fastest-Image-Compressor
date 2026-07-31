import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, Sparkles, FileImage, Crop } from 'lucide-react';
import { generateSampleFile } from '../utils/sampleImages';

export function DropZone({ onFilesSelected, onSelectForCrop, isCompressing }) {
  const fileInputRef = useRef(null);
  const cropInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
    }
  };

  const handleCropFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onSelectForCrop(e.target.files[0]);
    }
  };

  const loadSample = async (type) => {
    const sampleFile = await generateSampleFile(type);
    onFilesSelected([sampleFile]);
  };

  return (
    <div>
      <div
        className={`dropzone-container ${isDragOver ? 'drag-active' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          multiple
          style={{ display: 'none' }}
        />
        <input
          type="file"
          ref={cropInputRef}
          onChange={handleCropFileChange}
          accept="image/*"
          style={{ display: 'none' }}
        />

        <div className="dropzone-icon-wrapper">
          <UploadCloud size={34} />
        </div>

        <h2 className="dropzone-heading">
          Drop image here or <span style={{ color: 'var(--primary)' }}>Browse</span>
        </h2>
        <p className="dropzone-subtext">
          Instant 1-click compression under <b>40 KB</b> • Supports PNG, JPG, WebP
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }} onClick={(e) => e.stopPropagation()}>
          <button
            className="btn-primary"
            type="button"
            disabled={isCompressing}
            onClick={() => fileInputRef.current?.click()}
          >
            {isCompressing ? (
              <>
                <div className="spinner" />
                Compressing...
              </>
            ) : (
              <>
                <UploadCloud size={18} />
                1-Click Direct Compress
              </>
            )}
          </button>

          <button
            className="btn-secondary"
            type="button"
            disabled={isCompressing}
            onClick={() => cropInputRef.current?.click()}
          >
            <Crop size={18} color="var(--primary)" />
            Crop & Compress
          </button>
        </div>
      </div>

      <div className="samples-bar">
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Sparkles size={14} color="var(--primary)" /> Quick test sample:
        </span>
        <button className="sample-chip" onClick={() => loadSample('landscape')}>
          <ImageIcon size={14} /> Sunset Photo
        </button>
        <button className="sample-chip" onClick={() => loadSample('portrait')}>
          <Sparkles size={14} /> Abstract Art
        </button>
        <button className="sample-chip" onClick={() => loadSample('document')}>
          <FileImage size={14} /> Document Scan
        </button>
      </div>
    </div>
  );
}
