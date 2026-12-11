"use client";

import React from 'react'

export function ReviewInbox() {
  const crises = [
    { id: 1, user: "Carlos Silva", rating: 1, comment: "Internet cai toda hora no Jardim dos Estados. Suporte não atende.", date: "Há 10 min", status: "urgent" },
    { id: 2, user: "Ana Paula", rating: 2, comment: "Ficaram de vir instalar e não apareceram.", date: "Há 1 hora", status: "pending" }
  ]

  return (
    <div className="review-inbox animate-fade-in">
      <div className="inbox-header">
        <div className="header-top">
          <h3>📥 Inbox de Crises (Reversão de Nota)</h3>
          <div className="weekly-goal card">
            <p className="text-xs font-bold">Meta da Semana</p>
            <div className="goal-progress">
              <div className="goal-bar" style={{ width: '40%' }}></div>
            </div>
            <p className="text-xs">2 de 5 avaliações</p>
          </div>
        </div>
        <p className="text-sm text-dimmed">Resolva os problemas no privado e recupere seu ranking.</p>
      </div>

      <div className="crisis-list">
        {crises.map(crisis => (
          <div key={crisis.id} className={`crisis-card card ${crisis.status}`}>
            <div className="crisis-user">
              <div className="avatar sm">{crisis.user[0]}</div>
              <div className="user-info">
                <p className="font-bold">{crisis.user}</p>
                <div className="stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={i < crisis.rating ? 'star filled' : 'star'}>★</span>
                  ))}
                  <span className="crisis-date">{crisis.date}</span>
                </div>
              </div>
              <div className={`status-tag ${crisis.status}`}>{crisis.status === 'urgent' ? 'URGENTE' : 'PENDENTE'}</div>
            </div>
            <p className="crisis-comment">"{crisis.comment}"</p>
            <div className="crisis-actions">
              <button className="btn-outline">Chamar no WhatsApp</button>
              <button className="btn-primary">Sugerir Resposta IA</button>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .header-top { display: flex; justify-content: space-between; align-items: flex-start; }
        .weekly-goal { padding: 8px 12px !important; background: rgba(99, 102, 241, 0.05) !important; border: 1px dashed var(--primary) !important; width: 150px; }
        .goal-progress { width: 100%; height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px; margin: 4px 0; }
        .goal-bar { height: 100%; background: var(--primary); border-radius: 2px; }
        .inbox-header { margin-bottom: var(--space-xl); }
        .crisis-list { display: flex; flex-direction: column; gap: var(--space-md); }
        .crisis-card.urgent { border-left: 4px solid var(--danger); }
        .crisis-user { display: flex; align-items: center; gap: var(--space-md); margin-bottom: var(--space-md); }
        .avatar.sm { width: 32px; height: 32px; font-size: 12px; }
        .stars { display: flex; align-items: center; gap: 2px; }
        .star { color: #334155; font-size: 16px; }
        .star.filled { color: var(--warning); }
        .crisis-date { font-size: 10px; color: #64748b; margin-left: 8px; }
        .status-tag { padding: 2px 6px; border-radius: 4px; font-size: 8px; font-weight: 800; margin-left: auto; }
        .status-tag.urgent { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
        .status-tag.pending { background: rgba(245, 158, 11, 0.1); color: var(--warning); }
        .crisis-comment { font-size: var(--text-sm); font-style: italic; color: #94a3b8; margin-bottom: var(--space-md); }
        .crisis-actions { display: flex; gap: var(--space-sm); }
        .btn-outline { background: transparent; border: 1px solid var(--border); color: white; padding: 6px 12px; font-size: 12px; }
        .btn-outline:hover { background: rgba(255,255,255,0.05); }
      `}</style>
    </div>
  )
}
