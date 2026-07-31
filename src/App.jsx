import React, { useState, useEffect } from 'react';
import JSZip from 'jszip';
import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { CompressionControls } from './components/CompressionControls';
import { ImageCard } from './components/ImageCard';
import { CompareModal } from './components/CompareModal';
import { CropModal } from './components/CropModal';
import { compressImageToTarget, formatBytes } from './utils/imageCompressor';
import { DownloadCloud, Trash2, Zap, Layers } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState('light'); // LIGHT THEME DEFAULT
  const [targetKB, setTargetKB] = useState(40);
  const [format, setFormat] = useState('image/webp');
  const [images, setImages] = useState([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState(null);
  const [fileToCrop, setFileToCrop] = useState(null);
  const [isZipping, setIsZipping] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleFilesSelected = async (filesList) => {
    if (!filesList || filesList.length === 0) return;
    setIsCompressing(true);

    try {
      const results = [];
      for (const file of filesList) {
        if (!file.type.startsWith('image/')) continue;
        const compressedData = await compressImageToTarget(file, {
          targetKB,
          format,
        });
        results.push(compressedData);
      }
      setImages((prev) => [...results, ...prev]);
    } catch (err) {
      console.error('Error during compression:', err);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleCropApply = async (croppedFile) => {
    setFileToCrop(null);
    await handleFilesSelected([croppedFile]);
  };

  const handleRecompressAll = async () => {
    if (images.length === 0) return;
    setIsCompressing(true);
    try {
      const updated = [];
      for (const item of images) {
        const res = await fetch(item.originalUrl);
        const blob = await res.blob();
        const file = new File([blob], item.originalName, { type: blob.type });
        const newResult = await compressImageToTarget(file, {
          targetKB,
          format,
        });
        updated.push(newResult);
      }
      setImages(updated);
    } catch (err) {
      console.error('Error during recompression:', err);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDelete = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleClearAll = () => {
    setImages([]);
  };

  const handleDownloadAllZip = async () => {
    if (images.length === 0) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      for (const item of images) {
        zip.file(item.newName, item.blob);
      }
      const content = await zip.generateAsync({ type: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(content);
      a.download = `compressed_images_under_${targetKB}KB.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('ZIP creation failed:', err);
    } finally {
      setIsZipping(false);
    }
  };

  const totalOriginalSize = images.reduce((acc, curr) => acc + curr.originalSize, 0);
  const totalCompressedSize = images.reduce((acc, curr) => acc + curr.compressedSize, 0);
  const totalSavings = totalOriginalSize > 0 
    ? Math.round(((totalOriginalSize - totalCompressedSize) / totalOriginalSize) * 100)
    : 0;

  return (
    <div className="app-container">
      <Header theme={theme} toggleTheme={toggleTheme} />

      <main>
        <section className="hero-section">
          <div className="hero-tag">
            <Zap size={14} /> Lightning Fast & 1-Click Simple
          </div>
          <h1 className="hero-title">
            Compress Images to <span>&lt; 40KB</span>
          </h1>
          <p className="hero-description">
            Crop & compress any image under 40 KB instantly in your browser. Super fast, 100% private, no sign-in.
          </p>
        </section>

        <CompressionControls
          targetKB={targetKB}
          setTargetKB={setTargetKB}
          format={format}
          setFormat={setFormat}
          onRecompressAll={handleRecompressAll}
          hasImages={images.length > 0}
        />

        <DropZone
          onFilesSelected={handleFilesSelected}
          onSelectForCrop={(file) => setFileToCrop(file)}
          isCompressing={isCompressing}
        />

        {images.length > 0 && (
          <section style={{ marginTop: 32 }}>
            <div className="results-header">
              <div className="results-title">
                <Layers color="var(--primary)" size={22} />
                <span>Compressed Results ({images.length})</span>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                {images.length > 1 && (
                  <button className="btn-primary" onClick={handleDownloadAllZip} disabled={isZipping}>
                    {isZipping ? (
                      <>
                        <div className="spinner" /> Zipping...
                      </>
                    ) : (
                      <>
                        <DownloadCloud size={16} /> Download All (ZIP)
                      </>
                    )}
                  </button>
                )}

                <button className="btn-secondary" onClick={handleClearAll} style={{ color: '#ef4444' }}>
                  <Trash2 size={16} /> Clear All
                </button>
              </div>
            </div>

            {images.length > 1 && (
              <div className="glass-panel" style={{ padding: '14px 18px', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                  Total Savings: <b style={{ color: 'var(--accent-green)' }}>{formatBytes(totalOriginalSize - totalCompressedSize)} saved ({totalSavings}%)</b>
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Combined: {formatBytes(totalCompressedSize)}
                </span>
              </div>
            )}

            <div className="image-cards-grid">
              {images.map((item) => (
                <ImageCard
                  key={item.id}
                  item={item}
                  targetKB={targetKB}
                  onDelete={handleDelete}
                  onCompare={setSelectedForCompare}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {fileToCrop && (
        <CropModal
          file={fileToCrop}
          onApplyCrop={handleCropApply}
          onCancel={() => setFileToCrop(null)}
        />
      )}

      <CompareModal
        item={selectedForCompare}
        onClose={() => setSelectedForCompare(null)}
      />

      <footer className="app-footer">
        <p>
          40KB Image Compressor • Clean Light Theme • Instant Client-Side Processing
        </p>
      </footer>
    </div>
  );
}
