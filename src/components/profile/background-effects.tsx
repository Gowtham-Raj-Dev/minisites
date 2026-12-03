"use client";

import { motion } from "framer-motion";
import { getTheme } from "@/lib/themes";

export function BackgroundEffects({
  themeId,
  style,
  accentColor,
}: {
  themeId: string;
  style?: "solid" | "bubbles" | "dots" | "waves";
  accentColor?: string;
}) {
  if (!style || style === "solid") return null;

  const theme = getTheme(themeId);
  const color = accentColor || theme.accent;

  if (style === "dots") {
    return (
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(${color} 2.2px, transparent 2.2px)`,
          backgroundSize: "24px 24px",
          opacity: 0.3,
        }}
      />
    );
  }

  if (style === "waves") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Top wave */}
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="absolute left-0 top-0 h-[34%] w-full rotate-180"
        >
          <path
            fill={color}
            fillOpacity="0.16"
            d="M0,128L60,112C120,96,240,64,360,80C480,96,600,160,720,165.3C840,171,960,117,1080,101.3C1200,85,1320,107,1380,117.3L1440,128L1440,240L0,240Z"
          />
          <path
            fill={color}
            fillOpacity="0.10"
            d="M0,176L80,165.3C160,155,320,133,480,138.7C640,144,800,176,960,181.3C1120,187,1280,165,1360,154.7L1440,144L1440,240L0,240Z"
          />
        </svg>
        {/* Bottom wave */}
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[48%] w-full"
        >
          <path
            fill={color}
            fillOpacity="0.24"
            d="M0,160L48,144C96,128,192,96,288,106.7C384,117,480,171,576,165.3C672,160,768,96,864,85.3C960,75,1056,117,1152,133.3C1248,149,1344,139,1392,133.3L1440,128L1440,320L0,320Z"
          />
          <path
            fill={color}
            fillOpacity="0.14"
            d="M0,224L48,213.3C96,203,192,181,288,186.7C384,192,480,224,576,234.7C672,245,768,235,864,208C960,181,1056,139,1152,133.3C1248,128,1344,160,1392,176L1440,192L1440,320L0,320Z"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -left-[18%] top-[5%] h-[50vw] max-h-[480px] w-[50vw] max-w-[480px] rounded-full blur-[80px]"
        style={{ background: color, opacity: 0.34 }}
        animate={{
          x: [0, 36, 0],
          y: [0, 44, 0],
          scale: [1, 1.08, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute -right-[15%] top-[35%] h-[44vw] max-h-[400px] w-[44vw] max-w-[400px] rounded-full blur-[70px]"
        style={{ background: color, opacity: 0.24 }}
        animate={{
          x: [0, -28, 0],
          y: [0, -52, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      <motion.div
        className="absolute -bottom-[10%] left-[20%] h-[55vw] max-h-[540px] w-[55vw] max-w-[540px] rounded-full blur-[90px]"
        style={{ background: color, opacity: 0.26 }}
        animate={{
          x: [0, 40, 0],
          y: [0, -24, 0],
          scale: [1, 1.05, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
    </div>
  );
}
