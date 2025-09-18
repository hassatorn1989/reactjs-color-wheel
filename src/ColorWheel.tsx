import React, { useMemo, useRef, useState, useCallback } from "react";

/** ===== Types ===== */
type RGB = { r: number; g: number; b: number };
type HSV = { h: number; s: number; v: number };
type HarmonyMode = "Single" | "Analogous" | "Complementary" | "Triadic" | "Split" | "Manga" | "Tetradic";

/** ===== Utils ===== */
function clamp360(h: number) {
  h %= 360;
  return h < 0 ? h + 360 : h;
}
function hsvToRgb({ h, s, v }: HSV): RGB {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let rp = 0, gp = 0, bp = 0;
  if (0 <= h && h < 60) [rp, gp, bp] = [c, x, 0];
  else if (60 <= h && h < 120) [rp, gp, bp] = [x, c, 0];
  else if (120 <= h && h < 180) [rp, gp, bp] = [0, c, x];
  else if (180 <= h && h < 240) [rp, gp, bp] = [0, x, c];
  else if (240 <= h && h < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}
function rgbToHex({ r, g, b }: RGB) {
  return (
    "#" +
    [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase()
  );
}

/** Harmony hue sets */
function harmonyHues(h: number, mode: HarmonyMode): number[] {
  switch (mode) {
    case "Single":         // just the base color
      return [h];
    case "Analogous":      // base ±30°
      return [h - 30, h, h + 30].map(clamp360);
    case "Complementary":  // 0°, +180°
      return [h, h + 180].map(clamp360);
    case "Triadic":        // 0°, +120°, +240°
      return [h, h + 120, h + 240].map(clamp360);
    case "Split":          // split complement: +150°, +210°
      return [h, h + 150, h + 210].map(clamp360);
    case "Manga":          // manga/anime inspired: base, warm accent, cool accent, highlight
      return [h, h + 45, h + 90, h + 270].map(clamp360);
    case "Tetradic":       // rectangular/square: 0°, +90°, +180°, +270°
      return [h, h + 90, h + 180, h + 270].map(clamp360);
  }
}

/** 12-color ring (every 30°) */
function twelveColors(s: number, v: number) {
  const out: { h: number; hex: string; hsv: HSV; rgb: RGB }[] = [];
  for (let i = 0; i < 12; i++) {
    const h = i * 30;
    const hsv = { h, s, v };
    const rgb = hsvToRgb(hsv);
    out.push({ h, hsv, rgb, hex: rgbToHex(rgb) });
  }
  return out;
}

/** ===== Component ===== */
export default function ColorWheel({
  size = 260,
  ringWidth = 40,
  onChange,
  initial = { h: 200, s: 0.8, v: 0.9 },
  defaultHarmony = "Single" as HarmonyMode,
  showHarmony = true,
  show12Colors = true,
}: {
  size?: number;
  ringWidth?: number;
  onChange?: (hex: string, hsv: HSV, rgb: RGB, harmonyColors?: { h: number; hsv: HSV; rgb: RGB; hex: string }[], harmonyMode?: HarmonyMode) => void;
  initial?: HSV;
  defaultHarmony?: HarmonyMode;
  showHarmony?: boolean;
  show12Colors?: boolean;
}) {
  const [hsv, setHSV] = useState<HSV>(initial);
  const [mode, setMode] = useState<HarmonyMode>(defaultHarmony);

  const rgb = useMemo(() => hsvToRgb(hsv), [hsv]);
  const hex = useMemo(() => rgbToHex(rgb), [rgb]);

  // geometry
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2;
  const innerR = outerR - ringWidth;
  const svSize = innerR * Math.SQRT1_2; // inscribed square
  const svLeft = cx - svSize / 2;
  const svTop = cy - svSize / 2;

  const containerRef = useRef<SVGSVGElement | null>(null);
  const dragging = useRef<null | "hue" | "sv">(null);

  const notify = useCallback(
    (next: HSV) => {
      const r = hsvToRgb(next);
      const hues = harmonyHues(next.h, mode);
      const harmonyColorsData = hues.map((hh) => {
        const cHSV = { h: hh, s: next.s, v: next.v };
        const cRGB = hsvToRgb(cHSV);
        return { h: hh, hsv: cHSV, rgb: cRGB, hex: rgbToHex(cRGB) };
      });
      onChange?.(rgbToHex(r), next, r, harmonyColorsData, mode);
    },
    [onChange, mode]
  );

  const pointFromEvent = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = containerRef.current!;
    const rect = svg.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const setHueFromPoint = useCallback(
    (px: number, py: number) => {
      const dx = px - cx;
      const dy = py - cy;
      let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (angle < 0) angle += 360;
      const next = { ...hsv, h: angle };
      setHSV(next);
      notify(next);
    },
    [cx, cy, hsv, notify]
  );

  const setSVFromPoint = useCallback(
    (px: number, py: number) => {
      const x = Math.min(Math.max(px, svLeft), svLeft + svSize);
      const y = Math.min(Math.max(py, svTop), svTop + svSize);
      const s = (x - svLeft) / svSize;
      const v = 1 - (y - svTop) / svSize;
      const next = { ...hsv, s, v };
      setHSV(next);
      notify(next);
    },
    [svLeft, svTop, svSize, hsv, notify]
  );

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const pt = pointFromEvent(e);
    const dist = Math.hypot(pt.x - cx, pt.y - cy);
    if (dist <= outerR && dist >= innerR) {
      dragging.current = "hue";
      setHueFromPoint(pt.x, pt.y);
    } else if (
      pt.x >= svLeft && pt.x <= svLeft + svSize &&
      pt.y >= svTop && pt.y <= svTop + svSize
    ) {
      dragging.current = "sv";
      setSVFromPoint(pt.x, pt.y);
    } else {
      dragging.current = null;
    }
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging.current) return;
    const pt = pointFromEvent(e);
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    dragging.current === "hue" ? setHueFromPoint(pt.x, pt.y) : setSVFromPoint(pt.x, pt.y);
  };
  const onPointerUp = () => { dragging.current = null; };

  /** Build hue ring segments (12 segments, 30° each) */
  const arcs = useMemo(() => {
    const segs: { d: string; color: string }[] = [];
    for (let i = 0; i < 12; i++) {
      const hue = i * 30;
      const startA = (hue * Math.PI) / 180;
      const endA = ((hue + 30) * Math.PI) / 180;
      const largeArc = 0; // 30° segments are always less than 180°
      
      const x1 = cx + innerR * Math.cos(startA);
      const y1 = cy + innerR * Math.sin(startA);
      const x2 = cx + innerR * Math.cos(endA);
      const y2 = cy + innerR * Math.sin(endA);
      const x3 = cx + outerR * Math.cos(startA);
      const y3 = cy + outerR * Math.sin(startA);
      const x4 = cx + outerR * Math.cos(endA);
      const y4 = cy + outerR * Math.sin(endA);
      
      const d = [
        `M ${x3} ${y3}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x4} ${y4}`,
        `L ${x2} ${y2}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 0 ${x1} ${y1}`,
        "Z",
      ].join(" ");
      
      // Generate the color for this hue segment
      const rgb = hsvToRgb({ h: hue, s: 1, v: 1 });
      const color = rgbToHex(rgb);
      
      segs.push({ d, color });
    }
    return segs;
  }, [cx, cy, innerR, outerR]);

  /** Markers */
  const hueMarker = useMemo(() => {
    const a = (hsv.h * Math.PI) / 180;
    const r = (innerR + outerR) / 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  }, [hsv.h, cx, cy, innerR, outerR]);
  const svMarker = useMemo(() => {
    return { x: svLeft + hsv.s * svSize, y: svTop + (1 - hsv.v) * svSize };
  }, [svLeft, svTop, svSize, hsv.s, hsv.v]);

  /** SV gradient base color depends on hue only */
  const hueHex = rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1 }));

  /** Harmony colors & ring markers */
  const harmony = useMemo(() => {
    const hues = harmonyHues(hsv.h, mode);
    return hues.map((hh) => {
      const cHSV = { h: hh, s: hsv.s, v: hsv.v };
      const cRGB = hsvToRgb(cHSV);
      return { h: hh, hsv: cHSV, rgb: cRGB, hex: rgbToHex(cRGB) };
    });
  }, [hsv.h, hsv.s, hsv.v, mode]);

  const harmonyRingMarkers = useMemo(() => {
    const r = (innerR + outerR) / 2;
    return harmony.map((c) => {
      const a = (c.h * Math.PI) / 180;
      return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), hex: c.hex };
    });
  }, [harmony, cx, cy, innerR, outerR]);

  /** 12-color swatches (every 30°) */
  const twelve = useMemo(() => twelveColors(hsv.s, hsv.v), [hsv.s, hsv.v]);

  return (
    <div style={{ userSelect: "none", width: size }}>
      {/* Controls */}
      {showHarmony && (
        <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
          {(["Single","Analogous","Complementary","Triadic","Split","Manga","Tetradic"] as HarmonyMode[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                // Notify with new harmony colors when mode changes
                const r = hsvToRgb(hsv);
                const hues = harmonyHues(hsv.h, m);
                const harmonyColorsData = hues.map((hh) => {
                  const cHSV = { h: hh, s: hsv.s, v: hsv.v };
                  const cRGB = hsvToRgb(cHSV);
                  return { h: hh, hsv: cHSV, rgb: cRGB, hex: rgbToHex(cRGB) };
                });
                onChange?.(rgbToHex(r), hsv, r, harmonyColorsData, m);
              }}
              style={{
                padding: "6px 10px",
                borderRadius: 8,
                border: "1px solid #ddd",
                background: mode === m ? "#eee" : "#fff",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      {/* Picker */}
      <svg
        ref={containerRef}
        width={size}
        height={size}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{ touchAction: "none", display: "block" }}
      >
        <defs>
          <linearGradient id="sv-x" x1={0} y1={0} x2={1} y2={0}>
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor={hueHex} />
          </linearGradient>
          <linearGradient id="sv-y" x1={0} y1={0} x2={0} y2={1}>
            <stop offset="0%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,1)" />
          </linearGradient>
        </defs>

        {/* Hue ring - 12 color segments */}
        {arcs.map(({ d, color }, i) => (
          <path 
            key={i} 
            d={d} 
            fill={color} 
            stroke="#ffffff" 
            strokeWidth={10}
            strokeOpacity={0.8}
          />
        ))}

        {/* Inner white disc */}
        <circle cx={cx} cy={cy} r={innerR - 1} fill="#fff" />

        {/* SV square */}
        <g>
          <rect x={svLeft} y={svTop} width={svSize} height={svSize} fill="url(#sv-x)" rx={6} ry={6} stroke="#ddd" />
          <rect x={svLeft} y={svTop} width={svSize} height={svSize} fill="url(#sv-y)" rx={6} ry={6} />
          {/* SV marker */}
          <g pointerEvents="none">
            <circle cx={svMarker.x} cy={svMarker.y} r={8} fill="none" stroke="#000" strokeOpacity={0.6} strokeWidth={2}/>
            <circle cx={svMarker.x} cy={svMarker.y} r={6} fill="none" stroke="#fff" strokeWidth={2}/>
          </g>
        </g>

        {/* Base hue marker */}
        <g pointerEvents="none">
          <circle cx={hueMarker.x} cy={hueMarker.y} r={7} fill="#fff" />
          <circle cx={hueMarker.x} cy={hueMarker.y} r={9} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={2}/>
        </g>

        {/* Harmony markers on ring */}
        {showHarmony && harmonyRingMarkers.map((m, idx) => (
          <g key={idx} pointerEvents="none">
            <circle cx={m.x} cy={m.y} r={6} fill={m.hex} stroke="#fff" strokeWidth={2}/>
            <circle cx={m.x} cy={m.y} r={8} fill="none" stroke="#000" strokeOpacity={0.15}/>
          </g>
        ))}
      </svg>

      {/* Readout */}
      <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ width: 20, height: 20, borderRadius: 4, border: "1px solid #ddd", background: hex }} />
        <code style={{ fontFamily: "monospace" }}>{hex}</code>
        <span style={{ color: "#666" }}>
          H:{Math.round(hsv.h)}° S:{Math.round(hsv.s * 100)}% V:{Math.round(hsv.v * 100)}%
        </span>
      </div>

      {/* Harmony swatches */}
      {showHarmony && (
        <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
          {harmony.map((c, i) => (
            <button
              key={i}
              onClick={() => {
                const next = { ...hsv, h: c.h };
                setHSV(next);
                notify(next);
              }}
              title={`${mode} • H:${Math.round(c.h)}° ${c.hex}`}
              style={{
                width: 44,
                height: 32,
                borderRadius: 8,
                border: "1px solid #ddd",
                background: c.hex,
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      )}

      {/* 12-color swatches (every 30°) */}
      {/* {show12Colors && (
        <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
          {twelve.map((c, i) => (
            <button
              key={i}
              onClick={() => {
                const next = { ...hsv, h: c.h };
                setHSV(next);
                notify(next);
              }}
              title={`H:${c.h}° • ${c.hex}`}
              style={{
                width: 36,
                height: 28,
                borderRadius: 6,
                border: "1px solid #ccc",
                background: c.hex,
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      )} */}
    </div>
  );
}
