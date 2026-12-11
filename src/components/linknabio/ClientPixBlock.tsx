"use client";
import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { QrCode, Copy, Check, X, DollarSign, User } from "lucide-react";

/**
 * Generates a valid EMV BR Code (Pix Copy-and-Paste payload).
 * Reference: https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II-ManualdePadroesparaIniciacaodoPix.pdf
 */
function buildPixPayload({
  pixKeyType,
  pixKey,
  merchantName,
  merchantCity,
  amount,
  description,
}: {
  pixKeyType: string;
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount?: number;
  description?: string;
}): string {
  function tlv(id: string, value: string): string {
    const len = value.length.toString().padStart(2, "0");
    return `${id}${len}${value}`;
  }

  // Merchant Account Information (ID 26)
  const gui = tlv("00", "br.gov.bcb.pix");
  const key = tlv("01", pixKey);
  let merchantAcctInfo = gui + key;
  if (description) {
    merchantAcctInfo += tlv("02", description.slice(0, 25));
  }

  let payload = "";
  payload += tlv("00", "01"); // Payload Format Indicator
  payload += tlv("26", merchantAcctInfo); // Merchant Account Information
  payload += tlv("52", "0000"); // Merchant Category Code
  payload += tlv("53", "986"); // Transaction Currency (BRL)

  if (amount && amount > 0) {
    payload += tlv("54", amount.toFixed(2)); // Transaction Amount
  }

  payload += tlv("58", "BR"); // Country Code
  payload += tlv("59", merchantName.slice(0, 25).toUpperCase()); // Merchant Name
  payload += tlv("60", (merchantCity || "SAO PAULO").slice(0, 15).toUpperCase()); // Merchant City
  payload += tlv("62", tlv("05", "***")); // Additional Data Field (txid)

  // CRC placeholder — ID 63, length 04
  payload += "6304";

  // Compute CRC-16 CCITT (0xFFFF)
  const crc = computeCRC16(payload);
  payload += crc;

  return payload;
}

