"use client";

import React from "react";
import { NailType } from "@/app/nail-art/page";

interface StylePaletteProps {
  currentNailType: NailType;
  setCurrentNailType: (type: NailType) => void;
  currentColor: string;
  setCurrentColor: (color: string) => void;
  onSelectDecal: (decalType: string, svgPath: string) => void;
}

const PRESET_COLORS = [
  "#FF6B6B", "#FF8E53", "#FFD200", "#4E65FF", "#92EFFD", "#B5179E",
  "#7209B7", "#F72585", "#4CC9F0", "#10B981", "#EC4899", "#FFFFFF"
];

const DECALS = [
  { name: "Estrela", type: "star", path: "M 0,-10 L 3,-3 L 10,-3 L 5,2 L 7,9 L 0,5 L -7,9 L -5,2 L -10,-3 L -3,-3 Z", color: "#FFD700" },
  { name: "Coração", type: "heart", path: "M 0, -4 C -2, -8, -8, -8, -8, -3 C -8, 2, -2, 5, 0, 9 C 2, 5, 8, 2, 8, -3 C 8, -8, 2, -8, 0, -4 Z", color: "#FF69B4" },
  { name: "Flor", type: "flower", path: "M 0,-5 C 2,-9 6,-9 6,-5 C 6,-1 2,-1 0,-5 M 5,0 C 9,2 9,6 5,6 C 1,6 1,2 5,0 M 0,5 C -2,9 -6,9 -6,5 C -6,1 -2,1 0,5 M -5,0 C -9,-2 -9,-6 -5,-6 C -1,-6 -1,-2 -5,0 Z", color: "#DDA0DD" },
  { name: "Brilho", type: "sparkle", path: "M 0,-8 Q 0,0 8,0 Q 0,0 0,8 Q 0,0 -8,0 Q 0,0 0,-8 Z", color: "#87CEFA" },
  { name: "Lua", type: "moon", path: "M -2,-8 A 8,8 0 1,0 6,6 A 6,6 0 1,1 -2,-8 Z", color: "#FFD700" },
  { name: "Cereja", type: "cherry", path: "M -3,0 C -7,-2 -7,5 -3,5 C 1,5 1,-2 -3,0 M 3,2 C -1,0 -1,7 3,7 C 7,7 7,0 3,2 M -3,0 C -2,-5 0,-8 5,-8 M 3,2 C 2,-2 3,-6 5,-8", stroke: "#228B22", color: "#DC143C" }
];

export default function StylePalette({
  currentNailType,
  setCurrentNailType,
  currentColor,
  setCurrentColor,
  onSelectDecal,
}: StylePaletteProps) {
  return (
    <div className="bg-[#fff9eb] border-4 border-[#a24e93] rounded-[32px] p-6 shadow-[8px_8px_0px_#a24e93] flex flex-col gap-8 relative overflow-hidden">
      {/* Estrelas decorativas */}
      <div className="absolute top-2 left-2 text-[#fcd34d] text-xl">✨</div>
      <div className="absolute bottom-4 right-4 text-[#fcd34d] text-2xl">✨</div>

      {/* CHOOSE TYPE */}
      <div className="relative">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#ff6b9e] border-4 border-white text-white font-extrabold px-6 py-1 rounded-full shadow-md z-10 whitespace-nowrap tracking-widest text-sm">
          CHOOSE TYPE
        </div>
        
        <div className="bg-white border-2 border-[#e2d5ec] rounded-2xl p-4 flex justify-between gap-3 pt-6 relative shadow-inner">
          {(["gel", "regular", "acrylic"] as NailType[]).map((type) => (
            <button
              key={type}
              onClick={() => setCurrentNailType(type)}
              className={`flex-1 flex flex-col items-center justify-center gap-2 p-2 rounded-xl transition-all border-4 ${
                currentNailType === type
                  ? "bg-[#cbf4ff] border-[#4bbce9] shadow-inner"
                  : "bg-[#e8faff] border-[#bce8f5] hover:bg-[#cbf4ff] hover:-translate-y-1 shadow-[0_4px_0_#bce8f5]"
              }`}
            >
              <div className="w-10 h-12 bg-contain bg-center bg-no-repeat drop-shadow-md flex items-end justify-center text-2xl pb-1">
                {type === "gel" ? "💅" : type === "regular" ? "🧪" : "🖌️"}
              </div>
              <span className="font-extrabold text-[#4a5568] text-xs capitalize">{type}</span>
            </button>
          ))}
        </div>
      </div>

      {/* STYLE PALETTE */}
      <div className="relative">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#ff6b9e] border-4 border-white text-white font-extrabold px-6 py-1 rounded-full shadow-md z-10 whitespace-nowrap tracking-widest text-sm">
          STYLE PALETTE
        </div>
        
        <div className="bg-white border-2 border-[#e2d5ec] rounded-2xl p-4 pt-6 shadow-inner flex flex-col gap-4">
          <div className="text-center font-bold text-[#8f7a9d] text-xs uppercase mb-1">Colors</div>
          
          {/* Esmaltes (Frascos) */}
          <div className="flex justify-center flex-wrap gap-2">
             {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setCurrentColor(color)}
                  className={`w-8 h-12 rounded-t-xl rounded-b-md relative transition-transform ${currentColor === color ? '-translate-y-2 scale-110 drop-shadow-xl z-10' : 'hover:-translate-y-1 drop-shadow-md'} `}
                  style={{ backgroundColor: color, border: '2px solid rgba(0,0,0,0.1)' }}
                >
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-4 h-5 bg-[#333] rounded-t-sm" />
                  {currentColor === color && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs">✨</div>
                  )}
                  {/* Brilho do vidro */}
                  <div className="absolute top-1 left-1 w-2 h-6 bg-white/40 rounded-full" />
                </button>
             ))}
          </div>
        </div>
      </div>

      {/* NAIL ART DECALS */}
      <div className="relative mt-2">
        <div className="text-center font-bold text-[#8f7a9d] text-xs uppercase mb-2">Nail Art Decals</div>
        
        <div className="bg-[#ffe4d6] border-2 border-[#f7c0a1] rounded-2xl p-4 grid grid-cols-4 gap-3 shadow-inner">
          {DECALS.map((decal, i) => (
            <button
              key={i}
              onClick={() => onSelectDecal(decal.type, decal.path)}
              className="aspect-square bg-[#fff4ec] border-2 border-[#f5d0b5] rounded-xl flex items-center justify-center hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-sm"
            >
              <svg className="w-8 h-8 drop-shadow-sm" viewBox="-12 -12 24 24">
                <path d={decal.path} fill={decal.color} stroke={decal.stroke || "rgba(0,0,0,0.1)"} strokeWidth="1" />
              </svg>
            </button>
          ))}
          {/* Fillers to look like a full grid */}
          {[...Array(6)].map((_, i) => (
            <div key={`filler-${i}`} className="aspect-square bg-[#fff4ec]/50 border-2 border-[#f5d0b5]/50 rounded-xl" />
          ))}
        </div>
      </div>

    </div>
  );
}
