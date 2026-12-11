"use client";

import React from "react";
import { FidelityAdminPanel } from "@/fidelidade/components/FidelityAdminPanel";

export function LoyaltyTab({ bioSiteId, onUpdate }: { bioSiteId: string; onUpdate?: (data: any) => void }) {
  return <FidelityAdminPanel bioSiteId={bioSiteId} onUpdate={onUpdate} />;
}
