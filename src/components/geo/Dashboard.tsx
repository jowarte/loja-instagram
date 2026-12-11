"use client";

import React, { useState } from 'react'
import { AIPostGenerator } from './AIPostGenerator'
import { mockTarefasIA } from '../data/mockData'

export function Dashboard() {
  const [isAIOpen, setIsAIOpen] = useState(false)
  const healthScore = 72 // Simulação do Score Jow

  return (
    <div className="dashboard-content animate-fade-in">
      <div className="hero-card card highlight-glow">
        <div className="score-container">
          <div className="score-circle-wrapper">
            <svg viewBox="0 0 36 36" className="circular-chart success">
              <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path className="circle" strokeDasharray={`${healthScore}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <text x="18" y="20.35" className="percentage">{healthScore}%</text>
            </svg>
          </div>
          <div className="score-info">
            <h2>Score de Saúde Local</h2>
            <p className="text-sm text-dimmed">Sua empresa em Jaru está com boa visibilidade, mas pode melhorar no bairro Jardim dos Estados.</p>
          </div>
        </div>
        <button className="btn-primary pulse" onClick={() => setIsAIOpen(true)}>Novo Relatório +</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card card">
          <span className="stat-label">Visibilidade</span>
          <h2 className="stat-value text-success">84%</h2>
        </div>
        <div className="stat-card card">
          <span className="stat-label">Posição Média</span>
          <h2 className="stat-value text-warning">#4.2</h2>
        </div>
        <div className="stat-card card">
          <span className="stat-label">Reputação</span>
          <h2 className="stat-value text-primary">4.9/5</h2>
        </div>
      </div>
      
      <div className="action-plan card">
        <div className="section-header">
          <h3>🎯 Missões de Hoje</h3>
          <span className="badge info">{mockTarefasIA.length} pendentes</span>
        </div>
        <ul className="todo-list">
          {mockTarefasIA.map(task => (
            <li key={task.id} className={`todo-item ${task.tipo === 'Resposta' ? 'highlight-danger' : ''}`}>
              <div className="todo-content">
                <p className="todo-title">{task.titulo}</p>
                <p className="todo-desc">{task.sugestao.substring(0, 60)}...</p>
              </div>
              <button 
                className={`btn-todo-action ${task.tipo === 'Resposta' ? 'danger' : ''}`}
                onClick={() => setIsAIOpen(true)}
              >
                {task.tipo === 'Postagem' ? 'Gerar Copy' : 'Resolver Agora'}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <AIPostGenerator isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />

      <style>{`
        .hero-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-xl) !important;
          margin-bottom: var(--space-md);
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(16, 185, 129, 0.05)) !important;
        }

        .score-container {
          display: flex;
          align-items: center;
          gap: var(--space-lg);
        }

        .score-circle-wrapper {
          width: 80px;
          height: 80px;
        }

        .circular-chart {
          display: block;
          margin: 0 auto;
          max-width: 100%;
          max-height: 100%;
        }

        .circle-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.1);
          stroke-width: 3.8;
        }

        .circle {
          fill: none;
          stroke-width: 2.8;
          stroke-linecap: round;
          stroke: var(--success);
          transition: stroke-dasharray 0.3s ease;
        }

        .percentage {
          fill: white;
          font-family: inherit;
          font-size: 0.5em;
          text-anchor: middle;
          font-weight: 800;
        }

        .highlight-glow {
          border: 1px solid rgba(16, 185, 129, 0.3) !important;
          box-shadow: 0 0 20px rgba(16, 185, 129, 0.1);
        }

        .pulse {
          animation: pulse-animation 2s infinite;
        }

        @keyframes pulse-animation {
          0% { box-shadow: 0 0 0 0px rgba(99, 102, 241, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(99, 102, 241, 0); }
          100% { box-shadow: 0 0 0 0px rgba(99, 102, 241, 0); }
        }

        .todo-item.highlight-danger {
          border-left: 4px solid var(--danger);
          background: rgba(239, 68, 68, 0.03);
        }

        .btn-todo-action.danger {
          border-color: var(--danger);
          color: var(--danger);
        }

        .btn-todo-action.danger:hover {
          background: var(--danger);
          color: white;
        }
      `}</style>
    </div>
  )
}
