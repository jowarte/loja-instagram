"use client";

import React from 'react'

export function Diagnosis() {
  const checks = [
    { label: "Fotos Recentes", status: "success", info: "Você postou 3 fotos esta semana. Bom trabalho!" },
    { label: "Horário de Funcionamento", status: "success", info: "Preenchido e validado." },
    { label: "Respostas às Avaliações", status: "danger", info: "Existem 3 avaliações sem resposta há mais de 7 dias." },
    { label: "Frequência de Postagens", status: "warning", info: "Sua última postagem foi há 12 dias. O ideal é a cada 7 dias." },
    { label: "Consistência de Dados (NAP)", status: "success", info: "Nome, Endereço e Telefone batem com seu site." }
  ]

  const pills = [
    { title: "Como ganhar o selo 'Empresa Verificada'", duration: "45s" },
    { title: "O segredo das fotos que vendem no Maps", duration: "60s" }
  ]

  return (
    <div className="diagnosis-view animate-fade-in">
      <div className="diagnosis-grid">
        <div className="card checks-section">
          <h3>🩺 Diagnóstico de Saúde do Perfil</h3>
          <ul className="check-list">
            {checks.map((check, i) => (
              <li key={i} className="check-item">
                <div className={`status-icon ${check.status}`}>
                  {check.status === 'success' ? '✓' : check.status === 'warning' ? '!' : '×'}
                </div>
                <div className="check-info">
                  <p className="check-label">{check.label}</p>
                  <p className="text-xs text-dimmed">{check.info}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card education-section">
          <h3>🎓 Geo-Sentinel Academy</h3>
          <p className="text-xs text-dimmed mb-md">Dicas rápidas do especialista Márcio Jow.</p>
          <div className="pills-list">
            {pills.map((pill, i) => (
              <div key={i} className="pill-item card">
                <div className="pill-play">▶</div>
                <div className="pill-content">
                  <p className="pill-title">{pill.title}</p>
                  <p className="pill-meta">Duração: {pill.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .diagnosis-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: var(--space-md);
        }
        .check-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
          margin-top: var(--space-md);
        }
        .check-item {
          display: flex;
          gap: var(--space-md);
          align-items: flex-start;
          padding: var(--space-sm);
        }
        .status-icon {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 14px;
          flex-shrink: 0;
        }
        .status-icon.success { background: rgba(16, 185, 129, 0.1); color: var(--success); }
        .status-icon.warning { background: rgba(245, 158, 11, 0.1); color: var(--warning); }
        .status-icon.danger { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
        
        .check-label { font-weight: 600; font-size: var(--text-sm); margin-bottom: 2px; }
        
        .pills-list { display: flex; flex-direction: column; gap: var(--space-sm); }
        .pill-item {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          padding: var(--space-sm) !important;
          background: rgba(255,255,255,0.02) !important;
          cursor: pointer;
          transition: 0.2s;
        }
        .pill-item:hover { transform: scale(1.02); background: rgba(255,255,255,0.05) !important; }
        .pill-play {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
        }
        .pill-title { font-size: var(--text-sm); font-weight: 600; }
        .pill-meta { font-size: 10px; color: #64748b; }
      `}</style>
    </div>
  )
}
