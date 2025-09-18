// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
// import './App.css'
import { useState } from 'react'
import ColorWheel from './ColorWheel'
import ColorPalette from './ColorPalette'
// import PatternGenerator from './PatternGenerator'

type RGB = { r: number; g: number; b: number };
type HSV = { h: number; s: number; v: number };
type HarmonyMode = "Single" | "Analogous" | "Complementary" | "Triadic" | "Split" | "Manga" | "Tetradic";

function App() {
  const [selectedColor, setSelectedColor] = useState("#CC7722");
  const [selectedRGB, setSelectedRGB] = useState<RGB>({ r: 204, g: 119, b: 34 });
  const [selectedHSV, setSelectedHSV] = useState<HSV>({ h: 200, s: 0.8, v: 0.9 });
  const [harmonyColors, setHarmonyColors] = useState<{ h: number; hsv: HSV; rgb: RGB; hex: string }[]>([]);
  const [harmonyMode, setHarmonyMode] = useState<HarmonyMode>("Analogous");

  const handleColorChange = (
    hex: string, 
    hsv: HSV, 
    rgb: RGB, 
    harmonyColorsData?: { h: number; hsv: HSV; rgb: RGB; hex: string }[], 
    mode?: HarmonyMode
  ) => {
    setSelectedColor(hex);
    setSelectedHSV(hsv);
    setSelectedRGB(rgb);
    if (harmonyColorsData) {
      setHarmonyColors(harmonyColorsData);
    }
    if (mode) {
      setHarmonyMode(mode);
    }
    console.log('Color changed:', hex, hsv, rgb);
    console.log('Harmony colors:', harmonyColorsData);
    console.log('Harmony mode:', mode);
  };

  return (
    <div style={{ 
      padding: 20, 
      maxWidth: 800, 
      margin: '0 auto',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1 style={{ 
        textAlign: 'center', 
        color: '#333',
        marginBottom: 30
      }}>
        Color Wheel & Pattern Generator
      </h1>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '320px 1fr',
        gap: 40,
        alignItems: 'start'
      }}>
        {/* Color Wheel */}
        <div>
          <h2 style={{ fontSize: 18, color: '#333', marginBottom: 10 }}>
            Select Color
          </h2>
          <ColorWheel onChange={handleColorChange} />
        </div>
        
        {/* Pattern Generator */}
        <div>
          <ColorPalette 
            selectedColor={selectedColor}
            selectedRGB={selectedRGB}
            selectedHSV={selectedHSV}
            harmonyColors={harmonyColors}
            harmonyMode={harmonyMode}
          />
          {/* <PatternGenerator 
            selectedColor={selectedColor}
            selectedRGB={selectedRGB}
            selectedHSV={selectedHSV}
            harmonyColors={harmonyColors}
            harmonyMode={harmonyMode}
            width={400}
            height={250}
          /> */}
        </div>
      </div>
    </div>
  );
}

export default App
