"use client";

import React, { useState } from 'react'

export function AIPostGenerator({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [topic, setTopic] = useState('Promoção de Internet Fibra')
  const [generatedCopy, setGeneratedCopy] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = () => {
    setIsGenerating(true)
    setTimeout(() => {
      setGeneratedCopy(`🚀 Dominância Digital em Jaru! 🚀

Você sabia que a [Sua Empresa] é a líder em velocidade no bairro Jardim dos Estados? 🌐

Não fique para trás com internet que trava. Nossa Fibra Óptica garante:
✅ Streaming em 4K sem interrupções
✅ Ping baixo para gamers profissionais
✅ Suporte local que resolve de verdade

📍 Visite-nos ou comente "FIBRA" para receber uma oferta exclusiva no direct!

#InternetJaru #FibraOptica #Conectividade #GeoSentinel #MarketingLocal`)
      setIsGenerating(false)
    }, 1500)
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <div className="modal-content card animate-fade-in">
        <header className="modal-header">
          <h3>🤖 Gerador de Postagens IA</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </header>
        
        <div className="modal-body">
          <div className="input-group">
            <label>Sobre o que você quer postar?</label>
            <input 
              type="text" 
              value={topic} 
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ex: Promoção de instalação grátis..."
            />
          </div>

          <div className="keyword-tags">
            <span className="badge primary">Internet Fibra</span>
            <span className="badge primary">Jaru RO</span>
            <span className="badge primary">Melhor Preço</span>
          </div>

          <button className="btn-primary w-full" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? 'Gerando inteligência...' : 'Gerar Postagem Otimizada ✨'}
          </button>

          {generatedCopy && (
            <div className="copy-result animate-fade-in">
              <label>Copy Sugerida (Pronta para o Google):</label>
              <textarea readOnly value={generatedCopy} rows={10}></textarea>
              <div className="copy-footer">
                <p className="text-xs text-dimmed">Dica: Adicione uma foto da sua fachada para +20% de alcance.</p>
                <button className="btn-success" onClick={() => {
                  navigator.clipboard.writeText(generatedCopy)
                  alert('Copiado para a área de transferência!')
                }}>Copiar Texto</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.8);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-content {
          width: 90%;
          max-width: 500px;
          background: var(--background) !important;
          border-radius: 24px !important;
          padding: var(--space-xl) !important;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-xl);
        }
        .close-btn {
          background: transparent;
          border: none;
          color: #94a3b8;
          font-size: 20px;
          cursor: pointer;
        }
        .input-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
          margin-bottom: var(--space-md);
        }
        .input-group input {
          background: rgba(255,255,255,0.05);
          border: 1px solid var(--border);
          padding: 12px;
          border-radius: 12px;
          color: white;
        }
        .keyword-tags {
          display: flex;
          gap: var(--space-xs);
          margin-bottom: var(--space-xl);
        }
        .copy-result {
          margin-top: var(--space-xl);
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }
        .copy-result textarea {
          background: rgba(0,0,0,0.3);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: var(--space-md);
          color: #e2e8f0;
          font-family: inherit;
          resize: none;
        }
        .copy-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: var(--space-sm);
        }
        .btn-success {
          background: var(--success);
          font-size: 12px;
        }
      `}</style>
    </div>
  )
}
