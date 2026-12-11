"use client";

import React, { useState, useEffect } from "react";
import { BookingModal } from "./BookingModal";

interface ClientBookingButtonProps {
  btn: any;
  site: any;
  services: any[];
  professionals: any[];
  Icon?: React.ElementType; // Deprecated, use children instead
  color: string;
  txtColor?: string;
  isIconOnly?: boolean;
  children?: React.ReactNode;
  autoOpen?: boolean;
  isLeadInterception?: boolean;
  onLeadClick?: () => void;
}

export function ClientBookingButton({
  btn,
  site,
  services,
  professionals,
  Icon,
  color,
  txtColor,
  isIconOnly,
  children,
  autoOpen,
  isLeadInterception,
  onLeadClick,
}: ClientBookingButtonProps) {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (autoOpen) {
      if (isLeadInterception && onLeadClick) {
        onLeadClick();
      } else {
        setModalOpen(true);
      }
    }
  }, [autoOpen, isLeadInterception, onLeadClick]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isLeadInterception && onLeadClick) {
      onLeadClick();
    } else {
      setModalOpen(true);
    }
  };

  if (isIconOnly) {
    return (
      <>
        <button
          onClick={handleClick}
          title={btn.label}
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            backgroundColor: color + "22",
            border: `1px solid ${color}44`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "transform 0.15s, opacity 0.15s",
          }}
        >
          {children || (Icon && <Icon style={{ width: 22, height: 22, color }} />)}
        </button>
        <BookingModal 
          isOpen={modalOpen} 
          onClose={() => setModalOpen(false)} 
          site={site} 
          services={services} 
          professionals={professionals} 
        />
      </>
    );
  }

  return (
    <>
      <button
        onClick={handleClick}
        className={btn.pulse ? "btn-pulse" : ""}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "14px 20px",
          borderRadius: 20,
          backgroundColor: color,
          cursor: "pointer",
          border: "none",
          boxShadow: `0 4px 20px ${color}44`,
          transition: "transform 0.15s, opacity 0.15s",
        }}
      >
        {children || (
          <>
            {Icon && <Icon style={{ width: 20, height: 20, color: txtColor || "#ffffff", flexShrink: 0 }} />}
            <span style={{ fontWeight: 700, fontSize: "0.9375em", color: txtColor || "#ffffff", flex: 1, textAlign: "left" }}>
              {btn.label}
            </span>
          </>
        )}
      </button>
      <BookingModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        site={site} 
        services={services} 
        professionals={professionals} 
      />
    </>
  );
}
