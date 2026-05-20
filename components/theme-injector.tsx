import React from "react";

interface TenantBrandProps {
  primaryHex: string;
  radiusDecimal: number; // e.g. 0.5 for 0.5rem
  children: React.ReactNode;
}

// Calculates contrast foreground color (dark or light) based on primary hex luminance
function getContrastColor(hex: string): string {
  let cleanHex = hex.trim().replace("#", "");
  
  // Expand shorthand hex (e.g. "3bf" to "33bbff")
  if (cleanHex.length === 3) {
    cleanHex = cleanHex[0] + cleanHex[0] + cleanHex[1] + cleanHex[1] + cleanHex[2] + cleanHex[2];
  }
  
  if (cleanHex.length !== 6) {
    return "hsl(240 5.9% 10%)"; // Standard fallback dark-theme primary-foreground
  }

  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);

  // Standard relative luminance formula
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;

  const rS = rNorm <= 0.03928 ? rNorm / 12.92 : Math.pow((rNorm + 0.055) / 1.055, 2.4);
  const gS = gNorm <= 0.03928 ? gNorm / 12.92 : Math.pow((gNorm + 0.055) / 1.055, 2.4);
  const bS = bNorm <= 0.03928 ? bNorm / 12.92 : Math.pow((bNorm + 0.055) / 1.055, 2.4);

  const luminance = 0.2126 * rS + 0.7152 * gS + 0.0722 * bS;

  // Use dark text for light background, and light text for dark background
  return luminance > 0.45 ? "hsl(240 5.9% 10%)" : "hsl(0 0% 98%)";
}

export function ThemeInjector({ primaryHex, radiusDecimal, children }: TenantBrandProps) {
  const primaryForeground = getContrastColor(primaryHex);

  const whiteLabelStyles = {
    "--primary": primaryHex,
    "--primary-foreground": primaryForeground,
    "--radius": `${radiusDecimal}rem`,
  } as React.CSSProperties;

  return (
    <div style={whiteLabelStyles} className="min-h-screen bg-background text-foreground">
      {children}
    </div>
  );
}