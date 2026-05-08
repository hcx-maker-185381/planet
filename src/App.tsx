import React, { useState, useRef } from 'react';
import { Leaf, Sun, Droplets, Image as ImageIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { identifyPlant, PlantDetails } from './lib/gemini';

export default function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<PlantDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setAnalyzing(true);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      const base64Data = base64.split(',')[1];
      setSelectedImage(base64);

      try {
        const details = await identifyPlant(base64Data);
        setResult(details);
      } catch (err) {
        console.error(err);
        setError("Failed to identify plant. Please try again with a clearer photo.");
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerUpload = () => fileInputRef.current?.click();

  const currentDate = new Date().toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric'
  });

  return (
    <div id="app-root" className="w-full min-h-screen bg-[#FDFCF8] text-[#1B3022] flex flex-col md:flex-row overflow-hidden font-serif selection:bg-[#E7E5D1]">
      <input
        type="file"
        id="image-input"
        hidden
        ref={fileInputRef}
        onChange={handleImageUpload}
        accept="image/*"
      />

      {/* Aside - Vertical Branding */}
      <aside id="sidebar" className="hidden md:flex w-20 border-r border-[#1B3022]/10 flex-col items-center py-10 justify-between shrink-0">
        <div className="vertical-rl transform rotate-180 text-[10px] tracking-[0.3em] font-sans font-bold uppercase opacity-40">
          Arborescence Assistant
        </div>
        <div id="step-indicator" className="w-10 h-10 rounded-full border border-[#1B3022] flex items-center justify-center text-xs">
          0{result ? '2' : '1'}
        </div>
      </aside>

      {/* Main Content */}
      <main id="main-content" className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <nav id="top-nav" className="h-20 border-b border-[#1B3022]/10 flex items-center px-6 md:px-12 justify-between shrink-0">
          <div className="text-xs uppercase tracking-widest font-sans font-bold italic">
            {result ? 'Identification Result' : 'Gardening Assistant'} // {currentDate}
          </div>
          <div className="hidden sm:flex gap-8 text-[11px] uppercase tracking-widest font-sans font-bold">
            <span className="cursor-pointer hover:opacity-50 transition-opacity underline decoration-[#BC6C25]/40 underline-offset-4">Archive</span>
            <span className="cursor-pointer hover:opacity-50 transition-opacity">Flora</span>
            <span className="cursor-pointer hover:opacity-50 transition-opacity">Studio</span>
          </div>
        </nav>

        {/* Content Section */}
        <section id="content-section" className="flex-1 flex flex-col lg:flex-row overflow-auto">
          {/* Left Column: Details */}
          <div id="details-panel" className="w-full lg:w-1/2 p-6 md:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#1B3022]/10 bg-white/30">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-8"
                >
                  <div className="space-y-6">
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-[0.4em] mb-4 opacity-50">
                        {(result.accuracy * 100).toFixed(1)}% Accuracy Match
                      </p>
                      <h1 id="plant-display-name" className="text-5xl md:text-7xl lg:text-8xl leading-[0.85] font-black -ml-1 italic whitespace-pre-line break-words">
                        {result.commonName.split(' ').map((word, i) => (
                          <span key={i} className="block">{word}</span>
                        ))}
                      </h1>
                    </div>
                    
                    <div className="mt-8 space-y-4 max-w-sm">
                      <div>
                        <p className="text-xs font-sans uppercase tracking-widest font-bold text-[#BC6C25] mb-2 px-3 py-1 border border-[#BC6C25]/20 inline-block bg-[#BC6C25]/5 italic">Scientific Name</p>
                        <p id="scientific-name" className="text-2xl leading-snug italic mt-2">{result.scientificName}</p>
                      </div>
                      <p id="description" className="text-sm leading-relaxed font-sans opacity-70">
                        {result.description}
                      </p>
                    </div>
                  </div>

                  <div id="stats-row" className="flex flex-wrap gap-8 md:gap-12 border-t border-[#1B3022]/10 pt-8 mt-auto">
                    <div className="space-y-1">
                      <p className="text-[10px] font-sans uppercase tracking-widest opacity-50">Health Status</p>
                      <p className="text-lg font-bold">{result.healthStatus}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-sans uppercase tracking-widest opacity-50">Growth Stage</p>
                      <p className="text-lg font-bold">{result.growthStage}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-sans uppercase tracking-widest opacity-50">Lifespan</p>
                      <p className="text-lg font-bold">{result.care.lifespan}</p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  className="space-y-8 h-full flex flex-col justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="space-y-6">
                    <h2 id="hero-title" className="text-5xl md:text-6xl italic leading-tight">
                      Capture the <br/><span className="text-[#BC6C25]">essence</span> of <br/>your garden.
                    </h2>
                    <p className="max-w-xs text-sm font-sans opacity-60 leading-relaxed">
                      Upload a photo of any plant to receive an immediate classification, health report, and bespoke care roadmap.
                    </p>
                    <button
                      id="start-upload-btn"
                      onClick={triggerUpload}
                      className="px-8 py-4 border border-[#1B3022] font-sans text-xs uppercase tracking-widest font-bold hover:bg-[#1B3022] hover:text-[#FDFCF8] transition-all duration-300 hover:tracking-[0.4em]"
                    >
                      Begin Identification
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {error && (
              <div id="error-message" className="mt-4 p-4 border border-red-200 bg-red-50 text-red-800 text-xs font-sans uppercase tracking-widest">
                {error}
              </div>
            )}
          </div>

          {/* Right Column: Visual & Stats */}
          <div id="visual-panel" className="w-full lg:w-1/2 flex flex-col relative border-l border-[#1B3022]/5">
            <div id="image-container" className="flex-1 bg-[#E7E5D1] m-4 md:m-6 relative overflow-hidden group shadow-2xl min-h-[400px] flex items-center justify-center transform transition-transform duration-500 hover:scale-[1.01]">
              <div className="absolute inset-0 bg-[#2D3A2C] opacity-10"></div>
              
              {selectedImage ? (
                <img 
                  id="plant-sample"
                  src={selectedImage} 
                  alt="Captured plant" 
                  className="absolute inset-0 w-full h-full object-cover contrast-110"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-64 md:w-64 md:h-80 border border-[#1B3022]/20 rounded-full flex items-center justify-center animate-pulse">
                    <div className="w-36 h-52 md:w-48 md:h-64 border border-[#1B3022]/10 rounded-full flex items-center justify-center">
                      <Leaf size={32} className="opacity-10" />
                    </div>
                  </div>
                </div>
              )}

              {analyzing && (
                <div id="loading-overlay" className="absolute inset-0 bg-[#FDFCF8]/60 backdrop-blur-md z-20 flex flex-col items-center justify-center">
                  <div className="relative">
                    <Loader2 className="animate-spin text-[#1B3022] mb-4" size={48} />
                    <Leaf className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#BC6C25]/30" size={24} />
                  </div>
                  <p className="text-xs font-sans uppercase tracking-[0.4em] font-bold mt-2">Analyzing specimen</p>
                </div>
              )}

              <div id="image-metadata" className="absolute bottom-8 left-8 text-white z-10 drop-shadow-lg">
                <div className="w-12 h-px bg-white/50 mb-4"></div>
                <p className="text-[10px] font-sans uppercase tracking-widest opacity-80">Primary Sample Image</p>
                <p className="text-xl italic">
                  {result ? `Specimen: ${result.scientificName.split(' ')[0].toUpperCase()}` : 'No Specimen Selected'}
                </p>
              </div>

              {selectedImage && !analyzing && (
                <button
                  id="re-upload-btn"
                  onClick={triggerUpload}
                  className="absolute top-8 right-8 z-30 p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors shadow-lg"
                >
                  <ImageIcon size={18} />
                </button>
              )}
            </div>

            {/* Care Stats Grid */}
            <div id="care-stats-grid" className="h-auto lg:h-1/3 px-6 pb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div id="sunlight-card" className="bg-white p-6 border border-[#1B3022]/10 flex flex-col justify-between min-h-[160px] shadow-sm hover:shadow-md transition-shadow">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[10px] font-sans uppercase tracking-widest opacity-50">Sun Exposure</p>
                    <Sun size={14} className="opacity-40" />
                  </div>
                  <p className="text-2xl font-bold italic">{result?.care.sunlight || '---'}</p>
                </div>
                <div className="h-1 bg-[#FDFCF8] relative overflow-hidden mt-4">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: result ? '85%' : '0%' }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-[#BC6C25]" 
                  />
                </div>
              </div>

              <div id="watering-card" className="bg-[#1B3022] text-[#FDFCF8] p-6 flex flex-col justify-between min-h-[160px] shadow-sm">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[10px] font-sans uppercase tracking-widest opacity-50">Watering Cycle</p>
                    <Droplets size={14} className="opacity-40" />
                  </div>
                  <p className="text-2xl font-bold italic">{result?.care.watering || '---'}</p>
                </div>
                <div className="flex gap-2.5 mt-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.div 
                      key={i} 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className={`w-2 h-2 rounded-full ${result ? (i <= 3 ? 'bg-[#FDFCF8]' : 'bg-[#FDFCF8]/30') : 'bg-white/10'}`} 
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer id="main-footer" className="h-16 border-t border-[#1B3022]/10 px-6 md:px-12 flex items-center justify-between shrink-0 font-sans text-[9px] uppercase tracking-[0.3em] font-bold opacity-40 overflow-hidden whitespace-nowrap">
          <div className="hidden sm:block">Catalogued in Arborescence Digital Garden</div>
          <div>User ID: Specimen-Collector-01</div>
          <div className="hidden md:block">&copy; 2024 Arborescence Studio</div>
        </footer>
      </main>
    </div>
  );
}
