/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Loader2, Gift, Users, Share2, Copy, CheckCircle, Clock, XCircle, Wallet,
  TrendingUp, Shield, Settings, ArrowRight, ChevronDown, ChevronUp,
  Percent, DollarSign, Link, QrCode, Star, AlertTriangle, RefreshCw,
  UserPlus, Search, Filter, MoreVertical, Banknote, Check, X
} from "lucide-react";
import {
  getReferralProgramAction,
  updateReferralProgramAction,
  confirmReferralServiceAction,
  cancelReferralTransactionAction,
  processWithdrawalAction,
  getReferralDashboardAction
} from "../referral-actions";

// ─── Cores e estilos utilitários ─────────────────────────────────────────────

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  PENDING: {
    label: "Aguardando",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    icon: <Clock size={14} />
  },
  CONFIRMED: {
    label: "Confirmado",
    color: "#10b981",
    bg: "rgba(16,185,129,0.12)",
    icon: <CheckCircle size={14} />
  },
  CANCELLED: {
    label: "Cancelado",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
    icon: <XCircle size={14} />
  }
};

// ─── Subcomponentes ───────────────────────────────────────────────────────────

function StatCard({ icon, label, value, sub, color = "#7c3aed" }: {
  icon: React.ReactNode; label: string; value: string | number; sub?: string; color?: string;
}) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.09)",
      borderRadius: 14,
      padding: "18px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 6
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color, opacity: 0.9 }}>
        {icon}
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "rgba(255,255,255,0.55)" }}>
          {label}
        </span>
      </div>
      <span style={{ fontSize: 28, fontWeight: 800, color: "#fff" }}>{value}</span>
      {sub && <span style={{ fontSize: 12, color: "rgba(255,255,255,0.45)" }}>{sub}</span>}
    </div>
  );
}

