/**
 * Safe helper to produce RGBA colors from hex, rgb, or named colors.
 * Can be safely imported and run in both Server and Client Components.
 */
export function safeRgba(colorStr?: string | null, alpha = 0.15, fallback = "#8b5cf6"): string {
  if (!colorStr || colorStr === "padrão") colorStr = fallback;
  const c = colorStr.trim();

  // Hex color (#rgb or #rrggbb)
  if (c.startsWith("#")) {
    let hex = c.replace("#", "");
    if (hex.length === 3) {
      hex = hex.split("").map((ch) => ch + ch).join("");
    }
    if (hex.length === 6) {
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }

  // If already rgba or other format
  return c;
}
