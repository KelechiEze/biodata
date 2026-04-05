/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Phone, 
  User, 
  ShoppingCart, 
  Image as ImageIcon, 
  Layout, 
  MessageCircle, 
  ChevronUp,
  Home,
  ChevronRight,
  Flower2,
  ShieldCheck,
  Globe,
  Database,
  Lock,
  Eye,
  PenTool,
  Eraser,
  CheckSquare,
  Square,
  Sun,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useRef, PointerEvent, MouseEvent } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const Preloader = ({ onComplete }: { onComplete: () => void }) => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ 
        opacity: 0,
        scale: 2,
        filter: "blur(20px)",
        transition: { duration: 1, ease: [0.76, 0, 0.24, 1] }
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
    >
      <div className="relative">
        {/* Reality Warping Background Elements */}
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0, rotate: 0, opacity: 0 }}
            animate={{ 
              scale: [1, 2, 1.5, 0.5, 1],
              rotate: [0, 90, 180, 270, 360],
              opacity: [0, 0.2, 0.1, 0.3, 0],
              skew: [0, 20, -20, 10, 0],
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity, 
              delay: i * 0.2,
              ease: "easeInOut" 
            }}
            className="absolute inset-0 border border-orange-200"
          />
        ))}

        {/* Main Logo Warp */}
        <motion.div
          initial={{ scale: 0.5, rotate: -45, opacity: 0 }}
          animate={{ 
            scale: [0.5, 1.2, 0.9, 1.1, 1],
            rotate: [0, 720, -360, 1080, 0],
            opacity: 1,
            filter: [
              "hue-rotate(0deg) blur(0px)",
              "hue-rotate(90deg) blur(4px)",
              "hue-rotate(180deg) blur(0px)",
              "hue-rotate(270deg) blur(4px)",
              "hue-rotate(360deg) blur(0px)"
            ]
          }}
          transition={{ 
            duration: 2.5,
            ease: [0.76, 0, 0.24, 1]
          }}
          onAnimationComplete={onComplete}
          className="flex h-24 w-24 md:h-32 md:w-32 items-center justify-center border-4 border-orange-400 text-orange-500"
        >
          <Sun size={48} className="md:w-16 md:h-16" strokeWidth={1} />
        </motion.div>

        {/* Glitch Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: [0, 1, 0.8, 1],
            x: [0, -2, 2, 0],
          }}
          transition={{ delay: 0.5, duration: 1 }}
          className="mt-8 text-center"
        >
          <h2 className="font-display text-lg md:text-2xl font-bold tracking-[0.2em] md:tracking-[0.5em] uppercase text-gray-900">DaySpring</h2>
          <div className="mt-1 h-[1px] w-full bg-orange-400" />
        </motion.div>
      </div>
    </motion.div>
  );
};

const WriteableField = ({ label, className = "", height = "h-12", variant = "light" }: { label: string, className?: string, height?: string, variant?: "light" | "dark" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const initCanvas = (forceStyleUpdate = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const targetWidth = Math.round(rect.width * dpr);
    const targetHeight = Math.round(rect.height * dpr);
    
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      // Save content before resize if possible (though resizing usually clears)
      // For simplicity in a form, we just resize if needed.
      // Resizing is the main cause of disappearing ink, so we only do it if the difference is significant.
      if (Math.abs(canvas.width - targetWidth) > 2 || Math.abs(canvas.height - targetHeight) > 2) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        ctx.scale(dpr, dpr);
        forceStyleUpdate = true;
      }
    }

    if (forceStyleUpdate) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = variant === "dark" ? "#ffffff" : "#1a1a1a";
      ctx.lineWidth = 2;
    }
  };

  useEffect(() => {
    initCanvas(true);
    const handleResize = () => initCanvas(true);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [variant]);

  const getPos = (e: PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: PointerEvent) => {
    // Ensure styles are correct before drawing
    initCanvas(true);
    
    setIsDrawing(true);
    const pos = getPos(e);
    lastPos.current = pos;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: PointerEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getPos(e);
    
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    
    lastPos.current = pos;
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clear = (e: MouseEvent) => {
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className={`group relative flex flex-col gap-2 ${className}`}>
      <div className="flex items-center justify-between">
        <label className={`font-display text-[11px] font-bold tracking-[0.1em] uppercase ${variant === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>{label}</label>
        <button 
          onClick={clear}
          data-html2canvas-ignore
          className="opacity-0 transition-opacity group-hover:opacity-100 text-gray-300 hover:text-orange-400"
          title="Clear field"
        >
          <Eraser size={14} />
        </button>
      </div>
      <div className={`relative ${height} border-b ${variant === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
        <canvas
          ref={canvasRef}
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={stopDrawing}
          onPointerLeave={stopDrawing}
          className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          style={{ touchAction: 'none' }}
        />
      </div>
    </div>
  );
};

const WriteableCheckbox = ({ label }: { label: string }) => {
  const [checked, setChecked] = useState(false);
  return (
    <div 
      onClick={() => setChecked(!checked)}
      className="flex cursor-pointer items-center gap-3 py-2 transition-colors hover:text-orange-500"
    >
      <div className="flex h-6 w-6 items-center justify-center border border-gray-300 bg-white">
        {checked && <PenTool size={14} className="text-orange-500" />}
      </div>
      <span className="font-display text-xs font-bold tracking-tight text-gray-700">{label}</span>
    </div>
  );
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = async () => {
    if (!formRef.current) return;
    
    setIsGeneratingPDF(true);
    
    try {
      // Small delay to ensure any hover states or transitions are settled
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const element = formRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('DaySpring-Resort-Bio-Data-Form.pdf');
      
      // Optional: Open in new tab for immediate viewing
      const pdfBlob = pdf.output('blob');
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, '_blank');
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800 selection:bg-orange-100 selection:text-orange-600">
      <AnimatePresence>
        {isLoading && <Preloader onComplete={() => setTimeout(() => setIsLoading(false), 2000)} />}
      </AnimatePresence>

      {!isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Header */}
          <header className="sticky top-0 z-50 flex h-20 md:h-24 items-center justify-between bg-white pl-6 md:pl-8 lg:pl-16">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="flex h-10 w-10 md:h-14 md:w-14 items-center justify-center border border-orange-400 text-orange-500">
                <Sun size={24} className="md:w-9 md:h-9" strokeWidth={1} />
              </div>
              <div className="flex flex-col">
                <h1 className="font-display text-xl md:text-3xl font-bold leading-none tracking-tight text-gray-900">DaySpring</h1>
                <p className="mt-1 text-[8px] md:text-[9px] font-bold tracking-[0.3em] uppercase text-gray-400">Resort</p>
              </div>
            </div>

            <div className="flex h-full items-center">
              <div className="mr-8 hidden items-center gap-2 md:flex lg:mr-12">
                <Phone size={14} className="text-orange-500 md:w-4 md:h-4" />
                <span className="font-display text-xs md:text-sm font-bold text-gray-900 tracking-tight">07070661571</span>
              </div>

              <div className="flex h-full w-16 md:w-24 items-center justify-center bg-orange-400 text-white transition-colors hover:bg-orange-500 cursor-pointer">
                <User size={20} className="md:w-6 md:h-6" />
              </div>
            </div>
          </header>

          {/* Hero Section */}
          <section className="relative flex h-[300px] md:h-[400px] flex-col items-center justify-center overflow-hidden">
            <div className="absolute inset-0 z-0">
              <img
                src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=2000"
                alt="Luxury Resort"
                className="h-full w-full object-cover brightness-[0.35]"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="relative z-10 px-6 text-center">
              <div className="mb-4 font-display text-[9px] md:text-[11px] font-bold tracking-[0.2em] md:tracking-[0.4em] text-orange-400 uppercase">
                R No. 9222421
              </div>
              <motion.h2 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="font-display text-3xl sm:text-4xl font-light tracking-tight text-white md:text-6xl lg:text-7xl uppercase"
              >
                Client Bio Data Form
              </motion.h2>
            </div>
          </section>

          {/* Main Content */}
          <main ref={formRef} className="mx-auto max-w-5xl px-6 py-16 md:py-24 lg:px-0 lg:py-32 bg-white">
            <div className="space-y-16 md:space-y-24 lg:space-y-32">
              {/* Section 1: Personal Information */}
              <section className="bg-gray-50 p-8 md:p-16 lg:p-24">
                <div className="mb-8 md:mb-12 flex items-center gap-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center bg-orange-400 text-white font-display font-bold text-sm md:text-base">1</div>
                  <h3 className="font-display text-xl md:text-3xl font-light tracking-tight text-gray-900">PERSONAL INFORMATION</h3>
                </div>
                
                <div className="grid grid-cols-1 gap-8 md:gap-12 md:grid-cols-2">
                  <WriteableField label="Full Name" className="md:col-span-2" />
                  <WriteableField label="Date of Birth" />
                  <WriteableField label="Gender" />
                  <WriteableField label="Nationality" />
                  <WriteableField label="Marital Status" />
                  <WriteableField label="Occupation" />
                  <WriteableField label="Employer / Business Name" />
                </div>
              </section>

              {/* Section 2: Contact Information */}
              <section className="bg-gray-50 p-8 md:p-16 lg:p-24">
                <div className="mb-8 md:mb-12 flex items-center gap-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center bg-orange-400 text-white font-display font-bold text-sm md:text-base">2</div>
                  <h3 className="font-display text-xl md:text-3xl font-light tracking-tight text-gray-900">CONTACT INFORMATION</h3>
                </div>
                
                <div className="grid grid-cols-1 gap-8 md:gap-12">
                  <WriteableField label="Residential Address" />
                  <div className="grid grid-cols-1 gap-8 md:gap-12 md:grid-cols-2">
                    <WriteableField label="Email Address" />
                    <WriteableField label="Phone Number" />
                    <WriteableField label="Alternative Phone Number" />
                  </div>
                </div>
              </section>

              {/* Section 3: Identification Details */}
              <section className="bg-gray-50 p-8 md:p-16 lg:p-24">
                <div className="mb-8 md:mb-12 flex items-center gap-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center bg-orange-400 text-white font-display font-bold text-sm md:text-base">3</div>
                  <h3 className="font-display text-xl md:text-3xl font-light tracking-tight text-gray-900">IDENTIFICATION DETAILS</h3>
                </div>
                
                <div className="space-y-8 md:space-y-12">
                  <div>
                    <p className="mb-6 font-display text-[10px] md:text-[11px] font-bold tracking-[0.1em] uppercase text-gray-400">Type of ID (Tick One)</p>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
                      <WriteableCheckbox label="National ID Card" />
                      <WriteableCheckbox label="International Passport" />
                      <WriteableCheckbox label="Driver's License" />
                      <WriteableCheckbox label="Voter's Card" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-8 md:gap-12 md:grid-cols-3">
                    <WriteableField label="ID Number" />
                    <WriteableField label="Date Issued" />
                    <WriteableField label="Expiry Date" />
                  </div>
                </div>
              </section>

              {/* Section 4: Next of Kin */}
              <section className="bg-gray-50 p-8 md:p-16 lg:p-24">
                <div className="mb-8 md:mb-12 flex items-center gap-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center bg-orange-400 text-white font-display font-bold text-sm md:text-base">4</div>
                  <h3 className="font-display text-xl md:text-3xl font-light tracking-tight text-gray-900">NEXT OF KIN / EMERGENCY CONTACT</h3>
                </div>
                
                <div className="grid grid-cols-1 gap-8 md:gap-12 md:grid-cols-2">
                  <WriteableField label="Full Name" />
                  <WriteableField label="Relationship" />
                  <WriteableField label="Phone Number" />
                  <WriteableField label="Address" className="md:col-span-2" />
                </div>
              </section>

              {/* Section 5: Property Information */}
              <section className="bg-gray-50 p-8 md:p-16 lg:p-24">
                <div className="mb-8 md:mb-12 flex items-center gap-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center bg-orange-400 text-white font-display font-bold text-sm md:text-base">5</div>
                  <h3 className="font-display text-xl md:text-3xl font-light tracking-tight text-gray-900">PROPERTY / TRANSACTION INFORMATION</h3>
                </div>
                
                <div className="space-y-8 md:space-y-12">
                  <div className="grid grid-cols-1 gap-8 md:gap-12 md:grid-cols-2">
                    <WriteableField label="Property Type" />
                    <WriteableField label="Property Location" />
                  </div>
                  <div>
                    <p className="mb-6 font-display text-[10px] md:text-[11px] font-bold tracking-[0.1em] uppercase text-gray-400">Purpose of purchase</p>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                      <WriteableCheckbox label="Personal Residence" />
                      <WriteableCheckbox label="Investment" />
                      <WriteableCheckbox label="Short Stay / Rental" />
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 6: Declaration */}
              <section className="bg-gray-900 p-8 md:p-16 lg:p-24 text-white">
                <div className="mb-8 md:mb-12 flex items-center gap-4">
                  <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center bg-orange-400 text-white font-display font-bold text-sm md:text-base">6</div>
                  <h3 className="font-display text-xl md:text-3xl font-light tracking-tight">DECLARATION</h3>
                </div>
                
                <p className="mb-12 md:mb-16 font-display text-base md:text-lg font-light leading-relaxed text-gray-400">
                  I hereby confirm that the information provided above is true and correct to the best of my knowledge.
                </p>

                <div className="grid grid-cols-1 gap-12 md:gap-16 md:grid-cols-2">
                  <WriteableField label="Signature" height="h-32" variant="dark" />
                  <WriteableField label="Date" variant="dark" />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPDF}
                  data-html2canvas-ignore
                  className="mt-16 md:mt-24 w-full bg-orange-400 py-5 md:py-6 font-display text-xs md:text-sm font-bold tracking-[0.2em] md:tracking-[0.4em] uppercase text-white transition-colors hover:bg-orange-500 disabled:bg-orange-300 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isGeneratingPDF ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Generating PDF...
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </motion.button>
              </section>
            </div>
          </main>

          {/* Bottom Controls */}
          <div className="fixed bottom-6 left-6 md:bottom-8 md:left-8 z-40 flex items-center">
            <button className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center bg-[#4CAF50] text-white shadow-lg transition-transform hover:scale-105">
              <MessageCircle size={20} className="md:w-6 md:h-6" fill="currentColor" />
            </button>
            <div className="ml-2 bg-white px-4 py-2 md:px-5 md:py-3 text-[8px] md:text-[10px] font-bold tracking-[0.1em] md:tracking-[0.2em] text-gray-900 shadow-lg">
              PRESALE CHAT
            </div>
          </div>

          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-40 flex h-10 w-10 md:h-12 md:w-12 items-center justify-center bg-orange-400 text-white shadow-lg transition-transform hover:-translate-y-1"
          >
            <ChevronUp size={18} className="md:w-5 md:h-5" />
          </button>

          {/* Footer */}
          <footer className="border-t border-gray-100 bg-white px-6 py-16 md:px-8 md:py-24 lg:px-16">
            <div className="mx-auto max-w-5xl">
              <div className="grid grid-cols-1 gap-12 text-center md:grid-cols-3 md:text-left">
                <div>
                  <h4 className="mb-4 md:mb-6 font-display text-[9px] md:text-[10px] font-bold tracking-[0.2em] md:tracking-[0.3em] uppercase text-gray-900">Address</h4>
                  <p className="text-[11px] md:text-xs leading-relaxed text-gray-500">
                    No. 1 Adewale Taiwo Street,<br />
                    Off Niyi Okunubi Street,<br />
                    Lekki Phase 1, Lagos State
                  </p>
                </div>
                <div>
                  <h4 className="mb-4 md:mb-6 font-display text-[9px] md:text-[10px] font-bold tracking-[0.2em] md:tracking-[0.3em] uppercase text-gray-900">Contact</h4>
                  <p className="text-[11px] md:text-xs leading-relaxed text-gray-500">
                    Phone: 07070661571<br />
                    Email: dayspringresortltd@gmail.com
                  </p>
                </div>
                <div>
                  <h4 className="mb-4 md:mb-6 font-display text-[9px] md:text-[10px] font-bold tracking-[0.2em] md:tracking-[0.3em] uppercase text-gray-900">Company</h4>
                  <p className="text-[11px] md:text-xs leading-relaxed text-gray-500">
                    Dayspring Resort Estate Limited<br />
                    Luxury Living & Hospitality Development
                  </p>
                </div>
              </div>
              <div className="mt-16 md:mt-24 border-t border-gray-100 pt-8 md:pt-12 text-center">
                <p className="font-display text-[9px] md:text-[10px] font-bold tracking-[0.1em] md:tracking-[0.2em] uppercase text-gray-400">
                  © 2026 DaySpring Resort. All Rights Reserved.
                </p>
              </div>
            </div>
          </footer>
        </motion.div>
      )}
    </div>
  );
}
