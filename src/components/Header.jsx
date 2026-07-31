import React from 'react';
import { Zap, ShieldCheck, Sun, Moon, Sparkles } from 'lucide-react';

export function Header({ theme, toggleTheme }) {
  return (
    <header className="app-header">
      <div className="logo-badge">
        <div className="logo-icon">
          <Zap size={24} />
        </div>
        <div>
          <div className="logo-title">40KB Compressor</div>
          <div className="logo-subtitle">Instant 1-Click Image Optimizer</div>
        </div>
      </div>

      <div className="header-actions">
        <div className="badge-privacy">
          <ShieldCheck size={16} />
          <span>100% Client-Side Private</span>
        </div>

        <button 
          className="btn-icon" 
          onClick={toggleTheme} 
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
