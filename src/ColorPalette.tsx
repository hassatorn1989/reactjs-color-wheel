import React, { useMemo } from "react";

type RGB = { r: number; g: number; b: number };
type HSV = { h: number; s: number; v: number };

interface ColorPaletteProps {
  selectedColor: string;
  selectedRGB: RGB;
  selectedHSV: HSV;
  harmonyColors?: { h: number; hsv: HSV; rgb: RGB; hex: string }[];
  harmonyMode?: string;
}

// Helper functions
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

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export default function ColorPalette({ 
  selectedColor, 
  selectedRGB, 
  selectedHSV,
  harmonyColors = [],
  harmonyMode = "None"
}: ColorPaletteProps) {
  
  // Generate 20 different palette variations based on harmony colors
  const palettes = useMemo(() => {
    if (!harmonyColors || harmonyColors.length === 0) {
      return [];
    }

    const variations = [];
    
    for (let i = 0; i < 20; i++) {
      const palette = [];
      const variationType = i % 5; // 5 different variation types
      const intensity = (i % 4) * 0.25 + 0.25; // Different intensity levels
      
      // Create variations based on different approaches
      switch (variationType) {
        case 0: // Saturation variations
          harmonyColors.forEach((color, index) => {
            const newS = clamp(color.hsv.s + (index - 1) * 0.2 * intensity, 0.1, 1);
            const newColor = hsvToRgb({ ...color.hsv, s: newS });
            palette.push(rgbToHex(newColor));
          });
          break;
          
        case 1: // Brightness/Value variations
          harmonyColors.forEach((color, index) => {
            const newV = clamp(color.hsv.v + (index - 1) * 0.15 * intensity, 0.2, 1);
            const newColor = hsvToRgb({ ...color.hsv, v: newV });
            palette.push(rgbToHex(newColor));
          });
          break;
          
        case 2: // Gradient transitions
          harmonyColors.forEach((color, index) => {
            const gradientStep = (i / 20) * 0.3;
            const newH = (color.h + gradientStep * 30) % 360;
            const newColor = hsvToRgb({ h: newH, s: color.hsv.s, v: color.hsv.v });
            palette.push(rgbToHex(newColor));
          });
          break;
          
        case 3: // Tint and Shade variations
          harmonyColors.forEach((color, index) => {
            if (index % 2 === 0) {
              // Tint (add white)
              const tintFactor = 0.2 + (i / 20) * 0.4;
              const newColor = {
                r: Math.round(color.rgb.r + (255 - color.rgb.r) * tintFactor),
                g: Math.round(color.rgb.g + (255 - color.rgb.g) * tintFactor),
                b: Math.round(color.rgb.b + (255 - color.rgb.b) * tintFactor)
              };
              palette.push(rgbToHex(newColor));
            } else {
              // Shade (add black)
              const shadeFactor = 1 - (0.2 + (i / 20) * 0.4);
              const newColor = {
                r: Math.round(color.rgb.r * shadeFactor),
                g: Math.round(color.rgb.g * shadeFactor),
                b: Math.round(color.rgb.b * shadeFactor)
              };
              palette.push(rgbToHex(newColor));
            }
          });
          break;
          
        case 4: // Intensity and warmth variations
          harmonyColors.forEach((color, index) => {
            const warmthShift = (i - 10) * 2; // -20 to +20 degrees
            const newH = (color.h + warmthShift + 360) % 360;
            const intensityBoost = 1 + (i / 20) * 0.3;
            const newS = clamp(color.hsv.s * intensityBoost, 0.1, 1);
            const newColor = hsvToRgb({ h: newH, s: newS, v: color.hsv.v });
            palette.push(rgbToHex(newColor));
          });
          break;
      }
      
      // Add base color as first color in each palette
      variations.push({
        id: i + 1,
        name: `${harmonyMode} Palette ${i + 1}`,
        colors: [selectedColor, ...palette],
        type: ['Saturation', 'Brightness', 'Gradient', 'Tint/Shade', 'Warmth'][variationType]
      });
    }
    
    return variations;
  }, [harmonyColors, selectedColor, harmonyMode]);

  if (!harmonyColors || harmonyColors.length === 0) {
    return (
      <div style={{ 
        padding: 20, 
        textAlign: 'center', 
        color: '#666',
        background: '#f5f5f5',
        borderRadius: 8,
        margin: '20px 0'
      }}>
        <p>Select a harmony mode to generate color palettes</p>
      </div>
    );
  }

  const copyPalette = (colors: string[]) => {
    const colorString = colors.join(', ');
    navigator.clipboard.writeText(colorString).then(() => {
      alert(`Copied palette: ${colorString}`);
    });
  };

  return (
    <div style={{ marginTop: 20 }}>
      <h3 style={{ 
        margin: "0 0 16px 0", 
        fontSize: 18, 
        color: "#333",
        display: 'flex',
        alignItems: 'center',
        gap: 8
      }}>
        Color Palettes - {harmonyMode}
        <span style={{ 
          fontSize: 12, 
          background: selectedColor, 
          color: '#fff',
          padding: '2px 8px',
          borderRadius: 4,
          fontWeight: 'normal'
        }}>
          20 Variations
        </span>
      </h3>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 16,
        maxHeight: '500px',
        overflowY: 'auto',
        padding: 8,
        border: '1px solid #ddd',
        borderRadius: 8,
        background: '#fafafa'
      }}>
        {palettes.map((palette, index) => (
          <div 
            key={index}
            style={{
              background: '#fff',
              border: '1px solid #ddd',
              borderRadius: 8,
              padding: 12,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            {/* Palette Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8
            }}>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: 12, color: '#333' }}>
                  Palette {palette.id}
                </div>
                <div style={{ fontSize: 10, color: '#666' }}>
                  {palette.type}
                </div>
              </div>
              <button
                onClick={() => copyPalette(palette.colors)}
                style={{
                  padding: '4px 8px',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  background: '#f9f9f9',
                  cursor: 'pointer',
                  fontSize: 10
                }}
                title="Copy palette colors"
              >
                Copy
              </button>
            </div>
            
            {/* Color Swatches */}
            <div style={{ 
              display: 'flex', 
              borderRadius: 6,
              overflow: 'hidden',
              border: '1px solid #ddd',
              marginBottom: 8
            }}>
              {palette.colors.map((color, colorIndex) => (
                <div
                  key={colorIndex}
                  style={{
                    flex: 1,
                    height: 40,
                    background: color,
                    position: 'relative'
                  }}
                  title={color}
                >
                  {colorIndex === 0 && (
                    <div style={{
                      position: 'absolute',
                      top: 2,
                      left: 2,
                      width: 6,
                      height: 6,
                      background: '#fff',
                      borderRadius: '50%',
                      border: '1px solid #000'
                    }} />
                  )}
                </div>
              ))}
            </div>
            
            {/* Color Codes */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: `repeat(${palette.colors.length}, 1fr)`,
              gap: 2,
              fontSize: 8,
              fontFamily: 'monospace'
            }}>
              {palette.colors.map((color, colorIndex) => (
                <div
                  key={colorIndex}
                  style={{
                    textAlign: 'center',
                    color: '#666',
                    padding: '2px 1px',
                    background: '#f9f9f9',
                    borderRadius: 2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {color}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Summary */}
      <div style={{ 
        marginTop: 12, 
        padding: 8, 
        background: "#f0f0f0", 
        borderRadius: 6,
        fontSize: 12,
        color: "#666",
        textAlign: 'center'
      }}>
        <strong>Generated {palettes.length} palettes</strong> based on {harmonyMode} harmony mode
        <br />
        <span style={{ fontSize: 11 }}>
          Each palette includes variations in saturation, brightness, gradients, tints/shades, and warmth
        </span>
      </div>
    </div>
  );
}