"use client";
import React, { useState } from "react";
import { Wifi, Copy, Check } from "lucide-react";

export function ClientWifiBlock({ wifiName, wifiPassword, color, textColor }: any) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!wifiPassword) return;
    navigator.clipboard.writeText(wifiPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full mt-3" style={{ padding: "0 20px" }}>
      <button 
        onClick={handleCopy}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-3xl transition-all active:scale-[0.98] hover:opacity-95 text-left border-none"
        style={{ 
          backgroundColor: color, 
          boxShadow: `0 4px 15px ${color}44`,
          cursor: "pointer"
        }}
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" 
            style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
          >
            <Wifi className="w-5 h-5" style={{ color: textColor }} />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight" style={{ color: textColor, margin: 0 }}>Rede Wi-Fi</p>
            <p className="text-xs font-medium opacity-90 mt-0.5" style={{ color: textColor, margin: 0 }}>{wifiName}</p>
          </div>
        </div>
        
        {wifiPassword && (
          <div 
            className="flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0 transition-colors"
            style={{ 
              backgroundColor: copied ? "#10b981" : "rgba(255, 255, 255, 0.2)",
            }}
            title="Copiar senha"
          >
            {copied ? (
              <Check className="w-4 h-4 text-white" />
            ) : (
              <Copy className="w-4 h-4" style={{ color: textColor }} />
            )}
          </div>
        )}
      </button>
    </div>
  );
}
