import React, { useMemo } from "react";

type RGB = { r: number; g: number; b: number };
type HSV = { h: number; s: number; v: number };

type PatternType = 
  | "dots" 
  | "stripes" 
  | "checkerboard" 
  | "waves" 
  | "hexagon" 
  | "triangles"
  | "circles"
  | "diamonds";

interface PatternGeneratorProps {
  selectedColor: string;
  selectedRGB: RGB;
  selectedHSV: HSV;
  harmonyColors?: { h: number; hsv: HSV; rgb: RGB; hex: string }[];
  harmonyMode?: string;
  width?: number;
  height?: number;
}

// Helper function to lighten/darken color
function adjustColor(rgb: RGB, factor: number): string {
  const r = Math.max(0, Math.min(255, Math.round(rgb.r + (255 - rgb.r) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(rgb.g + (255 - rgb.g) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(rgb.b + (255 - rgb.b) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function darkenColor(rgb: RGB, factor: number): string {
  const r = Math.max(0, Math.round(rgb.r * (1 - factor)));
  const g = Math.max(0, Math.round(rgb.g * (1 - factor)));
  const b = Math.max(0, Math.round(rgb.b * (1 - factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function PatternGenerator({ 
  selectedColor, 
  selectedRGB, 
  selectedHSV,
  harmonyColors = [],
  harmonyMode = "None",
  width = 300, 
  height = 200 
}: PatternGeneratorProps) {
  const [selectedPattern, setSelectedPattern] = React.useState<PatternType>("dots");
  const [hexagonVariation, setHexagonVariation] = React.useState<number>(0);

  // Create color variations - use harmony colors if available, otherwise generate variations
  const colorVariants = useMemo(() => {
    if (harmonyColors && harmonyColors.length > 0) {
      // Use harmony colors from the color wheel
      return {
        primary: selectedColor,
        secondary: harmonyColors[1]?.hex || selectedColor,
        tertiary: harmonyColors[2]?.hex || selectedColor,
        light: adjustColor(selectedRGB, 0.3),
        dark: darkenColor(selectedRGB, 0.3),
        harmonyColors: harmonyColors.map(c => c.hex)
      };
    } else {
      // Fallback to generated variations
      const light = adjustColor(selectedRGB, 0.3);
      const lighter = adjustColor(selectedRGB, 0.6);
      const dark = darkenColor(selectedRGB, 0.3);
      const darker = darkenColor(selectedRGB, 0.6);
      
      return { 
        primary: selectedColor, 
        secondary: light,
        tertiary: dark,
        light, 
        lighter, 
        dark, 
        darker,
        harmonyColors: [selectedColor, light, dark]
      };
    }
  }, [selectedColor, selectedRGB, harmonyColors]);

  // Pattern generators
  const generateDotsPattern = () => {
    const colors = colorVariants.harmonyColors;
    return (
      <svg width={width} height={height} className="pattern-svg">
        {Array.from({ length: 50 }, (_, i) => {
          const x = (i * 31) % width;
          const y = Math.floor((i * 31) / width) * 25;
          const size = 3 + (i % 4);
          const colorIndex = i % colors.length;
          return (
            <circle
              key={i}
              cx={x + 10}
              cy={y + 10}
              r={size}
              fill={colors[colorIndex]}
              opacity={0.8}
            />
          );
        })}
      </svg>
    );
  };

  const generateStripesPattern = () => {
    const colors = colorVariants.harmonyColors;
    return (
      <svg width={width} height={height} className="pattern-svg">
        {Array.from({ length: Math.ceil(width / 20) }, (_, i) => (
          <rect
            key={i}
            x={i * 20}
            y={0}
            width={10}
            height={height}
            fill={colors[i % colors.length]}
          />
        ))}
      </svg>
    );
  };

  const generateCheckerboardPattern = () => {
    const cellSize = 25;
    const colors = colorVariants.harmonyColors;
    return (
      <svg width={width} height={height} className="pattern-svg">
        {Array.from({ length: Math.ceil(height / cellSize) }, (_, row) =>
          Array.from({ length: Math.ceil(width / cellSize) }, (_, col) => (
            <rect
              key={`${row}-${col}`}
              x={col * cellSize}
              y={row * cellSize}
              width={cellSize}
              height={cellSize}
              fill={colors[(row + col) % colors.length]}
            />
          ))
        )}
      </svg>
    );
  };

  const generateWavesPattern = () => {
    const waveHeight = 20;
    const waveWidth = 40;
    return (
      <svg width={width} height={height} className="pattern-svg">
        {Array.from({ length: 4 }, (_, i) => {
          const yOffset = i * 50;
          const pathData = Array.from({ length: Math.ceil(width / waveWidth) }, (_, j) => {
            const x = j * waveWidth;
            return `M ${x} ${yOffset + waveHeight} Q ${x + waveWidth/2} ${yOffset} ${x + waveWidth} ${yOffset + waveHeight}`;
          }).join(' ');
          
          return (
            <path
              key={i}
              d={pathData}
              fill="none"
              stroke={i % 2 === 0 ? colorVariants.primary : colorVariants.dark}
              strokeWidth={3}
              opacity={0.7}
            />
          );
        })}
      </svg>
    );
  };

  const generateHexagonPattern = () => {
    const hexSize = 15;
    const hexHeight = hexSize * Math.sqrt(3);
    const hexWidth = hexSize * 2;
    const colors = colorVariants.harmonyColors;
    
    // Create 20 different hexagon pattern variations
    const variations = [
      // Variation 1: Basic alternating
      () => Array.from({ length: Math.ceil(height / (hexHeight * 0.75)) }, (_, row) =>
        Array.from({ length: Math.ceil(width / (hexWidth * 0.75)) }, (_, col) => {
          const x = col * hexWidth * 0.75 + (row % 2) * (hexWidth * 0.375);
          const y = row * hexHeight * 0.75;
          const points = Array.from({ length: 6 }, (_, i) => {
            const angle = (i * 60 - 30) * (Math.PI / 180);
            return `${x + hexSize * Math.cos(angle)},${y + hexSize * Math.sin(angle)}`;
          }).join(' ');
          
          return (
            <polygon
              key={`${row}-${col}`}
              points={points}
              fill={colors[(row + col) % colors.length]}
              stroke="#ffffff"
              strokeWidth={1}
              opacity={0.9}
            />
          );
        })
      ),
      
      // Variation 2: Gradient effect
      () => Array.from({ length: Math.ceil(height / (hexHeight * 0.75)) }, (_, row) =>
        Array.from({ length: Math.ceil(width / (hexWidth * 0.75)) }, (_, col) => {
          const x = col * hexWidth * 0.75 + (row % 2) * (hexWidth * 0.375);
          const y = row * hexHeight * 0.75;
          const points = Array.from({ length: 6 }, (_, i) => {
            const angle = (i * 60 - 30) * (Math.PI / 180);
            return `${x + hexSize * Math.cos(angle)},${y + hexSize * Math.sin(angle)}`;
          }).join(' ');
          
          const intensity = (row + col) / (Math.ceil(height / (hexHeight * 0.75)) + Math.ceil(width / (hexWidth * 0.75)));
          return (
            <polygon
              key={`${row}-${col}`}
              points={points}
              fill={colors[Math.floor(intensity * colors.length)]}
              stroke={colors[0]}
              strokeWidth={0.5}
              opacity={0.7 + intensity * 0.3}
            />
          );
        })
      ),

      // Variation 3: Concentric rings
      () => Array.from({ length: Math.ceil(height / (hexHeight * 0.75)) }, (_, row) =>
        Array.from({ length: Math.ceil(width / (hexWidth * 0.75)) }, (_, col) => {
          const x = col * hexWidth * 0.75 + (row % 2) * (hexWidth * 0.375);
          const y = row * hexHeight * 0.75;
          const points = Array.from({ length: 6 }, (_, i) => {
            const angle = (i * 60 - 30) * (Math.PI / 180);
            return `${x + hexSize * Math.cos(angle)},${y + hexSize * Math.sin(angle)}`;
          }).join(' ');
          
          const centerX = width / 2;
          const centerY = height / 2;
          const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
          const ring = Math.floor(distance / 30) % colors.length;
          
          return (
            <polygon
              key={`${row}-${col}`}
              points={points}
              fill={colors[ring]}
              stroke="#333"
              strokeWidth={0.3}
              opacity={0.8}
            />
          );
        })
      ),

      // Variation 4: Diagonal stripes
      () => Array.from({ length: Math.ceil(height / (hexHeight * 0.75)) }, (_, row) =>
        Array.from({ length: Math.ceil(width / (hexWidth * 0.75)) }, (_, col) => {
          const x = col * hexWidth * 0.75 + (row % 2) * (hexWidth * 0.375);
          const y = row * hexHeight * 0.75;
          const points = Array.from({ length: 6 }, (_, i) => {
            const angle = (i * 60 - 30) * (Math.PI / 180);
            return `${x + hexSize * Math.cos(angle)},${y + hexSize * Math.sin(angle)}`;
          }).join(' ');
          
          const diagonal = (row + col * 2) % colors.length;
          return (
            <polygon
              key={`${row}-${col}`}
              points={points}
              fill={colors[diagonal]}
              stroke="#ffffff"
              strokeWidth={1.5}
              opacity={0.85}
            />
          );
        })
      ),

      // Variation 5: Random scattered
      () => Array.from({ length: Math.ceil(height / (hexHeight * 0.75)) }, (_, row) =>
        Array.from({ length: Math.ceil(width / (hexWidth * 0.75)) }, (_, col) => {
          const x = col * hexWidth * 0.75 + (row % 2) * (hexWidth * 0.375);
          const y = row * hexHeight * 0.75;
          const points = Array.from({ length: 6 }, (_, i) => {
            const angle = (i * 60 - 30) * (Math.PI / 180);
            return `${x + hexSize * Math.cos(angle)},${y + hexSize * Math.sin(angle)}`;
          }).join(' ');
          
          // Use a deterministic "random" based on position
          const pseudo = (row * 31 + col * 17) % 100;
          const colorIndex = Math.floor((pseudo / 100) * colors.length);
          
          return (
            <polygon
              key={`${row}-${col}`}
              points={points}
              fill={colors[colorIndex]}
              stroke={colors[(colorIndex + 1) % colors.length]}
              strokeWidth={0.8}
              opacity={0.7 + (pseudo / 100) * 0.3}
            />
          );
        })
      )
    ];
    
    // Select variation based on user choice
    const variationIndex = hexagonVariation % variations.length;
    const currentVariation = variations[variationIndex];
    
    return (
      <svg width={width} height={height} className="pattern-svg">
        {currentVariation()}
      </svg>
    );
  };

  const generateTrianglesPattern = () => {
    const triangleSize = 30;
    return (
      <svg width={width} height={height} className="pattern-svg">
        {Array.from({ length: Math.ceil(height / (triangleSize * 0.866)) }, (_, row) =>
          Array.from({ length: Math.ceil(width / triangleSize) }, (_, col) => {
            const x = col * triangleSize + (row % 2) * (triangleSize / 2);
            const y = row * triangleSize * 0.866;
            const points = `${x},${y + triangleSize * 0.577} ${x + triangleSize/2},${y} ${x + triangleSize},${y + triangleSize * 0.577}`;
            
            return (
              <polygon
                key={`${row}-${col}`}
                points={points}
                fill={(row + col) % 3 === 0 ? colorVariants.primary : (row + col) % 3 === 1 ? colorVariants.light : colorVariants.lighter}
                stroke={colorVariants.darker}
                strokeWidth={0.5}
                opacity={0.9}
              />
            );
          })
        )}
      </svg>
    );
  };

  const generateCirclesPattern = () => {
    return (
      <svg width={width} height={height} className="pattern-svg">
        {Array.from({ length: 30 }, (_, i) => {
          const x = Math.random() * width;
          const y = Math.random() * height;
          const r = 5 + Math.random() * 15;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              fill={colorVariants.primary}
              opacity={0.3 + Math.random() * 0.4}
            />
          );
        })}
      </svg>
    );
  };

  const generateDiamondsPattern = () => {
    const diamondSize = 20;
    return (
      <svg width={width} height={height} className="pattern-svg">
        {Array.from({ length: Math.ceil(height / diamondSize) }, (_, row) =>
          Array.from({ length: Math.ceil(width / diamondSize) }, (_, col) => {
            const x = col * diamondSize + diamondSize / 2;
            const y = row * diamondSize + diamondSize / 2;
            const points = `${x},${y - diamondSize/2} ${x + diamondSize/2},${y} ${x},${y + diamondSize/2} ${x - diamondSize/2},${y}`;
            
            return (
              <polygon
                key={`${row}-${col}`}
                points={points}
                fill={(row + col) % 2 === 0 ? colorVariants.primary : colorVariants.light}
                stroke={colorVariants.dark}
                strokeWidth={0.5}
                opacity={0.8}
              />
            );
          })
        )}
      </svg>
    );
  };

  const renderPattern = () => {
    switch (selectedPattern) {
      case "dots": return generateDotsPattern();
      case "stripes": return generateStripesPattern();
      case "checkerboard": return generateCheckerboardPattern();
      case "waves": return generateWavesPattern();
      case "hexagon": return generateHexagonPattern();
      case "triangles": return generateTrianglesPattern();
      case "circles": return generateCirclesPattern();
      case "diamonds": return generateDiamondsPattern();
      default: return generateDotsPattern();
    }
  };

  const patterns: PatternType[] = [
    "dots", "stripes", "checkerboard", "waves", 
    "hexagon", "triangles", "circles", "diamonds"
  ];

  return (
    <div style={{ marginTop: 20 }}>
      <h3 style={{ margin: "0 0 10px 0", fontSize: 16, color: "#333" }}>
        Pattern Generator
      </h3>
      
      {/* Pattern Selection Buttons */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {patterns.map((pattern) => (
          <button
            key={pattern}
            onClick={() => setSelectedPattern(pattern)}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              border: "1px solid #ddd",
              background: selectedPattern === pattern ? selectedColor : "#fff",
              color: selectedPattern === pattern ? "#fff" : "#333",
              cursor: "pointer",
              fontSize: 12,
              textTransform: "capitalize",
              transition: "all 0.2s ease"
            }}
          >
            {pattern}
          </button>
        ))}
      </div>

      {/* Hexagon Variation Controls */}
      {selectedPattern === "hexagon" && (
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: 12, 
          marginBottom: 16,
          padding: "8px 12px",
          background: "#f0f0f0",
          borderRadius: 6,
          fontSize: 14
        }}>
          <span style={{ fontWeight: "bold", color: "#333" }}>
            Hexagon Variation:
          </span>
          <button
            onClick={() => setHexagonVariation(prev => Math.max(0, prev - 1))}
            style={{
              padding: "4px 8px",
              borderRadius: 4,
              border: "1px solid #ccc",
              background: "#fff",
              cursor: "pointer",
              fontSize: 12
            }}
          >
            ←
          </button>
          <span style={{ 
            minWidth: "60px", 
            textAlign: "center",
            fontFamily: "monospace",
            background: "#fff",
            padding: "2px 8px",
            borderRadius: 3,
            border: "1px solid #ddd"
          }}>
            {hexagonVariation + 1}/20
          </span>
          <button
            onClick={() => setHexagonVariation(prev => (prev + 1) % 20)}
            style={{
              padding: "4px 8px",
              borderRadius: 4,
              border: "1px solid #ccc",
              background: "#fff",
              cursor: "pointer",
              fontSize: 12
            }}
          >
            →
          </button>
          <button
            onClick={() => setHexagonVariation(Math.floor(Math.random() * 20))}
            style={{
              padding: "4px 12px",
              borderRadius: 4,
              border: "1px solid #ccc",
              background: selectedColor,
              color: "#fff",
              cursor: "pointer",
              fontSize: 11,
              marginLeft: 8
            }}
          >
            Random
          </button>
        </div>
      )}

      {/* Pattern Display */}
      <div style={{ 
        border: "1px solid #ddd", 
        borderRadius: 8, 
        overflow: "hidden",
        background: "#f9f9f9"
      }}>
        {renderPattern()}
      </div>

      {/* Color Info */}
      <div style={{ 
        marginTop: 8, 
        padding: 8, 
        background: "#f5f5f5", 
        borderRadius: 6,
        fontSize: 12,
        color: "#666"
      }}>
        <strong>Pattern:</strong> {selectedPattern} | <strong>Base Color:</strong> {selectedColor}
        {harmonyMode !== "None" && <span> | <strong>Harmony:</strong> {harmonyMode}</span>}
        {harmonyColors && harmonyColors.length > 0 && (
          <div style={{ marginTop: 4 }}>
            <strong>Harmony Colors:</strong>{" "}
            {harmonyColors.map((color, i) => (
              <span key={i}>
                <span 
                  style={{
                    display: "inline-block",
                    width: 12,
                    height: 12,
                    backgroundColor: color.hex,
                    border: "1px solid #ddd",
                    borderRadius: 2,
                    marginLeft: 4,
                    marginRight: 2
                  }}
                ></span>
                {color.hex}
                {i < harmonyColors.length - 1 ? ", " : ""}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}