function computeCRC16(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
    }
    crc &= 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function ClientPixBlock({ pixType, pixKey, color, textColor }: any) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [payerName, setPayerName] = useState("");
  const [amount, setAmount] = useState("");
  const [generated, setGenerated] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(pixKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const parsedAmount = useMemo(() => {
    const val = parseFloat(amount.replace(",", "."));
    return isNaN(val) || val <= 0 ? 0 : val;
  }, [amount]);

  const pixPayload = useMemo(() => {
    if (!generated) return "";
    return buildPixPayload({
      pixKeyType: pixType,
      pixKey,
      merchantName: payerName || "PAGAMENTO PIX",
      merchantCity: "SAO PAULO",
      amount: parsedAmount > 0 ? parsedAmount : undefined,
      description: payerName ? payerName.slice(0, 25) : undefined,
    });
  }, [generated, pixType, pixKey, payerName, parsedAmount]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setGenerated(true);
  };

  const handleCopyPayload = () => {
    if (!pixPayload) return;
    navigator.clipboard.writeText(pixPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setShowModal(false);
    setGenerated(false);
    setPayerName("");
    setAmount("");
  };

  const formatCurrency = (value: string) => {
    // Allow only digits and comma/dot for decimal
    const cleaned = value.replace(/[^0-9.,]/g, "");
    return cleaned;
  };

  return (
    <>
      <div className="w-full mt-4" style={{ padding: "0 20px" }}>
        <div
          className="w-full flex flex-col items-center gap-4 px-5 py-5 rounded-3xl relative overflow-hidden"
          style={{ backgroundColor: color + "15", border: `1px solid ${color}33` }}
        >
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5" style={{ color }} />
            <h3 style={{ fontSize: "0.9375em", fontWeight: 800, color: textColor }}>Pix ({pixType})</h3>
          </div>

          {/* Botão principal — Pagar com Pix */}
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowModal(true); }}
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm transition-all active:scale-95"
            style={{
              backgroundColor: color,
              color: "#ffffff",
              boxShadow: `0 4px 15px ${color}44`,
              border: "none",
              cursor: "pointer",
            }}
          >
            <QrCode className="w-4 h-4" />
            Pagar com Pix
          </button>

          {/* Botão secundário — Copiar chave */}
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95"
            style={{
              backgroundColor: copied ? "#10b981" : color + "22",
              color: copied ? "#ffffff" : textColor,
              border: `1px solid ${copied ? "#10b981" : color + "33"}`,
              cursor: "pointer",
            }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Chave copiada!" : "Copiar Chave Pix"}
          </button>
        </div>
      </div>

      {/* Modal de Pagamento Pix */}
      {showModal && mounted && createPortal(
        <div
          className="fixed inset-0 z-[999999] flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
          onClick={handleClose}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            style={{ maxHeight: "90vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ backgroundColor: color + "10", borderBottom: `1px solid ${color}22` }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: color + "22" }}
                >
                  <QrCode className="w-4 h-4" style={{ color }} />
                </div>
                <span style={{ fontWeight: 700, fontSize: "0.9375em", color: "#18181b" }}>
                  Pagar com Pix
                </span>
              </div>
              <button
                onClick={handleClose}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                style={{ backgroundColor: "#f4f4f5", border: "none", cursor: "pointer" }}
              >
                <X className="w-4 h-4" style={{ color: "#71717a" }} />
              </button>
            </div>

            {/* Content */}
            <div className="px-5 py-5" style={{ overflowY: "auto", maxHeight: "calc(90vh - 60px)" }}>
              {!generated ? (
                <form onSubmit={handleGenerate} className="space-y-4">
                  <p style={{ fontSize: "0.8125em", color: "#71717a", lineHeight: 1.5 }}>
                    Preencha as informações abaixo para gerar o QR Code do Pix.
                  </p>

                  {/* Nome */}
                  <div>
                    <label
                      htmlFor="pix-payer-name"
                      style={{ display: "block", fontSize: "0.75em", fontWeight: 700, color: "#52525b", marginBottom: 6 }}
                    >
                      Seu nome
                    </label>
                    <div style={{ position: "relative" }}>
                      <User
                        className="w-4 h-4"
                        style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#a1a1aa" }}
                      />
                      <input
                        id="pix-payer-name"
                        type="text"
                        value={payerName}
                        onChange={(e) => setPayerName(e.target.value)}
                        placeholder="Digite seu nome"
                        required
                        style={{
                          width: "100%",
                          padding: "12px 12px 12px 36px",
                          borderRadius: 12,
                          border: "1px solid #e4e4e7",
                          fontSize: 14,
                          color: "#18181b",
                          outline: "none",
                          backgroundColor: "#fafafa",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  </div>

                  {/* Valor */}
                  <div>
                    <label
                      htmlFor="pix-amount"
                      style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#52525b", marginBottom: 6 }}
                    >
                      Valor (R$)
                    </label>
                    <div style={{ position: "relative" }}>
                      <DollarSign
                        className="w-4 h-4"
                        style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#a1a1aa" }}
                      />
                      <input
                        id="pix-amount"
                        type="text"
                        inputMode="decimal"
                        value={amount}
                        onChange={(e) => setAmount(formatCurrency(e.target.value))}
                        placeholder="0,00"
                        required
                        style={{
                          width: "100%",
                          padding: "12px 12px 12px 36px",
                          borderRadius: 12,
                          border: "1px solid #e4e4e7",
                          fontSize: 14,
                          color: "#18181b",
                          outline: "none",
                          backgroundColor: "#fafafa",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  </div>

                  {/* Botão gerar */}
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all active:scale-95"
                    style={{
                      backgroundColor: color,
                      color: "#ffffff",
                      boxShadow: `0 4px 15px ${color}44`,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 14,
                    }}
                  >
                    <QrCode className="w-4 h-4" />
                    Gerar QR Code
                  </button>
                </form>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  {/* Info do pagamento */}
                  <div
                    className="w-full rounded-xl px-4 py-3"
                    style={{ backgroundColor: "#f4f4f5" }}
                  >
                    <div className="flex justify-between items-center" style={{ marginBottom: 4 }}>
                      <span style={{ fontSize: "0.75em", color: "#71717a" }}>Nome:</span>
                      <span style={{ fontSize: "0.8125em", fontWeight: 700, color: "#18181b" }}>{payerName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span style={{ fontSize: "0.75em", color: "#71717a" }}>Valor:</span>
                      <span style={{ fontSize: "1em", fontWeight: 800, color: color }}>
                        R$ {parsedAmount.toFixed(2).replace(".", ",")}
                      </span>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="bg-white p-3 rounded-2xl shadow-md" style={{ border: "1px solid #e4e4e7" }}>
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(pixPayload)}`}
                      alt="QR Code Pix"
                      className="rounded-xl"
                      style={{ width: 200, height: 200 }}
                    />
                  </div>

                  <p style={{ fontSize: "0.75em", color: "#71717a", textAlign: "center", lineHeight: 1.5 }}>
                    Aponte a câmera do seu banco para o QR Code acima ou copie o código Pix abaixo.
                  </p>

                  {/* Copiar payload */}
                  <button
                    onClick={handleCopyPayload}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all active:scale-95"
                    style={{
                      backgroundColor: copied ? "#10b981" : color,
                      color: "#ffffff",
                      boxShadow: `0 4px 15px ${copied ? "#10b98144" : color + "44"}`,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Código copiado!" : "Copiar Código Pix"}
                  </button>

                  {/* Voltar */}
                  <button
                    onClick={() => setGenerated(false)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs transition-all"
                    style={{
                      backgroundColor: "#f4f4f5",
                      color: "#71717a",
                      border: "1px solid #e4e4e7",
                      cursor: "pointer",
                    }}
                  >
                    Alterar dados
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
