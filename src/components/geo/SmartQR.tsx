"use client";

import React, { useState } from 'react'

export function SmartQR() {
  const [downloading, setDownloading] = useState(false)

  const downloadPDF = () => {
    setDownloading(true)
    setTimeout(() => {
      setDownloading(false)
      alert('PDF da Placa de Balcão gerado com sucesso! Verifique sua pasta de downloads.')
    }, 1500)
  }

  return (
    <div className="qr-view card animate-fade-in">
      <div className="qr-setup">
        <div className="section-header">
          <h3>📱 QR Code: Reputação Blindada</h3>
          <span className="badge success">🛡️ Escudo Ativo</span>
        </div>
        <p className="text-sm text-dimmed">Sua barreira contra avaliações negativas no Google.</p>
        
        <div className="qr-preview-container">
          <div className="qr-mockup card">
            <div className="qr-code-placeholder">
              <span style={{ fontSize: '120px' }}>🔳</span>
              <p className="text-xs text-center" style={{ color: '#64748b' }}>Preview Digital</p>
            </div>
            <div className="qr-text">
              <p className="font-bold text-center">Gostou do nosso atendimento?</p>
              <p className="text-xs text-center">Escaneie e ganhe um café!</p>
            </div>
          </div>

          <div className="qr-logic">
            <div className="card logic-card">
              <h4>Lógica de Redirecionamento</h4>
              <p className="text-xs text-dimmed mb-md">O app decide o destino baseada na nota do cliente.</p>
              
              <div className="logic-step">
                <span className="badge success">4-5 Estrelas</span>
                <div className="step-info">
                  <p className="font-semibold">Redirecionar para o Google</p>
                  <p className="text-xs opacity-70">Aumenta seu ranking instantaneamente.</p>
                </div>
              </div>
              <div className="logic-step">
                <span className="badge danger">1-3 Estrelas</span>
                <div className="step-info">
                  <p className="font-semibold">Formulário Interno</p>
                  <p className="text-xs opacity-70">O dono resolve no privado antes de ir pro Google.</p>
                </div>
              </div>
              
              <div className="qr-stats-brief card">
                <p className="text-xs italic text-center">"Este mês você blindou seu perfil contra <strong>4 avaliações negativas</strong>."</p>
              </div>
            </div>
            <button 
              className="btn-primary w-full pulse" 
              style={{ marginTop: 'var(--space-md)' }}
              onClick={downloadPDF}
              disabled={downloading}
            >
              {downloading ? 'Gerando Placa...' : 'Baixar Placa para o Balcão'}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .qr-preview-container {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: var(--space-xl);
          margin-top: var(--space-xl);
        }
        .qr-mockup {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-md);
          background: white !important;
          color: #0f172a !important;
          border-radius: 20px;
          height: fit-content;
        }
        .qr-code-placeholder {
          padding: 24px;
          background: #f8fafc;
          border-radius: 16px;
          border: 1px dashed #cbd5e1;
        }
        .logic-card {
           display: flex;
           flex-direction: column;
           gap: var(--space-sm);
        }
        .step-info p { margin: 0; }
        .mb-md { margin-bottom: var(--space-md); }
        .font-semibold { font-weight: 600; font-size: var(--text-sm); }
        .qr-stats-brief {
          background: rgba(16, 185, 129, 0.05) !important;
          border: 1px dashed var(--success) !important;
          color: var(--success);
          padding: 12px !important;
        }
        .w-full { width: 100%; }
        .opacity-70 { opacity: 0.7; }
      `}</style>
    </div>
  )
}