function TransactionRow({ tx, onConfirm, onCancel }: { tx: any; onConfirm: (id: string) => void; onCancel: (id: string) => void }) {
  const cfg = STATUS_CONFIG[tx.status] || STATUS_CONFIG.PENDING;
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 10,
      padding: "14px 16px",
      display: "flex",
      flexDirection: "column",
      gap: 8
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: "#fff" }}>{tx.refereeName}</p>
          <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.5)" }}>{tx.refereePhone}</p>
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 5, padding: "4px 10px",
          borderRadius: 20, background: cfg.bg, color: cfg.color, fontSize: 12, fontWeight: 600
        }}>
          {cfg.icon} {cfg.label}
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
          Recompensa: <strong style={{ color: "#10b981" }}>R$ {tx.rewardAmount?.toFixed(2)}</strong>
        </span>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
          {new Date(tx.createdAt).toLocaleDateString("pt-BR")}
        </span>
      </div>
      {tx.status === "PENDING" && (
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button
            onClick={() => onConfirm(tx.id)}
            style={{
              flex: 1, padding: "7px 0", borderRadius: 8, border: "none",
              background: "rgba(16,185,129,0.2)", color: "#10b981", fontWeight: 700,
              fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4
            }}
          >
            <Check size={13} /> Confirmar Serviço
          </button>
          <button
            onClick={() => onCancel(tx.id)}
            style={{
              flex: 1, padding: "7px 0", borderRadius: 8, border: "none",
              background: "rgba(239,68,68,0.15)", color: "#ef4444", fontWeight: 700,
              fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4
            }}
          >
            <X size={13} /> Cancelar
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Componente Principal ─────────────────────────────────────────────────────

export function ReferralAdminPanel({ bioSiteId }: { bioSiteId: string }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [program, setProgram] = useState<any>(null);
  const [dashboard, setDashboard] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"config" | "indicators" | "withdrawals">("config");
  const [actionPin, setActionPin] = useState("");
  const [actionTarget, setActionTarget] = useState<{ type: "confirm" | "cancel"; txId: string } | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [processingAction, setProcessingAction] = useState(false);

  // Config state
  const [isActive, setIsActive] = useState(false);
  const [rewardType, setRewardType] = useState<"CASHBACK" | "PERCENTAGE">("CASHBACK");
  const [rewardValue, setRewardValue] = useState(10);
  const [minServiceValue, setMinServiceValue] = useState(0);
  const [requireConfirmation, setRequireConfirmation] = useState(true);
  const [confirmationPin, setConfirmationPin] = useState("1234");
  const [maxReferrals, setMaxReferrals] = useState(0);
  const [shareMessage, setShareMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  const load = useCallback(async () => {
    setLoading(true);
    const [progRes, dashRes] = await Promise.all([
      getReferralProgramAction(bioSiteId),
      getReferralDashboardAction(bioSiteId)
    ]);
    if (progRes.success && progRes.program) {
      const p = progRes.program;
      setProgram(p);
      setIsActive(p.isActive);
      setRewardType(p.rewardType || "CASHBACK");
      setRewardValue(p.rewardValue ?? 10);
      setMinServiceValue(p.minServiceValue ?? 0);
      setRequireConfirmation(p.requireConfirmation ?? true);
      setConfirmationPin(p.confirmationPin || "1234");
      setMaxReferrals(p.maxReferralsPerCustomer ?? 0);
      setShareMessage(p.shareMessage || "");
    }
    if (dashRes.success) setDashboard(dashRes);
    setLoading(false);
  }, [bioSiteId]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    setSaving(true);
    const res = await updateReferralProgramAction(bioSiteId, {
      isActive,
      rewardType,
      rewardValue: Number(rewardValue),
      minServiceValue: Number(minServiceValue),
      requireConfirmation,
      confirmationPin,
      maxReferralsPerCustomer: Number(maxReferrals),
      shareMessage
    });
    setSaving(false);
    if (res.success) {
      setProgram(res.program);
    }
  };

  const handleConfirm = (txId: string) => {
    setActionTarget({ type: "confirm", txId });
    setActionPin("");
    setActionError("");
    setActionSuccess("");
  };

  const handleCancel = (txId: string) => {
    setActionTarget({ type: "cancel", txId });
    setActionPin("");
    setActionError("");
    setActionSuccess("");
  };

  const submitAction = async () => {
    if (!actionTarget) return;
    setProcessingAction(true);
    setActionError("");
    setActionSuccess("");

    let res: any;
    if (actionTarget.type === "confirm") {
      res = await confirmReferralServiceAction(actionTarget.txId, actionPin);
    } else {
      res = await cancelReferralTransactionAction(actionTarget.txId, actionPin);
    }

    if (res.success) {
      setActionSuccess(res.message || "Ação realizada com sucesso!");
      setActionTarget(null);
      await load();
    } else {
      setActionError(res.error || "Erro ao processar ação");
    }
    setProcessingAction(false);
  };

  const handleProcessWithdrawal = async (withdrawalId: string, action: "PAID" | "REJECTED") => {
    const res = await processWithdrawalAction(withdrawalId, bioSiteId, action);
    if (res.success) await load();
  };

  const filteredLinks = (program?.referralLinks || []).filter((l: any) =>
    !searchQuery ||
    l.referrerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.referrerPhone.includes(searchQuery)
  );

  const allWithdrawals = (program?.referralLinks || [])
    .flatMap((l: any) => (l.wallet?.withdrawals || []).map((w: any) => ({
      ...w,
      referrerName: l.referrerName,
      referrerPhone: l.referrerPhone,
      pixKey: w.pixKey,
      linkCode: l.code
    })))
    .filter((w: any) => w.status === "PENDING");

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 40, color: "rgba(255,255,255,0.5)" }}>
        <Loader2 size={28} className="animate-spin" />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(59,130,246,0.12) 100%)",
        border: "1px solid rgba(168,85,247,0.25)",
        borderRadius: 16,
        padding: "22px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 16
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 46, height: 46, borderRadius: 12,
            background: "linear-gradient(135deg, #a855f7, #3b82f6)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Share2 size={22} color="#fff" />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>
              Indique e Ganhe
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.55)" }}>
              Recompensa automática via carteira digital · Anti-Fraude ativo
            </p>
          </div>
        </div>

        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "8px 16px", borderRadius: 10,
          background: isActive ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.06)",
          border: `1px solid ${isActive ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.1)"}`,
          cursor: "pointer"
        }} onClick={() => setIsActive(!isActive)}>
          <div style={{
            width: 10, height: 10, borderRadius: "50%",
            background: isActive ? "#10b981" : "rgba(255,255,255,0.3)",
            boxShadow: isActive ? "0 0 8px #10b981" : "none"
          }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: isActive ? "#10b981" : "rgba(255,255,255,0.55)" }}>
            {isActive ? "Ativo" : "Inativo"}
          </span>
        </div>
      </div>

      {/* Stats cards */}
      {dashboard?.stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
          <StatCard icon={<Users size={16} />} label="Indicadores" value={dashboard.stats.totalIndicators} color="#a855f7" />
          <StatCard icon={<Clock size={16} />} label="Pendentes" value={dashboard.stats.totalPending} color="#f59e0b" />
          <StatCard icon={<CheckCircle size={16} />} label="Confirmados" value={dashboard.stats.totalConfirmed} color="#10b981" />
          <StatCard
            icon={<Wallet size={16} />}
            label="Recompensas Pagas"
            value={`R$ ${(dashboard.stats.totalRewardPaid || 0).toFixed(2)}`}
            color="#3b82f6"
          />
        </div>
      )}

      {/* Notification: pending withdrawals */}
      {dashboard?.stats?.pendingWithdrawalsCount > 0 && (
        <div style={{
          background: "rgba(245,158,11,0.1)",
          border: "1px solid rgba(245,158,11,0.3)",
          borderRadius: 10,
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          cursor: "pointer"
        }} onClick={() => setActiveTab("withdrawals")}>
          <AlertTriangle size={18} color="#f59e0b" />
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#f59e0b" }}>
              {dashboard.stats.pendingWithdrawalsCount} saque(s) aguardando aprovação
            </p>
            <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
              Total: R$ {(dashboard.stats.pendingWithdrawalsTotal || 0).toFixed(2)} · Clique para gerenciar
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: 0 }}>
        {[
          { id: "config", label: "⚙️ Configurar", icon: <Settings size={14} /> },
          { id: "indicators", label: "👥 Indicadores", icon: <Users size={14} /> },
          { id: "withdrawals", label: "💳 Saques", icon: <Banknote size={14} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: "9px 16px",
              border: "none",
              borderBottom: activeTab === tab.id ? "2px solid #a855f7" : "2px solid transparent",
              background: "transparent",
              color: activeTab === tab.id ? "#a855f7" : "rgba(255,255,255,0.45)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: -1,
              transition: "all 0.2s"
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Config Tab ── */}
      {activeTab === "config" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Tipo de Recompensa */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 20 }}>
            <h4 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 6 }}>
              <Gift size={16} color="#a855f7" /> Tipo de Recompensa
            </h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              {[
                { value: "CASHBACK", label: "Valor Fixo (R$)", desc: "Ex: R$ 10 por indicação", icon: <DollarSign size={16} /> },
                { value: "PERCENTAGE", label: "Porcentagem (%)", desc: "Ex: 5% do valor do serviço", icon: <Percent size={16} /> }
              ].map(opt => (
                <div
                  key={opt.value}
                  onClick={() => setRewardType(opt.value as any)}
                  style={{
                    padding: "14px 16px", borderRadius: 10, cursor: "pointer",
                    border: `2px solid ${rewardType === opt.value ? "#a855f7" : "rgba(255,255,255,0.1)"}`,
                    background: rewardType === opt.value ? "rgba(168,85,247,0.12)" : "rgba(255,255,255,0.03)",
                    transition: "all 0.2s"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, color: rewardType === opt.value ? "#a855f7" : "rgba(255,255,255,0.6)" }}>
                    {opt.icon}
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{opt.label}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.4)" }}>{opt.desc}</p>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>
                  {rewardType === "PERCENTAGE" ? "Porcentagem (%)" : "Valor Fixo (R$)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={rewardValue}
                  onChange={e => setRewardValue(Number(e.target.value))}
                  style={{
                    width: "100%", padding: "10px 12px", borderRadius: 8,
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                    color: "#fff", fontSize: 15, fontWeight: 700, boxSizing: "border-box"
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>
                  Valor mínimo do serviço (R$)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={minServiceValue}
                  onChange={e => setMinServiceValue(Number(e.target.value))}
                  style={{
                    width: "100%", padding: "10px 12px", borderRadius: 8,
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                    color: "#fff", fontSize: 15, fontWeight: 700, boxSizing: "border-box"
                  }}
                />
              </div>
            </div>
          </div>

          {/* Anti-Fraude */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 20 }}>
            <h4 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 6 }}>
              <Shield size={16} color="#10b981" /> Proteção Anti-Fraude
            </h4>

            <div style={{
              display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12,
              padding: "12px 14px", borderRadius: 10,
              background: requireConfirmation ? "rgba(16,185,129,0.08)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${requireConfirmation ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.08)"}`,
              marginBottom: 14, cursor: "pointer"
            }} onClick={() => setRequireConfirmation(!requireConfirmation)}>
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#fff" }}>
                  Exigir confirmação via PIN
                </p>
                <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.45)", marginTop: 2 }}>
                  A recompensa só é liberada após você confirmar a realização do serviço com seu PIN
                </p>
              </div>
              <div style={{
                width: 42, height: 22, borderRadius: 11,
                background: requireConfirmation ? "#10b981" : "rgba(255,255,255,0.2)",
                position: "relative", flexShrink: 0, transition: "background 0.2s"
              }}>
                <div style={{
                  position: "absolute", top: 2, left: requireConfirmation ? 22 : 2,
                  width: 18, height: 18, borderRadius: "50%", background: "#fff",
                  transition: "left 0.2s"
                }} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>
                  PIN de Confirmação (seu PIN)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={confirmationPin}
                  onChange={e => setConfirmationPin(e.target.value.replace(/\D/g, ""))}
                  placeholder="Ex: 1234"
                  style={{
                    width: "100%", padding: "10px 12px", borderRadius: 8,
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                    color: "#fff", fontSize: 15, fontWeight: 700, letterSpacing: "0.2em",
                    boxSizing: "border-box"
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>
                  Limite de indicações por pessoa (0 = ilimitado)
                </label>
                <input
                  type="number"
                  min="0"
                  value={maxReferrals}
                  onChange={e => setMaxReferrals(Number(e.target.value))}
                  style={{
                    width: "100%", padding: "10px 12px", borderRadius: 8,
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                    color: "#fff", fontSize: 15, fontWeight: 700, boxSizing: "border-box"
                  }}
                />
              </div>
            </div>
          </div>

          {/* Mensagem de Compartilhamento */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 20 }}>
            <h4 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 6 }}>
              <Share2 size={16} color="#3b82f6" /> Mensagem de Compartilhamento
            </h4>
            <textarea
              value={shareMessage}
              onChange={e => setShareMessage(e.target.value)}
              rows={3}
              placeholder="Olá! Eu te indico esse serviço incrível. Use meu link e garanta seu agendamento 🎁"
              style={{
                width: "100%", padding: "10px 12px", borderRadius: 8, boxSizing: "border-box",
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                color: "#fff", fontSize: 13, resize: "vertical", fontFamily: "inherit"
              }}
            />
            <p style={{ margin: "8px 0 0", fontSize: 11, color: "rgba(255,255,255,0.35)" }}>
              Esta mensagem é enviada junto ao link quando o indicador compartilha via WhatsApp
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              padding: "13px 0", borderRadius: 10, border: "none",
              background: saving ? "rgba(168,85,247,0.4)" : "linear-gradient(135deg, #a855f7, #7c3aed)",
              color: "#fff", fontWeight: 800, fontSize: 15, cursor: saving ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8
            }}
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : null}
            {saving ? "Salvando..." : "💾 Salvar Configurações"}
          </button>
        </div>
      )}

      {/* ── Indicators Tab ── */}
      {activeTab === "indicators" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)" }} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar por nome ou telefone..."
              style={{
                width: "100%", padding: "10px 12px 10px 34px", borderRadius: 8, boxSizing: "border-box",
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "#fff", fontSize: 13
              }}
            />
          </div>

          {filteredLinks.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 20px", color: "rgba(255,255,255,0.35)" }}>
              <Users size={36} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p style={{ margin: 0 }}>Nenhum indicador ainda</p>
              <p style={{ margin: "6px 0 0", fontSize: 12 }}>
                Os indicadores aparecem aqui quando criarem seu link de indicação pelo app de fidelidade
              </p>
            </div>
          ) : filteredLinks.map((link: any) => (
            <div key={link.id} style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 12,
              overflow: "hidden"
            }}>
              <div style={{ padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: "#fff" }}>{link.referrerName}</p>
                    <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.45)" }}>{link.referrerPhone}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#10b981" }}>
                      R$ {(link.wallet?.availableBalance || 0).toFixed(2)}
                    </p>
                    <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.35)" }}>disponível</p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12, fontSize: 12, color: "rgba(255,255,255,0.45)" }}>
                  <span>🔗 {link.clickCount} cliques</span>
                  <span>✅ {link.convertedCount} conversões</span>
                  <span>⏳ R$ {(link.wallet?.pendingBalance || 0).toFixed(2)} pendente</span>
                </div>

                {/* Link URL */}
                <div style={{
                  marginTop: 10, padding: "8px 10px", borderRadius: 7,
                  background: "rgba(168,85,247,0.08)", border: "1px solid rgba(168,85,247,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8
                }}>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {`${baseUrl}/ref/${link.code}`}
                  </span>
                  <button
                    onClick={() => navigator.clipboard.writeText(`${baseUrl}/ref/${link.code}`)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#a855f7", padding: 0, flexShrink: 0 }}
                  >
                    <Copy size={13} />
                  </button>
                </div>
              </div>

              {/* Recent transactions */}
              {link.transactions?.length > 0 && (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "10px 16px 14px" }}>
                  <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Últimas indicações
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {link.transactions.slice(0, 3).map((tx: any) => (
                      <TransactionRow key={tx.id} tx={tx} onConfirm={handleConfirm} onCancel={handleCancel} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Withdrawals Tab ── */}
      {activeTab === "withdrawals" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {allWithdrawals.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 20px", color: "rgba(255,255,255,0.35)" }}>
              <Banknote size={36} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p style={{ margin: 0 }}>Nenhum saque pendente</p>
            </div>
          ) : allWithdrawals.map((w: any) => (
            <div key={w.id} style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(245,158,11,0.2)",
              borderRadius: 12,
              padding: "16px 18px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: "#fff" }}>{w.referrerName}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.45)" }}>Pix: {w.pixKey}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#f59e0b" }}>
                    R$ {w.amount.toFixed(2)}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.4)" }}>
                    {new Date(w.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => handleProcessWithdrawal(w.id, "PAID")}
                  style={{
                    flex: 1, padding: "9px 0", borderRadius: 8, border: "none",
                    background: "rgba(16,185,129,0.2)", color: "#10b981", fontWeight: 700,
                    fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6
                  }}
                >
                  <Check size={15} /> Marcar como Pago
                </button>
                <button
                  onClick={() => handleProcessWithdrawal(w.id, "REJECTED")}
                  style={{
                    flex: 1, padding: "9px 0", borderRadius: 8, border: "none",
                    background: "rgba(239,68,68,0.15)", color: "#ef4444", fontWeight: 700,
                    fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6
                  }}
                >
                  <X size={15} /> Rejeitar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── PIN Modal ── */}
      {actionTarget && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 999,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 24
        }}>
          <div style={{
            width: "100%", maxWidth: 360,
            background: "#1a1a2e",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 16,
            padding: 24
          }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{
                width: 52, height: 52, borderRadius: 14, margin: "0 auto 14px",
                background: actionTarget.type === "confirm" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Shield size={24} color={actionTarget.type === "confirm" ? "#10b981" : "#ef4444"} />
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 800, color: "#fff" }}>
                {actionTarget.type === "confirm" ? "Confirmar Serviço Realizado" : "Cancelar Indicação"}
              </h3>
              <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
                {actionTarget.type === "confirm"
                  ? "Digite seu PIN para confirmar que o serviço foi realizado e liberar a recompensa"
                  : "Digite seu PIN para cancelar e remover a recompensa pendente"}
              </p>
            </div>

            <input
              type="password"
              maxLength={6}
              value={actionPin}
              onChange={e => setActionPin(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
              autoFocus
              style={{
                width: "100%", padding: "14px 16px", borderRadius: 10, boxSizing: "border-box",
                background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)",
                color: "#fff", fontSize: 24, fontWeight: 700, letterSpacing: "0.4em",
                textAlign: "center", marginBottom: 12
              }}
            />

            {actionError && (
              <p style={{ textAlign: "center", color: "#ef4444", fontSize: 13, margin: "0 0 10px" }}>
                ⚠️ {actionError}
              </p>
            )}

            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => { setActionTarget(null); setActionError(""); }}
                style={{
                  flex: 1, padding: "11px 0", borderRadius: 9, border: "1px solid rgba(255,255,255,0.1)",
                  background: "transparent", color: "rgba(255,255,255,0.6)", fontWeight: 600, fontSize: 14, cursor: "pointer"
                }}
              >
                Cancelar
              </button>
              <button
                onClick={submitAction}
                disabled={processingAction || actionPin.length < 4}
                style={{
                  flex: 2, padding: "11px 0", borderRadius: 9, border: "none",
                  background: actionTarget.type === "confirm"
                    ? "linear-gradient(135deg, #10b981, #059669)"
                    : "linear-gradient(135deg, #ef4444, #dc2626)",
                  color: "#fff", fontWeight: 800, fontSize: 14, cursor: "pointer",
                  opacity: (processingAction || actionPin.length < 4) ? 0.5 : 1
                }}
              >
                {processingAction ? "Processando..." : actionTarget.type === "confirm" ? "✓ Confirmar" : "✕ Cancelar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success toast */}
      {actionSuccess && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: "rgba(16,185,129,0.95)", color: "#fff",
          padding: "12px 22px", borderRadius: 10, fontSize: 14, fontWeight: 600,
          boxShadow: "0 8px 30px rgba(0,0,0,0.4)", zIndex: 1000,
          display: "flex", alignItems: "center", gap: 8
        }}>
          <CheckCircle size={18} /> {actionSuccess}
        </div>
      )}
    </div>
  );
}
