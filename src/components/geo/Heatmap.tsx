"use client";

import React, { useState, useEffect } from 'react'

export function Heatmap() {
  const [keyword, setKeyword] = useState('Internet Fibra')
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [showGrid, setShowGrid] = useState(true)

  const [scanPoint, setScanPoint] = useState(0)

  const startScan = () => {
    setIsScanning(true)
    setShowGrid(false)
    setScanProgress(0)
    setScanPoint(0)
    
    const totalPoints = 9
    let pointsDone = 0

    const interval = setInterval(() => {
      pointsDone++
      setScanPoint(pointsDone)
      const progress = Math.round((pointsDone / totalPoints) * 100)
      setScanProgress(progress)

      if (pointsDone >= totalPoints) {
        clearInterval(interval)
        setTimeout(() => {
          setIsScanning(false)
          setShowGrid(true)
        }, 500)
      }
    }, 600) // Simulação de tempo de resposta da API
  }
  return (
    <div className="heatmap-container card animate-fade-in">
      <div className="heatmap-header">
        <div className="section-title">
          <h3>📍 Dominação: "{keyword}"</h3>
          <p className="text-xs text-dimmed">Scan local: Jaru, RO</p>
        </div>
        <div className="legend">
          <span className="legend-item"><i className="dot success"></i> 1-3</span>
          <span className="legend-item"><i className="dot warning"></i> 4-10</span>
          <span className="legend-item"><i className="dot danger"></i> 11+</span>
        </div>
      </div>

      <div className="scan-controls card">
        <input 
          type="text" 
          value={keyword} 
          onChange={(e) => setKeyword(e.target.value)} 
          placeholder="Palavra-chave..."
          className="keyword-input"
        />
        <button className="btn-primary" onClick={startScan} disabled={isScanning}>
          {isScanning ? 'Escaneando...' : 'Iniciar Novo Scan'}
        </button>
      </div>

      <div className="map-placeholder">
        {isScanning && (
          <div className="scan-overlay animate-fade-in">
            <div className="api-badge">Places API: Text Search</div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${scanProgress}%` }}></div>
            </div>
            <p className="text-sm font-bold">Escaneando Ponto {scanPoint} de 9...</p>
            <p className="text-xs text-dimmed">Calculando loop de 0.005° variação...</p>
          </div>
        )}
        
        {showGrid && (
          <div className="grid-overlay 3x3 animate-fade-in">
            {Array.from({ length: 9 }).map((_, i) => (
              <div 
                key={i} 
                className={`grid-node large ${i === 4 ? 'node-success' : i % 2 === 0 ? 'node-warning' : 'node-danger'}`}
              >
                {i === 4 ? 1 : i % 2 === 0 ? Math.floor(Math.random() * 5) + 3 : Math.floor(Math.random() * 10) + 11}
              </div>
            ))}
          </div>
        )}
        <div className="map-bg">MAPA DE JARU</div>
      </div>

      <div className="heatmap-actions">
        <button className="btn-secondary">Exportar PDF</button>
        <button className="btn-primary">Novo Scan Agendado</button>
      </div>

      <style>{`
        .section-title h3 { margin-bottom: 4px; }
        .heatmap-actions {
          display: flex;
          gap: var(--space-md);
          margin-top: var(--space-md);
        }
        .btn-secondary {
          background: rgba(255,255,255,0.05);
          border: 1px solid var(--border);
          color: white;
        }
        .btn-primary { background: var(--primary); }

        .scan-controls {
          display: flex;
          gap: var(--space-md);
          margin-bottom: var(--space-md);
          padding: var(--space-md) !important;
          background: rgba(255,255,255,0.03) !important;
        }

        .keyword-input {
          flex: 1;
          background: rgba(255,255,255,0.05);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 8px 16px;
          color: white;
          outline: none;
        }

        .scan-overlay {
          position: absolute;
          inset: 0;
          background: rgba(15, 23, 42, 0.8);
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-md);
        }

        .progress-bar {
          width: 80%;
          height: 8px;
          background: rgba(255,255,255,0.1);
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: var(--primary);
          transition: width 0.1s linear;
        }

        .api-badge {
          font-size: 10px;
          background: rgba(99, 102, 241, 0.4);
          padding: 2px 8px;
          border-radius: 4px;
          border: 1px solid var(--primary);
          margin-bottom: 8px;
        }

        .grid-overlay.3x3 {
          grid-template-columns: repeat(3, 1fr);
          gap: 40px;
        }

        .grid-node.large {
          width: 64px;
          height: 64px;
          font-size: 18px;
        }
      `}</style>
    </div>
  )
}
