"use client";

import { useEffect, useState } from "react";

type WatermarkSettings = { enabled: boolean; opacity: number; size: number };

export function BrandWatermark() {
  const [settings, setSettings] = useState<WatermarkSettings>({ enabled: true, opacity: 0.045, size: 460 });

  useEffect(() => {
    let active = true;
    fetch("/api/branding/watermark", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data) setSettings(data); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  if (!settings.enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "url('/brand/brian-tech-education-app-icon.svg')",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          backgroundSize: `min(${settings.size}px, 78vw)`,
          opacity: settings.opacity,
        }}
      />
    </div>
  );
}
