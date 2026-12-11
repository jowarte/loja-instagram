"use client";

import React, { useState } from "react";
import { Share2 } from "lucide-react";
import { ShareBioModal } from "./ShareBioModal";

interface ClientShareButtonProps {
  siteName: string;
  slug: string;
  customDomain?: string | null;
  textColor?: string;
  bgColor?: string;
  primaryColor?: string;
}

export function ClientShareButton({
  siteName,
  slug,
  customDomain,
  textColor = "#ffffff",
  bgColor = "#000000",
  primaryColor = "#8b5cf6",
}: ClientShareButtonProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setModalOpen(true);
  };

  return (
    <>
      <button
        onClick={handleClick}
        title="Compartilhar este link"
        aria-label="Compartilhar este link"
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          zIndex: 40,
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: "rgba(0, 0, 0, 0.4)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
          transition: "transform 0.15s, background-color 0.15s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.06)";
          e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.4)";
        }}
      >
        <Share2 style={{ width: 18, height: 18 }} />
      </button>

      <ShareBioModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        siteName={siteName}
        slug={slug}
        customDomain={customDomain}
      />
    </>
  );
}
