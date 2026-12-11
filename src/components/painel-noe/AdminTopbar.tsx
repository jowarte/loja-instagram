"use client";

import React from "react";
import { Bell, UserCircle2 } from "lucide-react";

export function AdminTopbar() {
  return (
    <header className="h-20 bg-stone-50 border-b border-stone-200 flex items-center justify-end px-8 sticky top-0 z-30">
      <div className="flex items-center gap-4 bg-stone-600 text-white rounded-full pl-4 pr-2 py-2 shadow-sm">
        <div className="flex flex-col text-right pr-2">
          <span className="text-[10px] font-bold tracking-widest text-stone-300 uppercase leading-none">JOW</span>
        </div>
        <div className="flex items-center gap-2 bg-stone-500/50 rounded-full pl-2 pr-3 py-1 border border-stone-500">
          <UserCircle2 className="w-4 h-4 text-stone-300" />
          <span className="text-xs font-bold uppercase">Marcio Pal</span>
        </div>
        <button className="w-8 h-8 rounded-full border border-stone-500 flex items-center justify-center hover:bg-stone-500 transition-colors ml-2">
          <Bell className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
