"use client";

import React, { useState, useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Copy, Check, Share2, QrCode, Download,
  ExternalLink, MessageCircle, Send, Globe, Mail, Sparkles
} from "lucide-react";

interface ShareBioModalProps {
  isOpen: boolean;
  onClose: () => void;
  siteName: string;
  slug: string;
  customDomain?: string | null;
  logoUrl?: string | null;
  isPublished?: boolean;
}

export function ShareBioModal({
  isOpen,
  onClose,
  siteName,
  slug,
  customDomain,
  logoUrl,
  isPublished = true,
}: ShareBioModalProps) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"link" | "qrcode">("link");
  const [downloadingQr, setDownloadingQr] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  if (!isOpen || !mounted) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "https://noeflow.com";
  const previewQuery = !isPublished ? "?preview=1" : "";
  const publicUrl = customDomain
    ? `https://${customDomain.replace(/^https?:\/\//, "")}${previewQuery}`
    : `${origin}/biosite/${slug}${previewQuery}`;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(publicUrl)}`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(publicUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = publicUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error("Erro ao copiar link:", e);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: siteName || "Link na Bio",
          text: `Confira ${siteName || "meu mini-site"}:`,
          url: publicUrl,
        });
      } catch (err) {
        // User cancelled or share not supported
      }
    } else {
      handleCopy();
    }
  };

  const handleDownloadQr = async () => {
    try {
      setDownloadingQr(true);
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `qrcode-${slug}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      window.open(qrCodeUrl, "_blank");
    } finally {
      setDownloadingQr(false);
    }
  };

  const shareChannels = [
    {
      id: "whatsapp",
      name: "WhatsApp",
      icon: MessageCircle,
      color: "bg-[#25D366] text-white hover:bg-[#20bd5a]",
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(`Olá! Confira o link de ${siteName}: ${publicUrl}`)}`,
    },
    {
      id: "telegram",
      name: "Telegram",
      icon: Send,
      color: "bg-[#229ED9] text-white hover:bg-[#1e8ec3]",
      url: `https://t.me/share/url?url=${encodeURIComponent(publicUrl)}&text=${encodeURIComponent(`Confira ${siteName}`)}`,
    },
    {
      id: "facebook",
      name: "Facebook",
      icon: Globe,
      color: "bg-[#1877F2] text-white hover:bg-[#166fe5]",
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicUrl)}`,
    },
    {
      id: "twitter",
      name: "X / Twitter",
      icon: Sparkles,
      color: "bg-black text-white hover:bg-zinc-800",
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Confira o link de ${siteName}`)}&url=${encodeURIComponent(publicUrl)}`,
    },
    {
      id: "email",
      name: "E-mail",
      icon: Mail,
      color: "bg-zinc-700 text-white hover:bg-zinc-600",
      url: `mailto:?subject=${encodeURIComponent(`Link de ${siteName}`)}&body=${encodeURIComponent(`Olá,\n\nConfira o link de ${siteName}:\n${publicUrl}`)}`,
    },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-zinc-200 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-100 flex items-center justify-center text-violet-600 shadow-sm flex-shrink-0">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-zinc-900 leading-tight">
                Compartilhar Link
              </h3>
              <p className="text-xs text-zinc-500 truncate max-w-[260px] sm:max-w-xs">
                {siteName || "Mini-site"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Preview Box */}
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center font-black text-lg shadow-sm flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt="" className="w-full h-full object-cover rounded-xl" />
              ) : (
                siteName?.[0]?.toUpperCase() || "B"
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-zinc-900 truncate">{siteName}</p>
              <p className="text-xs text-zinc-400 truncate">{publicUrl}</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-zinc-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("link")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === "link"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700"
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              Compartilhar
            </button>
            <button
              onClick={() => setActiveTab("qrcode")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === "qrcode"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              QR Code
            </button>
          </div>

          {activeTab === "link" ? (
            <div className="space-y-4">
              {/* Copy URL Box */}
              <div>
                <label className="block text-xs font-bold text-zinc-600 mb-1.5">
                  Link direto
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-600 truncate font-mono select-all">
                    {publicUrl}
                  </div>
                  <button
                    onClick={handleCopy}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 ${
                      copied
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-violet-600 hover:bg-violet-700 text-white shadow-sm"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Share Channels */}
              <div>
                <label className="block text-xs font-bold text-zinc-600 mb-2">
                  Enviar via
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {shareChannels.map((channel) => (
                    <a
                      key={channel.id}
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold transition-all ${channel.color}`}
                    >
                      <channel.icon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{channel.name}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Native Web Share */}
              {canNativeShare && (
                <button
                  onClick={handleNativeShare}
                  className="w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Share2 className="w-4 h-4 text-zinc-600" />
                  Mais opções de compartilhamento...
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-4 py-2">
              <div className="p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm">
                <img
                  src={qrCodeUrl}
                  alt="QR Code"
                  className="w-48 h-48 rounded-lg"
                  loading="lazy"
                />
              </div>
              <p className="text-xs text-zinc-500 text-center max-w-xs">
                Aponte a câmera do celular para abrir o mini-site ou baixe a imagem para imprimir.
              </p>

              <div className="flex items-center gap-3 w-full max-w-xs">
                <button
                  onClick={handleDownloadQr}
                  disabled={downloadingQr}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  {downloadingQr ? "Baixando..." : "Baixar QR Code"}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
