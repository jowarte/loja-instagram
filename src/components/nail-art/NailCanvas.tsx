"use client";

import React, { useRef, useState } from "react";
import { NailState } from "@/app/nail-art/page";

interface NailCanvasProps {
  nails: Record<number, NailState>;
  selectedNailIndex: number;
  setSelectedNailIndex: (index: number) => void;
  currentColor: string;
  currentNailType: string;
}

// Coordenadas das unhas na mão vertical (Estilo Princesa / Jogo de Salão)
// Mão Direita: Polegar na esquerda, Mínimo na direita
const NAIL_CONFIGS = [
  { id: 0, label: "Mínimo", cx: 385, cy: 235, rx: 16, ry: 24, rotate: 20 },
  { id: 1, label: "Anelar", cx: 315, cy: 145, rx: 18, ry: 28, rotate: 8 },
  { id: 2, label: "Médio", cx: 245, cy: 125, rx: 19, ry: 30, rotate: 0 },
  { id: 3, label: "Indicador", cx: 175, cy: 155, rx: 18, ry: 28, rotate: -8 },
  { id: 4, label: "Polegar", cx: 80, cy: 295, rx: 22, ry: 30, rotate: -40 },
];

export default function NailCanvas({
  nails,
  selectedNailIndex,
  setSelectedNailIndex,
  currentColor,
  currentNailType,
}: NailCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [brushPos, setBrushPos] = useState<{ x: number; y: number } | null>(null);
  const [isPainting, setIsPainting] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    // Escala as coordenadas do mouse para o viewBox 500x500
    const scaleX = 500 / rect.width;
    const scaleY = 500 / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    setBrushPos({ x, y });
  };

  const handlePointerLeave = () => {
    setBrushPos(null);
    setIsPainting(false);
  };

  const getFilterForNailType = (type: string) => {
    if (type === "gel") return "url(#gel-glow)";
    if (type === "acrylic") return "url(#acrylic-texture)";
    return undefined;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[450px] aspect-square bg-gradient-to-b from-[#ffb6c1] via-[#ffe4e1] to-[#ff69b4] rounded-3xl border-4 border-white/40 overflow-hidden shadow-2xl"
    >
      {/* Background Decorativo Princesa */}
      <div className="absolute inset-0 pointer-events-none opacity-30">
         <div className="absolute top-10 left-10 text-4xl animate-pulse">✨</div>
         <div className="absolute top-20 right-20 text-2xl animate-pulse delay-75">❄️</div>
         <div className="absolute bottom-10 left-20 text-3xl animate-pulse delay-150">💖</div>
         <div className="absolute bottom-20 right-10 text-xl animate-pulse delay-300">✨</div>
      </div>

      <svg
        className="w-full h-full cursor-crosshair select-none relative z-10"
        viewBox="0 0 500 500"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={() => setIsPainting(true)}
        onPointerUp={() => setIsPainting(false)}
      >
        <defs>
          {/* Efeito Gel - Brilho */}
          <filter id="gel-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1" result="blur" />
            <feSpecularLighting in="blur" specularExponent={40} specularConstant={1.5} lightingColor="#ffffff" result="specular">
              <feDistantLight azimuth="225" elevation="60" />
            </feSpecularLighting>
            <feComposite in="SourceGraphic" in2="specular" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
          </filter>

          {/* Efeito Acrílico - Textura Leve */}
          <filter id="acrylic-texture" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={3} result="noise" />
            <feDiffuseLighting in="noise" lightingColor="#fff" surfaceScale={1} result="light">
              <feDistantLight azimuth="45" elevation="60" />
            </feDiffuseLighting>
            <feBlend mode="multiply" in="SourceGraphic" in2="light" />
          </filter>

          <linearGradient id="princess-skin" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffe0d2" />
            <stop offset="50%" stopColor="#fff1eb" />
            <stop offset="100%" stopColor="#ffd6c4" />
          </linearGradient>

          <filter id="hand-shadow" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="15" floodColor="#d87093" floodOpacity="0.4" />
          </filter>

          <linearGradient id="finger-shadow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d88b9e" stopOpacity="0.4" />
            <stop offset="30%" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="70%" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#d88b9e" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        <g id="hand-silhouette" filter="url(#hand-shadow)">
          {/* Pulso e Palma */}
          <path
            d="M 160,550
               C 160,400 130,350 110,340
               C 80,330 60,350 50,330
               C 40,310 50,280 80,260
               C 110,240 140,290 150,310
               C 160,260 160,180 165,155
               C 170,120 190,120 195,155
               C 200,220 205,280 215,300
               C 220,240 230,130 235,125
               C 245,95 265,95 270,125
               C 275,180 280,250 285,300
               C 290,250 300,150 305,145
               C 315,120 335,120 340,145
               C 345,200 350,250 355,300
               C 365,250 375,235 385,235
               C 400,235 410,255 400,280
               C 380,340 370,360 360,390
               C 350,450 350,550 350,550
               Z"
            fill="url(#princess-skin)"
            stroke="#eab6b6"
            strokeWidth="3"
          />

          {/* Sombra 3D nos dedos */}
          <path d="M 150,310 C 160,260 160,180 165,155 C 170,120 190,120 195,155 C 200,220 205,280 215,300" fill="none" stroke="url(#finger-shadow)" strokeWidth="18" />
          <path d="M 215,300 C 220,240 230,130 235,125 C 245,95 265,95 270,125 C 275,180 280,250 285,300" fill="none" stroke="url(#finger-shadow)" strokeWidth="22" />
          <path d="M 285,300 C 290,250 300,150 305,145 C 315,120 335,120 340,145 C 345,200 350,250 355,300" fill="none" stroke="url(#finger-shadow)" strokeWidth="20" />
          <path d="M 355,300 C 365,250 375,235 385,235 C 400,235 410,255 400,280" fill="none" stroke="url(#finger-shadow)" strokeWidth="16" />
          <path d="M 110,340 C 80,330 60,350 50,330 C 40,310 50,280 80,260" fill="none" stroke="url(#finger-shadow)" strokeWidth="20" />

          {/* Linhas fofas de articulação */}
          <g stroke="#eab6b6" strokeWidth="2" strokeLinecap="round" opacity="0.6">
            <path d="M 172,210 Q 180,215 188,210" />
            <path d="M 242,180 Q 250,185 258,180" />
            <path d="M 312,200 Q 320,205 328,200" />
            <path d="M 372,280 Q 378,285 384,280" />
          </g>
        </g>

        {/* Unhas Interativas */}
        {NAIL_CONFIGS.map((config) => {
          const state = nails[config.id];
          const isSelected = selectedNailIndex === config.id;

          return (
            <g
              key={config.id}
              onClick={() => setSelectedNailIndex(config.id)}
              className="cursor-pointer group"
            >
              {/* Contorno Selecionado / Hover */}
              <ellipse
                cx={config.cx}
                cy={config.cy}
                rx={config.rx + 5}
                ry={config.ry + 5}
                fill="none"
                stroke={isSelected ? "#fff" : "transparent"}
                strokeWidth="4"
                strokeDasharray="4"
                transform={`rotate(${config.rotate}, ${config.cx}, ${config.cy})`}
                className="group-hover:stroke-pink-200 transition-all duration-300"
              />

              {/* Corpo da Unha */}
              <ellipse
                cx={config.cx}
                cy={config.cy}
                rx={config.rx}
                ry={config.ry}
                fill={state.color || "#fffaf0"}
                stroke="#ffb6c1"
                strokeWidth="2"
                filter={getFilterForNailType(state.type)}
                transform={`rotate(${config.rotate}, ${config.cx}, ${config.cy})`}
                className="transition-all duration-300 drop-shadow-md"
              />

              {/* Reflexo Glossy Base (Sempre visível em jogos de princesa) */}
              <path
                d={`M ${config.cx - config.rx + 4} ${config.cy - config.ry + 8} Q ${config.cx} ${config.cy - config.ry + 2} ${config.cx + config.rx - 4} ${config.cy - config.ry + 8}`}
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.6"
                transform={`rotate(${config.rotate}, ${config.cx}, ${config.cy})`}
                className="pointer-events-none"
              />

              {/* Decalque Aplicado */}
              {state.decal && (
                <g
                  transform={`translate(${config.cx}, ${config.cy}) rotate(${config.rotate}) scale(${state.decal.scale * 1.5})`}
                >
                  <path
                    d={state.decal.svgPath}
                    fill={state.decal.color}
                    className="pointer-events-none drop-shadow-md"
                    transform="translate(-50, -50)"
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* Pincel Mágico que segue o cursor */}
        {brushPos && (
          <g transform={`translate(${brushPos.x}, ${brushPos.y})`} className="pointer-events-none z-50">
            {/* Varinha/Pincel Estilo Princesa */}
            <path d="M 0,0 L 25,-40" stroke="#fcd34d" strokeWidth="4" strokeLinecap="round" />
            <circle cx="25" cy="-40" r="5" fill="#fcd34d" />
            <circle cx="25" cy="-40" r="2" fill="#fff" />
            
            {/* Gotinha de cor */}
            <path d="M 0,0 Q -5,10 0,15 Q 5,10 0,0" fill={currentColor} filter="url(#gel-glow)" />
            
            {/* Partículas de brilho mágicas ao pintar */}
            {isPainting && (
              <g className="animate-spin-slow" style={{ transformOrigin: "0 0" }}>
                <path d="M -10,0 L 10,0 M 0,-10 L 0,10" stroke="#fff" strokeWidth="2" opacity="0.8" />
                <circle cx="-15" cy="-15" r="2" fill="#fff" opacity="0.6" />
                <circle cx="15" cy="15" r="3" fill={currentColor} />
                <circle cx="20" cy="-5" r="1.5" fill="#fff" />
              </g>
            )}
          </g>
        )}
      </svg>

      {/* Dica Flutuante Estilo Jogo */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full border-2 border-pink-300 shadow-lg pointer-events-none whitespace-nowrap">
        <p className="text-xs font-bold text-pink-500 tracking-wide">
          ✨ Toque nas unhas para pintar! ✨
        </p>
      </div>
    </div>
  );
}
