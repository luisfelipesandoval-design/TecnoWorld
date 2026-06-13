import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Camera,
  Shield,
  Eye,
  Settings,
  HelpCircle,
  Phone,
  MapPin,
  Search,
  Check,
  X,
  ChevronRight,
  Zap,
  Sliders,
  Battery,
  Volume2,
  Bell,
  RefreshCw,
  Layers,
  CheckCircle2,
  Sun,
  Wifi,
  MessageSquare,
  ShoppingCart,
  Grid,
  Sparkles,
  ArrowRight,
  Info
} from 'lucide-react';
import { EZVIZ_PRODUCTS } from './productsData';
import { CameraProduct, InquiryItem, CategoryFilter, AdvisorAnswers } from './types';

export default function App() {
  // Navigation states
  const [activeTab, setActiveTab] = useState<'catalog' | 'advisor' | 'compare'>('catalog');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [selectedResolution, setSelectedResolution] = useState<string>('all');
  const [onlyShowAlexa, setOnlyShowAlexa] = useState(false);
  const [onlyShowTwoWayAudio, setOnlyShowTwoWayAudio] = useState(false);
  
  // Interactive Lists
  const [inquiryCart, setInquiryCart] = useState<InquiryItem[]>([]);
  const [selectedCompareIds, setSelectedCompareIds] = useState<number[]>([]);
  const [selectedProductDetail, setSelectedProductDetail] = useState<CameraProduct | null>(null);

  // Smart Security Advisor Wizard
  const [advisorStep, setAdvisorStep] = useState(1);
  const [advisorAnswers, setAdvisorAnswers] = useState<AdvisorAnswers>({});
  const [advisorRecommendations, setAdvisorRecommendations] = useState<CameraProduct[]>([]);
  const [advisorSubmitted, setAdvisorSubmitted] = useState(false);

  // UI States
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [locationCopied, setLocationCopied] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientCity, setClientCity] = useState('Arequipa');
  const [clientNote, setClientNote] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Onboarding Guided Tour
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(1);

  useEffect(() => {
    // Show only the first time they open mobile or tablet (or on request via help)
    const hasCompletedTour = localStorage.getItem('mcam_tour_completed');
    if (!hasCompletedTour && window.innerWidth < 1024) {
      setShowTour(true);
    }
  }, []);

  const handleFinishTour = () => {
    localStorage.setItem('mcam_tour_completed', 'true');
    setShowTour(false);
  };

  const handleRestartTour = () => {
    setTourStep(1);
    setShowTour(true);
  };

  // Mobile Touch Swipe Gesture State & Handlers
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    if (isLeftSwipe) {
      setActiveHeroIndex((prev) => (prev + 1) % heroCameras.length);
    } else if (isRightSwipe) {
      setActiveHeroIndex((prev) => (prev - 1 + heroCameras.length) % heroCameras.length);
    }
    setTouchStart(null);
    setTouchEnd(null);
  };

  // Collapse state for long product descriptions
  const [expandedProducts, setExpandedProducts] = useState<Record<number, boolean>>({});
  const toggleExpandProduct = (id: number) => {
    setExpandedProducts(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Hero Section Active Showcase Camera (initially default to highest spec flagships: EZVIZ X80 4K, H9c 3K, E-B8 2K)
  const heroCameras = useMemo(() => {
    return EZVIZ_PRODUCTS.filter(p => [13, 12, 22].includes(p.id));
  }, []);
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const activeHero = heroCameras[activeHeroIndex];

  // Mouse coordinate tracker for studio spotlight hover
  const [mouseCoords, setMouseCoords] = useState({ x: 50, y: 50 });
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMouseCoords({ x, y });
  };

  // Generate recommendation on answer changes
  useEffect(() => {
    if (advisorSubmitted) {
      triggerAdvisorRecommendation();
    }
  }, [advisorAnswers, advisorSubmitted]);

  // Advisor logic - score products based on answers
  const triggerAdvisorRecommendation = () => {
    let list = [...EZVIZ_PRODUCTS];

    const scored = list.map(product => {
      let score = 0;

      // Question 1: Area to monitor
      if (advisorAnswers.area === 'interior') {
        if (product.category === 'interior') score += 5;
        if (product.category === 'bateria') score += 2; // batteries can go inside
        if (product.category === 'exterior') score -= 3; // outdoors stay outdoors
      } else if (advisorAnswers.area === 'exterior') {
        if (product.category === 'exterior') score += 5;
        if (product.category === 'bateria' && !['CB2', 'CB1'].includes(product.name)) score += 3; // outdoor battery
        if (product.category === 'interior') score -= 5;
      } else if (advisorAnswers.area === 'both') {
        score += 2; // Neutral score
      }

      // Question 2: Power accessibility
      if (advisorAnswers.power === 'battery') {
        if (product.specs.bateria) score += 8;
        else score -= 4;
      } else if (advisorAnswers.power === 'solar') {
        if (product.id === 22) score += 10; // EB8 with integrated solar
        else if (product.specs.bateria) score += 5; // other batteries support panels
        else score -= 5;
      } else if (advisorAnswers.power === 'wired') {
        if (!product.specs.bateria && product.category !== 'nvr') score += 5;
      }

      // Question 3: Movement requirement
      if (advisorAnswers.movement === 'pan-tilt') {
        if (product.specs.giratoria) score += 7;
        else score -= 3;
      } else if (advisorAnswers.movement === 'static') {
        if (!product.specs.giratoria && product.category !== 'nvr') score += 7;
        else score -= 2;
      }

      // Question 4: Recording system
      if (advisorAnswers.recording === 'nvr') {
        if (product.category === 'nvr') score += 10;
        if (product.id === 23 || product.id === 24) score += 10;
      } else if (advisorAnswers.recording === 'card') {
        if (product.category !== 'nvr') score += 4;
      }

      return { product, score };
    });

    // Sort by highest score first, yield top 3
    const topScored = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(item => item.product);

    setAdvisorRecommendations(topScored);
  };

  const handleResetAdvisor = () => {
    setAdvisorStep(1);
    setAdvisorAnswers({});
    setAdvisorRecommendations([]);
    setAdvisorSubmitted(false);
  };

  // Filter products based on search criteria
  const filteredProducts = useMemo(() => {
    return EZVIZ_PRODUCTS.filter(product => {
      // Search search terms
      const matchesSearch = 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.characteristics.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.quality.toLowerCase().includes(searchTerm.toLowerCase());

      // Category filter
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;

      // Resolution filter
      let matchesResolution = true;
      if (selectedResolution !== 'all') {
        if (selectedResolution === '1080p') {
          matchesResolution = product.quality.toLowerCase().includes('2 mp') || product.quality.toLowerCase().includes('hd');
        } else if (selectedResolution === '2k-3k') {
          matchesResolution = product.quality.toLowerCase().includes('2k') || product.quality.toLowerCase().includes('3k') || product.quality.toLowerCase().includes('3 mp') || product.quality.toLowerCase().includes('4 mp');
        } else if (selectedResolution === '4k-up') {
          matchesResolution = product.quality.toLowerCase().includes('4k') || product.quality.toLowerCase().includes('5 mp') || product.quality.toLowerCase().includes('8mp') || product.quality.toLowerCase().includes('4mp');
        }
      }

      // Specs filters
      const matchesAlexa = !onlyShowAlexa || product.specs.alexaComp;
      const matchesAudio = !onlyShowTwoWayAudio || product.specs.audioBidireccional;

      return matchesSearch && matchesCategory && matchesResolution && matchesAlexa && matchesAudio;
    });
  }, [searchTerm, selectedCategory, selectedResolution, onlyShowAlexa, onlyShowTwoWayAudio]);

  // Cart operations
  const addToCart = (product: CameraProduct) => {
    setInquiryCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    // Trigger little drawer open for user response
    setShowCartDrawer(true);
  };

  const updateCartQuantity = (productId: number, qty: number) => {
    if (qty <= 0) {
      setInquiryCart(prev => prev.filter(item => item.product.id !== productId));
      return;
    }
    setInquiryCart(prev =>
      prev.map(item => (item.product.id === productId ? { ...item, quantity: qty } : item))
    );
  };

  const removeFromCart = (productId: number) => {
    setInquiryCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleCompareToggle = (id: number) => {
    setSelectedCompareIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      }
      if (prev.length >= 3) {
        // limit to 3 cameras comparison
        alert("Puedes comparar hasta un máximo de 3 cámaras de seguridad simultáneamente.");
        return prev;
      }
      return [...prev, id];
    });
  };

  // Generate WhatsApp Message Link
  const handleWhatsAppInquiry = () => {
    if (inquiryCart.length === 0) {
      alert("Por favor, añade al menos una cámara a tu cotizador primero.");
      return;
    }

    const nameStr = clientName ? `Cliente: ${clientName.trim()}\n` : '';
    const cityStr = `Ciudad: ${clientCity}\n`;
    const noteStr = clientNote ? `Nota adicional: "${clientNote.trim()}"\n` : '';

    let itemsStr = '📍 EQUIPOS EZVIZ SOLICITADOS:\n';
    inquiryCart.forEach((item, index) => {
      itemsStr += `🔹 [${item.quantity}u.] *${item.product.name}* (Resolución: ${item.product.quality}) - Cat: ${item.product.category.toUpperCase()}\n`;
    });

    const header = `💎 *SOLICITUD DE COTIZACIÓN PREMIUM - M-CAM SEGURIDAD*\n\n`;
    const intro = `Hola M-Cam Seguridad, me gustaría solicitar asesoría y cotización para mi sistema de seguridad inteligente con los siguientes detalles:\n\n`;
    const footer = `\n💬 Por favor, indíquenme disponibilidad y costos de instalación en la ubicación del Centro Comercial Plaza Norte Arequipa.`;

    const fullMessage = `${header}${intro}${nameStr}${cityStr}${noteStr}\n${itemsStr}${footer}`;
    const encodedText = encodeURIComponent(fullMessage);
    
    // Open Sales phone: +51 966 987 662
    window.open(`https://wa.me/51966987662?text=${encodedText}`, '_blank');
  };

  const selectedCompareProducts = useMemo(() => {
    return EZVIZ_PRODUCTS.filter(p => selectedCompareIds.includes(p.id));
  }, [selectedCompareIds]);

  const copyLocation = () => {
    navigator.clipboard.writeText("CC Plaza Norte C-11, Cerro Colorado, Arequipa");
    setLocationCopied(true);
    setTimeout(() => setLocationCopied(false), 3000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#020203] text-white font-sans selection:bg-blue-600/30 selection:text-blue-400">
      
      {/* Studio interactive radial glow tracking mouse on container */}
      <div 
        className="fixed inset-0 z-0 studio-glow transition-all duration-300 pointer-events-none" 
        style={{
          background: `radial-gradient(circle at ${mouseCoords.x}% ${mouseCoords.y}%, rgba(37, 99, 235, 0.12) 0%, transparent 60%)`
        }}
      />

      {/* Background Lighting Effects for Immersive UI */}
      <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-blue-900/20 blur-[120px] rounded-full pointer-events-none z-0"></div>
      <div className="absolute bottom-[-150px] left-[-150px] w-[600px] h-[600px] bg-purple-900/10 blur-[150px] rounded-full pointer-events-none z-0"></div>

      {/* Floating Header */}
      <header className="fixed top-0 w-full z-40 bg-[#050505]/75 glass-nav border-b border-white/5">
        <nav className="flex justify-between items-center px-6 md:px-16 py-4 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="relative group flex items-center justify-center">
              <div className="absolute -inset-1 rounded-full bg-[#00dbe9]/30 blur-sm group-hover:bg-[#00dbe9]/50 transition duration-500"></div>
              <div className="relative bg-black p-2 rounded-full border border-white/10">
                <Shield className="w-5 h-5 text-[#00dbe9] animate-pulse" />
              </div>
            </div>
            <div>
              <span className="font-display font-medium text-lg leading-none tracking-tight block text-white">M-CAM SEGURIDAD</span>
              <span className="font-mono text-[9px] text-[#00dbe9] uppercase tracking-[0.2em] block">Sistemas de Seguridad</span>
            </div>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={() => { setActiveTab('catalog'); handleResetAdvisor(); }}
              className={`font-mono text-xs uppercase tracking-wider transition-colors pb-1 border-b-2 cursor-pointer ${
                activeTab === 'catalog' 
                  ? 'text-[#00dbe9] border-[#00dbe9]' 
                  : 'text-gray-400 border-transparent hover:text-white'
              }`}
            >
              Catálogo Completo
            </button>
            <button
              onClick={() => { setActiveTab('advisor'); }}
              className={`font-mono text-xs uppercase tracking-wider transition-colors pb-1 border-b-2 cursor-pointer ${
                activeTab === 'advisor' 
                  ? 'text-[#00dbe9] border-[#00dbe9]' 
                  : 'text-gray-400 border-transparent hover:text-white'
              }`}
            >
              Asesor Inteligente IA
            </button>
            <button
              onClick={() => { setActiveTab('compare'); }}
              className={`font-mono text-xs uppercase tracking-wider transition-colors pb-1 border-b-2 cursor-pointer relative ${
                activeTab === 'compare' 
                  ? 'text-[#00dbe9] border-[#00dbe9]' 
                  : 'text-gray-400 border-transparent hover:text-white'
              }`}
            >
              Comparar Equipos
              {selectedCompareIds.length > 0 && (
                <span className="absolute -top-2.5 -right-3.5 bg-red-500 text-white font-sans text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {selectedCompareIds.length}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              id="top-tour-btn"
              onClick={handleRestartTour}
              className="bg-[#111] hover:bg-[#1a1a1a] border border-white/10 p-2.5 rounded-full transition duration-300 flex items-center justify-center cursor-pointer group"
              title="Iniciar Tour Guiado"
            >
              <HelpCircle className="w-5 h-5 text-[#e5e2e1] group-hover:text-[#00dbe9] transition" />
            </button>

            <button
              id="top-cart-btn"
              onClick={() => setShowCartDrawer(true)}
              className="relative bg-[#111] hover:bg-[#1a1a1a] border border-white/10 p-2.5 rounded-full transition duration-300 flex items-center justify-center cursor-pointer group"
              title="Ver mi cotización"
            >
              <ShoppingCart className="w-5 h-5 text-[#e5e2e1] group-hover:text-[#00dbe9] transition" />
              {inquiryCart.reduce((sum, item) => sum + item.quantity, 0) > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#00dbe9] text-black font-sans font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                  {inquiryCart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>

            <a
              href="https://wa.me/51966987662"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex bg-transparent border border-[#00dbe9] text-[#00dbe9] px-5 py-2 rounded-full font-mono text-xs font-semibold hover:bg-[#00dbe9] hover:text-black transition-all duration-300 cursor-pointer active:scale-95"
            >
              CONTACTAR
            </a>
          </div>
        </nav>

        {/* Mobile sub-navigation bar to toggle active tabs directly on cellphones */}
        <div className="flex md:hidden items-center justify-around border-t border-white/5 py-3 px-4 bg-[#050505]/95 backdrop-blur-md w-full overflow-x-auto scrollbar-none gap-2">
          <button
            onClick={() => { setActiveTab('catalog'); handleResetAdvisor(); }}
            className={`font-mono text-[10px] uppercase tracking-wider transition-colors pb-0.5 border-b-2 cursor-pointer ${
              activeTab === 'catalog' 
                ? 'text-[#00dbe9] border-[#00dbe9] font-bold' 
                : 'text-gray-400 border-transparent hover:text-white'
            }`}
          >
            Catálogo
          </button>
          <button
            onClick={() => { setActiveTab('advisor'); }}
            className={`font-mono text-[10px] uppercase tracking-wider transition-colors pb-0.5 border-b-2 cursor-pointer ${
              activeTab === 'advisor' 
                ? 'text-[#00dbe9] border-[#00dbe9] font-bold' 
                : 'text-gray-400 border-transparent hover:text-white'
            }`}
          >
            Asesor IA
          </button>
          <button
            onClick={() => { setActiveTab('compare'); }}
            className={`font-mono text-[10px] uppercase tracking-wider transition-colors pb-0.5 border-b-2 cursor-pointer relative ${
              activeTab === 'compare' 
                ? 'text-[#00dbe9] border-[#00dbe9] font-bold' 
                : 'text-gray-400 border-transparent hover:text-white'
            }`}
          >
            Comparar ({selectedCompareIds.length})
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 pt-28 pb-20 px-6 md:px-12 max-w-7xl mx-auto" onMouseMove={handleMouseMove}>
        
        {/* Cinematic Showcase Hero Section */}
        {activeTab === 'catalog' && (
          <section 
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="mb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#090909]/40 border border-white/5 rounded-3xl p-6 sm:p-8 md:p-12 relative overflow-hidden backdrop-blur-md select-none"
          >
            
            {/* Background lighting simulation inside Showcase */}
            <div className="absolute inset-0 floating-lens-glow opacity-60 pointer-events-none" />
            <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#00dbe9]/5 blur-3xl pointer-events-none" />

            {/* Right Column (Image/Aura) visually on top for mobile screens */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center order-first lg:order-last w-full">
              <div 
                className="relative w-64 h-64 sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-full border border-white/10 bg-[#090909] flex items-center justify-center p-4 group transition-all duration-500 shadow-2xl shadow-cyan-950/20"
                onClick={() => setSelectedProductDetail(activeHero)}
              >
                {/* Neon Aura Rings */}
                <div className="absolute inset-2 rounded-full border border-[#00dbe9]/5 animate-ping duration-3000 opacity-20" />
                <div className="absolute inset-8 rounded-full border border-white/5" />
                <div className="absolute inset-16 rounded-full bg-radial from-[#00dbe9]/10 to-transparent opacity-20 pointer-events-none" />

                {/* Simulated Lens Aperture Overlay */}
                <div className="absolute top-4 left-4 w-12 h-12 rounded-full border border-white/5 opacity-50 flex items-center justify-center font-mono text-[9px] text-gray-600">
                  f/1.6
                </div>

                {/* 3D Security Camera Vector Artwork Representation or Premium PNG Image */}
                <div 
                  className="relative z-10 flex flex-col items-center justify-center transition duration-500 group-hover:scale-105 cursor-pointer"
                >
                  <div className="absolute -top-12 text-center pointer-events-none">
                    <span className="font-mono text-[10px] text-gray-400 tracking-widest">{activeHero.quality} RES</span>
                  </div>

                  {activeHero.image ? (
                    <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 flex items-center justify-center select-none">
                      {/* Immersive backing radial glow */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#00dbe9]/10 to-blue-500/15 rounded-full blur-2xl animate-pulse pointer-events-none" />
                      <img 
                        src={activeHero.image} 
                        alt={activeHero.name}
                        referrerPolicy="no-referrer"
                        className="max-h-[120px] sm:max-h-[150px] md:max-h-[170px] max-w-full object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.85)] transition-all duration-300 z-10"
                      />
                    </div>
                  ) : (
                    <>
                      {/* Aesthetic Camera Device Base */}
                      <div className="w-16 h-8 bg-zinc-800 rounded-lg border-t-2 border-cyan-500/40 relative flex justify-center">
                        <div className="w-1.5 h-6 bg-zinc-700 absolute -bottom-4" />
                      </div>

                      {/* Camera spherical head */}
                      <div className="w-32 h-32 sm:w-36 sm:h-36 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black rounded-full border border-white/15 shadow-inner flex items-center justify-center relative my-2">
                        {/* Glowing Lens Ring */}
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-[#00dbe9]/30 flex items-center justify-center p-1.5 shadow-lg shadow-cyan-900/30">
                          {/* Deep black lens */}
                          <div className="w-full h-full bg-black rounded-full border border-zinc-800 flex items-center justify-center relative overflow-hidden">
                            {/* Lens reflection spot */}
                            <div className="absolute top-2 right-4 w-4 h-4 rounded-full bg-white/15 blur-sm" />
                            <div className="absolute bottom-2 left-6 w-3 h-3 rounded-full bg-cyan-400/20 blur-sm" />

                            {/* Camera Core Aperture */}
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#050505] border-2 border-zinc-900 flex items-center justify-center">
                              <div className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 rounded-full bg-[#00dbe9] shadow-inner shadow-[#00dbe9] flex items-center justify-center">
                                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-black" />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Sensor Indicator LED */}
                        <div className="absolute top-3 right-1/2 translate-x-1/2 flex items-center gap-1.5 bg-black/60 px-2 py-0.5 rounded-full border border-white/5">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <span className="font-mono text-[8px] text-gray-400">REC</span>
                        </div>

                        {/* Dual lens extra dot if product is double lens */}
                        {activeHero.specs.dobleLente && (
                          <div className="absolute bottom-3 right-6 w-5 h-5 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center shadow">
                            <div className="w-2 h-2 rounded-full bg-[#00dbe9]" />
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {/* Spec Text label of showcase */}
                  <span className="font-mono text-[10px] text-[#00dbe9] tracking-wider mt-2 bg-black/60 px-3 py-1 rounded-full border border-[#00dbe9]/20 select-none">
                    {activeHero.category.toUpperCase()} PREMIUM
                  </span>
                </div>

                {/* Technical data box floating - adapted for small screens */}
                <div className="absolute -bottom-4 sm:-bottom-6 bg-[#0e0e0e]/95 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border border-white/10 text-center shadow-lg w-44 sm:w-52">
                  <div className="font-mono text-[8px] sm:text-[9px] text-gray-500 uppercase">Detector de Objetos</div>
                  <div className="text-white text-[10px] sm:text-xs font-semibold flex items-center justify-center gap-1">
                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#00dbe9]" /> Inteligencia IA Activa
                  </div>
                </div>
              </div>

              {/* Mobile slide hint */}
              <span className="text-[10px] text-gray-500 font-mono block sm:hidden mt-8 animate-pulse text-center">
                ← Desliza hacia los lados para explorar modelos →
              </span>
            </div>

            {/* Left Column (Details/Metadata) */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <div className="flex items-center gap-2">
                <span className="bg-[#00dbe9]/10 text-[#00dbe9] text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded-full font-bold border border-[#00dbe9]/20">
                  FLAGSHIP SHOWCASE
                </span>
                <span className="text-gray-500 font-mono text-xs">TECNO-SELECT</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight text-white leading-tight">
                {activeHero.name} <span className="text-[#00dbe9]">{activeHero.quality}</span>
              </h1>

              <p className="text-gray-400 text-sm sm:text-base md:text-lg max-w-2xl leading-relaxed">
                {activeHero.characteristics} Un equipo inteligente con lentes de alta penetración y tecnología disuasiva de vanguardia para perímetros exigentes.
              </p>

              {/* Grid of Key Features */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-4 border-t border-white/5 max-w-xl">
                {activeHero.highlights.slice(0, 4).map((hl, i) => (
                  <div key={i} className="spec-line flex flex-col">
                    <span className="text-[9px] sm:text-[10px] uppercase font-mono tracking-wider text-[#00dbe9]">Característica {i + 1}</span>
                    <span className="text-white text-xs sm:text-sm font-medium">{hl}</span>
                  </div>
                ))}
              </div>

              {/* Action buttons with full responsiveness */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 w-full sm:w-auto">
                <button
                  onClick={() => addToCart(activeHero)}
                  className="w-full sm:w-auto bg-[#00dbe9] text-black font-mono font-bold text-xs uppercase px-6 sm:px-8 py-3.5 sm:py-4 rounded-full hover:bg-white hover:shadow-lg hover:shadow-[#00dbe9]/15 transition duration-300 active:scale-95 cursor-pointer inline-flex items-center justify-center gap-2 btn-shine-effect"
                >
                  <ShoppingCart className="w-4 h-4" /> COTIZAR ESTE EQUIPO
                </button>
                <button
                  onClick={() => handleCompareToggle(activeHero.id)}
                  className={`w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 rounded-full font-mono text-xs uppercase font-medium transition cursor-pointer border text-center ${
                    selectedCompareIds.includes(activeHero.id)
                      ? 'bg-[#00dbe9]/10 text-[#00dbe9] border-[#00dbe9]'
                      : 'bg-transparent text-gray-300 border-white/10 hover:border-white'
                  }`}
                >
                  {selectedCompareIds.includes(activeHero.id) ? '✓ SELECCIONADO PARA COMPARAR' : 'COMPARAR EQUIPO'}
                </button>
              </div>

              {/* Navigation dots to toggle flagship showcase */}
              <div className="flex items-center gap-3 pt-2">
                <span className="text-xs text-gray-500 font-mono">Modelos Destacados:</span>
                {heroCameras.map((cam, idx) => (
                  <button
                    key={cam.id}
                    onClick={() => setActiveHeroIndex(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      activeHeroIndex === idx ? 'w-10 bg-[#00dbe9]' : 'w-2.5 bg-gray-700 hover:bg-gray-500'
                    }`}
                    title={cam.name}
                  />
                ))}
              </div>
            </div>

          </section>
        )}

        {/* ----------------- CATALOG TAB ----------------- */}
        {activeTab === 'catalog' && (
          <section className="space-y-12">
            
            {/* Minimal search & filter area */}
            <div className="bg-[#090909]/80 border border-white/5 rounded-2xl p-6 md:p-8 backdrop-blur-md sticky top-16 z-30 shadow-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Search Bar */}
                <div className="lg:col-span-4 relative">
                  <Search className="w-4 h-4 text-gray-500 absolute left-4.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar EZVIZ (ej: H6c, Exterior, 3K, Batería...)"
                    className="w-full bg-[#050505] border border-white/10 rounded-full pl-11 pr-5 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00dbe9] focus:ring-1 focus:ring-[#00dbe9] transition duration-300"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-4.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Category selectors */}
                <div className="lg:col-span-8 flex flex-wrap gap-2.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                  {[
                    { id: 'all', label: 'Ver Todo' },
                    { id: 'interior', label: 'Cámaras Interior' },
                    { id: 'exterior', label: 'Exteriores 360' },
                    { id: 'bateria', label: 'A Batería / Solar' },
                    { id: 'nvr', label: 'Centros NVR' },
                    { id: 'soportes', label: 'Soportes / Brazos' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id as CategoryFilter)}
                      className={`px-4.5 py-2 rounded-full font-mono text-xs uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                        selectedCategory === cat.id
                          ? 'bg-[#00dbe9] text-black font-semibold shadow-md shadow-[#00dbe9]/10'
                          : 'bg-[#111] hover:bg-[#181818] text-gray-300 hover:text-white border border-white/5'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Advanced Sub-Filters Accent Drawer */}
              <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-6 border-t border-white/5">
                <div className="flex flex-wrap items-center gap-6 text-sm text-gray-400">
                  <div className="flex items-center gap-2 font-mono text-xs text-gray-400">
                    <Sliders className="w-3.5 h-3.5 text-[#00dbe9]" /> RESOLUCIÓN:
                  </div>

                  <div className="flex items-center gap-3">
                    {[
                      { id: 'all', label: 'Todas' },
                      { id: '1080p', label: 'Full HD' },
                      { id: '2k-3k', label: '2K & 3K High-Res' },
                      { id: '4k-up', label: '4K - 5MP - 8MP Elite' }
                    ].map((res) => (
                      <button
                        key={res.id}
                        onClick={() => setSelectedResolution(res.id)}
                        className={`text-xs px-3 py-1 rounded transition ${
                          selectedResolution === res.id
                            ? 'text-[#00dbe9] bg-[#00dbe9]/10 font-bold'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        {res.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Checkbox toggle controls for advanced filters */}
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={onlyShowAlexa}
                      onChange={(e) => setOnlyShowAlexa(e.target.checked)}
                      className="rounded border-zinc-800 bg-zinc-950 text-[#00dbe9] focus:ring-[#00dbe9] focus:ring-offset-black w-4 h-4"
                    />
                    Compatible con Alexa
                  </label>
                  <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={onlyShowTwoWayAudio}
                      onChange={(e) => setOnlyShowTwoWayAudio(e.target.checked)}
                      className="rounded border-zinc-800 bg-zinc-950 text-[#00dbe9] focus:ring-[#00dbe9] focus:ring-offset-black w-4 h-4"
                    />
                    Audio Bidireccional
                  </label>
                </div>
              </div>

              {/* Search count info */}
              <div className="flex items-center justify-between mt-4 text-xs text-gray-500 font-mono">
                <span>Resultados: {filteredProducts.length} de {EZVIZ_PRODUCTS.length} equipos</span>
                {(searchTerm || selectedCategory !== 'all' || selectedResolution !== 'all' || onlyShowAlexa || onlyShowTwoWayAudio) && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCategory('all');
                      setSelectedResolution('all');
                      setOnlyShowAlexa(false);
                      setOnlyShowTwoWayAudio(false);
                    }}
                    className="text-[#00dbe9] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Limpiar filtros
                  </button>
                )}
              </div>
            </div>

            {/* Catalog Grid View */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-[#090909]/40 border border-white/5 rounded-3xl backdrop-blur-md space-y-4">
                <Info className="w-12 h-12 text-[#00dbe9] mx-auto animate-bounce" />
                <h3 className="text-xl font-bold text-white">No se encontraron cámaras de seguridad</h3>
                <p className="text-gray-500 max-w-md mx-auto text-sm">
                  Prueba modificando tus términos de búsqueda o desactivando los filtros avanzados de Alexa o Audio Bidireccional.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                    setSelectedResolution('all');
                    setOnlyShowAlexa(false);
                    setOnlyShowTwoWayAudio(false);
                  }}
                  className="px-5 py-2 bg-[#111] hover:bg-[#222] border border-white/5 rounded-full font-mono text-xs text-[#00dbe9]"
                >
                  Reiniciar filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {filteredProducts.map((product) => {
                  const isCompareSelected = selectedCompareIds.includes(product.id);
                  const isCartAdded = inquiryCart.some(item => item.product.id === product.id);
                  const cartItem = inquiryCart.find(item => item.product.id === product.id);

                  return (
                    <div
                      key={product.id}
                      className="group relative flex flex-col bg-[#090909]/70 rounded-3xl border border-white/5 overflow-hidden transition-luxury premium-border-glow p-6"
                    >
                      {/* Tonal background color according to category */}
                      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-cyan-950/20 blur-2xl group-hover:bg-[#00dbe9]/10 transition-colors duration-500 pointer-events-none" />

                      {/* Header Badge */}
                      <div className="flex justify-between items-start mb-6 z-10">
                        <div>
                          <span className={`inline-block text-[9px] font-mono font-bold tracking-widest uppercase px-2.5 py-1 rounded-full border ${
                            product.category === 'interior' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            product.category === 'exterior' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            product.category === 'bateria' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                            'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          }`}>
                            {product.category === 'exterior' ? 'Exterior 360' : product.category}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono text-xs font-bold text-[#00dbe9] bg-[#00dbe9]/10 px-2.5 py-1 rounded">
                            {product.quality}
                          </span>
                        </div>
                      </div>

                      {/* Premium Floating Image or Optical Vector Silhouette */}
                      <div 
                        className="relative w-full h-[180px] mb-5 bg-[#0e0e11]/80 border border-white/5 rounded-2xl flex items-center justify-center p-4 overflow-hidden group/img cursor-pointer"
                        onClick={() => setSelectedProductDetail(product)}
                      >
                        {/* Immersive backing radial glow */}
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.1)_0%,transparent_70%)] pointer-events-none" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 bg-blue-500/5 rounded-full blur-xl group-hover/img:bg-blue-500/10 transition-all duration-500 pointer-events-none" />
                        
                        {product.image ? (
                          <img 
                            src={product.image} 
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="max-h-[140px] max-w-full object-contain filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover/img:scale-105"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center space-y-2 text-white/20 group-hover/img:text-blue-400/40 transition-colors duration-500">
                            <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                              <circle cx="12" cy="13" r="4"/>
                              <circle cx="12" cy="13" r="1.5" className="fill-current text-blue-500/30 group-hover/img:text-blue-500/50" />
                            </svg>
                            <span className="text-[8px] font-mono tracking-widest uppercase">Optics Vector</span>
                          </div>
                        )}
                        
                        {/* Vector hud markings */}
                        <div className="absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-white/10 group-hover/img:border-blue-500/40 transition-colors pointer-events-none" />
                        <div className="absolute top-3 right-3 w-3.5 h-3.5 border-t border-r border-white/10 group-hover/img:border-blue-500/40 transition-colors pointer-events-none" />
                        <div className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l border-white/10 group-hover/img:border-blue-500/40 transition-colors pointer-events-none" />
                        <div className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-white/10 group-hover/img:border-blue-500/40 transition-colors pointer-events-none" />
                      </div>

                      {/* Title & Characteristics */}
                      <div className="space-y-2 mb-4">
                        <h3 
                          className="font-display text-xl font-bold text-white group-hover:text-[#00dbe9] transition duration-300 cursor-pointer"
                          onClick={() => setSelectedProductDetail(product)}
                        >
                          {product.name}
                        </h3>
                        <div className="text-gray-400 text-xs leading-normal">
                          <p className={expandedProducts[product.id] ? 'whitespace-normal text-gray-300 font-light' : 'line-clamp-2'}>
                            {product.characteristics}
                          </p>
                          <button
                            onClick={() => toggleExpandProduct(product.id)}
                            className="text-[#00dbe9] hover:underline mt-1.5 font-mono text-[9px] uppercase tracking-wider block cursor-pointer transition select-none"
                          >
                            {expandedProducts[product.id] ? '▲ Ocultar Datos' : '▼ Ver Características'}
                          </button>
                        </div>
                      </div>

                      {/* Premium Technical Line-Highlight Details */}
                      <div className="space-y-2 border-t border-white/5 py-4 my-auto">
                        {product.highlights.slice(0, 3).map((hl, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-gray-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#00dbe9]/80 shrink-0" />
                            <span className="line-clamp-1">{hl}</span>
                          </div>
                        ))}
                      </div>

                      {/* Footer Actions / Dynamic Quantity Picker on Card */}
                      <div className="mt-8 pt-4 border-t border-white/5 space-y-4">
                        {/* Dynamic Cart Control */}
                        {isCartAdded ? (
                          <div className="flex items-center justify-between gap-2 bg-[#050505] p-1 rounded-full border border-zinc-800">
                            <button
                              onClick={() => {
                                if (cartItem) updateCartQuantity(product.id, cartItem.quantity - 1);
                              }}
                              className="w-8 h-8 rounded-full bg-zinc-900 border border-white/5 hover:bg-zinc-800 hover:text-red-400 font-bold transition flex items-center justify-center cursor-pointer text-xs"
                            >
                              -
                            </button>
                            <span className="font-mono text-xs text-white font-bold">
                              {cartItem?.quantity} {cartItem?.quantity === 1 ? 'unidad' : 'unidades'}
                            </span>
                            <button
                              onClick={() => {
                                if (cartItem) updateCartQuantity(product.id, cartItem.quantity + 1);
                              }}
                              className="w-8 h-8 rounded-full bg-zinc-900 border border-white/5 hover:bg-zinc-800 hover:text-[#00dbe9] font-bold transition flex items-center justify-center cursor-pointer text-xs"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(product)}
                            className="w-full bg-transparent hover:bg-white border-2 border-[#00dbe9] hover:border-white text-[#00dbe9] hover:text-black font-mono font-bold text-xs uppercase py-2.5 rounded-full transition duration-300 flex items-center justify-center gap-2 cursor-pointer btn-shine-effect"
                          >
                            <ShoppingCart className="w-4 h-4" /> Agregar A Cotizar
                          </button>
                        )}

                        <div className="flex items-center justify-between gap-2 text-xs">
                          {/* Info Button */}
                          <button
                            onClick={() => setSelectedProductDetail(product)}
                            className="text-gray-400 hover:text-[#00dbe9] flex items-center gap-1 transition cursor-pointer"
                          >
                            <Sliders className="w-3.5 h-3.5" /> Ficha técnica
                          </button>

                          {/* Compare Toggle Button */}
                          <button
                            onClick={() => handleCompareToggle(product.id)}
                            className={`flex items-center gap-1 transition cursor-pointer ${
                              isCompareSelected ? 'text-[#00dbe9] font-bold' : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            {isCompareSelected ? '✓ Comparando' : '+ Comparar'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ----------------- SMART SECURITY ADVISOR TAB ----------------- */}
        {activeTab === 'advisor' && (
          <section className="max-w-3xl mx-auto space-y-12">
            
            {/* Header intro */}
            <div className="text-center space-y-4">
              <span className="inline-flex bg-[#00dbe9]/10 text-[#00dbe9] text-[10px] uppercase tracking-widest font-mono font-bold px-4 py-1.5 rounded-full border border-[#00dbe9]/20">
                <Sparkles className="w-3.5 h-3.5 inline mr-1 text-[#00dbe9]" /> ASESORÍA DE SEGURIDAD INTELIGENTE
              </span>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-white">
                Encuentra tu Cámara Perfecta EZVIZ.
              </h2>
              <p className="text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
                Responde 4 preguntas breves sobre tus necesidades de cobertura residencial o comercial. Nuestro sistema analizará las 24 cámaras del catálogo y te sugerirá las 3 opciones con mejor acoplamiento.
              </p>
            </div>

            {/* Advisor Wizard Card */}
            <div className="bg-[#090909]/60 border border-white/5 rounded-3xl p-8 md:p-12 relative overflow-hidden backdrop-blur-md">
              
              <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-[#00dbe9]/20 via-[#00dbe9] to-[#00dbe9]/20" style={{ width: `${(advisorStep / 4) * 100}%` }} />

              {!advisorSubmitted ? (
                <div className="space-y-8">
                  {/* Step header indicator */}
                  <div className="flex items-center justify-between text-xs font-mono text-gray-500">
                    <span>Cuestionario interactivo</span>
                    <span className="text-[#00dbe9]">Paso {advisorStep} de 4</span>
                  </div>

                  {/* STEP 1: Area */}
                  {advisorStep === 1 && (
                    <div className="space-y-6">
                      <h3 className="font-display text-xl md:text-2xl font-bold text-white">
                        ¿Qué área del inmueble deseas vigilar principalmente?
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          {
                            key: 'interior',
                            title: 'Interiores del Inmueble',
                            desc: 'Habitaciones, salas, oficinas, pasadizos cerrados. Discreción y estética compacta.'
                          },
                          {
                            key: 'exterior',
                            title: 'Exteriores Expuestos',
                            desc: 'Patios, fachadas, portones, cocheras. Requieren protección IP alta para sol/lluvia extrema.'
                          },
                          {
                            key: 'both',
                            title: 'Ambos Entornos',
                            desc: 'Sistemas múltiples o híbridos para interior y exterior coordinados.'
                          }
                        ].map((opt) => (
                          <div
                            key={opt.key}
                            onClick={() => {
                              setAdvisorAnswers(prev => ({ ...prev, area: opt.key as any }));
                              setAdvisorStep(2);
                            }}
                            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                              advisorAnswers.area === opt.key
                                ? 'bg-[#00dbe9]/10 border-[#00dbe9] text-white'
                                : 'bg-transparent border-white/5 hover:border-white/15 text-gray-300'
                            }`}
                          >
                            <h4 className="font-bold text-sm text-white mb-2">{opt.title}</h4>
                            <p className="text-gray-400 text-xs leading-relaxed">{opt.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 2: Power Option */}
                  {advisorStep === 2 && (
                    <div className="space-y-6">
                      <h3 className="font-display text-xl md:text-2xl font-bold text-white">
                        ¿Tienes tomacorrientes eléctricos o cableado cerca del punto de anclaje?
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          {
                            key: 'wired',
                            title: 'Sí, Tengo Enchufes',
                            desc: 'Cámaras con alimentación por cable fija permanente. Grabación continua sin límite.'
                          },
                          {
                            key: 'battery',
                            title: 'No, Prefiero Inalámbrico a Batería',
                            desc: 'Fácil instalación sin taladrar cables. Baterías recargables de larga duración (de 20 a 120 días).'
                          },
                          {
                            key: 'solar',
                            title: 'Energía Solar / 4G Autónoma',
                            desc: 'Perfecto para techos remotos, fincas o postes sin Wi-Fi ni enchufes. Incluye Panel Solar y soporte solar.'
                          }
                        ].map((opt) => (
                          <div
                            key={opt.key}
                            onClick={() => {
                              setAdvisorAnswers(prev => ({ ...prev, power: opt.key as any }));
                              setAdvisorStep(3);
                            }}
                            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                              advisorAnswers.power === opt.key
                                ? 'bg-[#00dbe9]/10 border-[#00dbe9] text-white'
                                : 'bg-transparent border-white/5 hover:border-white/15 text-gray-300'
                            }`}
                          >
                            <h4 className="font-bold text-sm text-white mb-2">{opt.title}</h4>
                            <p className="text-gray-400 text-xs leading-relaxed">{opt.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 3: Movement Option */}
                  {advisorStep === 3 && (
                    <div className="space-y-6">
                      <h3 className="font-display text-xl md:text-2xl font-bold text-white">
                        ¿Qué tipo de movimiento o cobertura necesitas que realice la cámara?
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          {
                            key: 'pan-tilt',
                            title: 'Giratorias Inteligentes 360°',
                            desc: 'Ideal para vigilar todo el perímetro con un solo lente motorizado controlado desde tu celular.'
                          },
                          {
                            key: 'static',
                            title: 'Cámaras Estáticas Fijas',
                            desc: 'Ideal para apuntar fijamente a un punto crítico en específico como ingresos, portones o cajas registradoras.'
                          },
                          {
                            key: 'any',
                            title: 'No Tengo Preferencia',
                            desc: 'Deseo ver las opciones óptimas de ambas tecnologías de seguridad.'
                          }
                        ].map((opt) => (
                          <div
                            key={opt.key}
                            onClick={() => {
                              setAdvisorAnswers(prev => ({ ...prev, movement: opt.key as any }));
                              setAdvisorStep(4);
                            }}
                            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                              advisorAnswers.movement === opt.key
                                ? 'bg-[#00dbe9]/10 border-[#00dbe9] text-white'
                                : 'bg-transparent border-white/5 hover:border-white/15 text-gray-300'
                            }`}
                          >
                            <h4 className="font-bold text-sm text-white mb-2">{opt.title}</h4>
                            <p className="text-gray-400 text-xs leading-relaxed">{opt.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEP 4: Recording System */}
                  {advisorStep === 4 && (
                    <div className="space-y-6">
                      <h3 className="font-display text-xl md:text-2xl font-bold text-white">
                        ¿Cómo deseas almacenar los videos grabados?
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          {
                            key: 'card',
                            title: 'Memoria MicroSD Interna',
                            desc: 'Grabación local simplificada en la misma cámara. Sin costos mensuales de equipamiento adicional.'
                          },
                          {
                            key: 'nvr',
                            title: 'Disco Duro Centralizado (NVR)',
                            desc: 'Soporte físico centralizado para múltiples cámaras. Mantiene grabaciones a salvo aunque dañen la cámara.'
                          },
                          {
                            key: 'both',
                            title: 'Ambos / MicroSD + Cloud',
                            desc: 'Deseo seguridad redundante para mi sistema comercial o del hogar.'
                          }
                        ].map((opt) => (
                          <div
                            key={opt.key}
                            onClick={() => {
                              setAdvisorAnswers(prev => ({ ...prev, recording: opt.key as any }));
                              // Compile and submit recommendation
                              setAdvisorSubmitted(true);
                            }}
                            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                              advisorAnswers.recording === opt.key
                                ? 'bg-[#00dbe9]/10 border-[#00dbe9] text-white'
                                : 'bg-transparent border-white/5 hover:border-white/15 text-gray-300'
                            }`}
                          >
                            <h4 className="font-bold text-sm text-white mb-2">{opt.title}</h4>
                            <p className="text-gray-400 text-xs leading-relaxed">{opt.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Wizard control buttons */}
                  <div className="flex justify-between items-center pt-8 border-t border-white/5 font-mono text-xs">
                    <button
                      onClick={() => {
                        if (advisorStep > 1) setAdvisorStep(advisorStep - 1);
                      }}
                      disabled={advisorStep === 1}
                      className="px-6 py-2 rounded-full border border-white/1.0 text-gray-400 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Atrás
                    </button>
                    <button
                      onClick={handleResetAdvisor}
                      className="text-gray-500 hover:text-red-400 cursor-pointer"
                    >
                      Reiniciar cuestionario
                    </button>
                  </div>
                </div>
              ) : (
                /* Advisor Recommendations Screen */
                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-6 gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                        🎉 ¡Tus Opciones Ideales Listas!
                      </h3>
                      <p className="text-sm text-gray-400">
                        Evaluamos las necesidades de tu casa o negocio y las emparejamos con el ecosistema de M-Cam Seguridad.
                      </p>
                    </div>
                    <button
                      onClick={handleResetAdvisor}
                      className="shrink-0 bg-zinc-900 border border-white/10 hover:border-white text-white px-5 py-2.5 rounded-full font-mono text-xs cursor-pointer active:scale-95 transition"
                    >
                      🔄 Analizar con Nuevas Respuestas
                    </button>
                  </div>

                  {/* Recommendations Display */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {advisorRecommendations.map((product, idx) => {
                      const isCartAdded = inquiryCart.some(item => item.product.id === product.id);

                      return (
                        <div
                          key={product.id}
                          className="relative flex flex-col bg-black/60 rounded-2xl border-2 border-[#00dbe9]/30 p-6 shadow-xl shadow-cyan-950/10 hover:border-[#00dbe9] transition-all"
                        >
                          {/* Match Indicator Tag */}
                          <div className="absolute top-4 left-4">
                            <span className="bg-[#00dbe9] text-black font-mono text-[9px] font-extrabold px-3 py-1 rounded-full uppercase">
                              ★ MATCH {idx + 1 === 1 ? 'PRINCIPAL' : `ALT- ${idx}`}
                            </span>
                          </div>

                          <div className="absolute top-4 right-4">
                            <span className="font-mono text-xs font-bold text-cyan-400">
                              {product.quality}
                            </span>
                          </div>

                          {/* Compact Match Camera Image or Silhouette Placeholder */}
                          <div 
                            className="relative w-full h-[120px] bg-[#0e0e11]/90 border border-white/5 rounded-xl flex items-center justify-center p-2 mt-8 overflow-hidden group/adv-img cursor-pointer"
                            onClick={() => setSelectedProductDetail(product)}
                          >
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.08)_0%,transparent_70%)] pointer-events-none" />
                            {product.image ? (
                              <img 
                                src={product.image} 
                                alt={product.name}
                                referrerPolicy="no-referrer"
                                className="max-h-[95px] max-w-full object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover/adv-img:scale-105"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center space-y-1 text-white/20 group-hover/adv-img:text-blue-400/30 transition-colors duration-500">
                                <svg className="w-9 h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                                  <circle cx="12" cy="13" r="4"/>
                                </svg>
                                <span className="text-[7.5px] font-mono tracking-widest uppercase text-white/30">Optics Vector</span>
                              </div>
                            )}
                          </div>

                          <div className="mt-4 mb-4">
                            <h4 className="font-display font-bold text-lg text-white mb-2">{product.name}</h4>
                            <span className="text-[10px] font-mono tracking-widest text-[#00dbe9]/80 uppercase block mb-3">
                              CATEGORÍA: {product.category.toUpperCase()}
                            </span>
                            <div className="text-gray-400 text-xs leading-normal">
                              <p className={expandedProducts[product.id] ? 'whitespace-normal text-gray-300 font-light' : 'line-clamp-2'}>
                                {product.characteristics}
                              </p>
                              <button
                                onClick={() => toggleExpandProduct(product.id)}
                                className="text-[#00dbe9] hover:underline mt-1.5 font-mono text-[9px] uppercase tracking-wider block cursor-pointer transition select-none"
                              >
                                {expandedProducts[product.id] ? '▲ Ocultar Datos' : '▼ Ver Características'}
                              </button>
                            </div>
                          </div>

                          {/* Matching logic tags */}
                          <div className="space-y-1.5 border-t border-white/5 pt-4 my-auto">
                            <div className="font-mono text-[9.5px] text-gray-500 uppercase tracking-wider mb-2">Puntos clave:</div>
                            {product.highlights.slice(0, 3).map((hl, i) => (
                              <div key={i} className="flex items-center gap-1.5 text-xs text-gray-300">
                                <Check className="w-3.5 h-3.5 text-green-400 shrink-0" />
                                <span className="line-clamp-1">{hl}</span>
                              </div>
                            ))}
                          </div>

                          <div className="pt-6 border-t border-white/5 mt-6 gap-3">
                            {isCartAdded ? (
                              <div className="bg-cyan-950/30 text-[#00dbe9] border border-[#00dbe9]/20 text-center text-xs font-bold py-2.5 rounded-full">
                                ✓ Agregado a la Lista
                              </div>
                            ) : (
                              <button
                                onClick={() => addToCart(product)}
                                className="w-full bg-[#00dbe9] text-black font-mono font-bold text-xs uppercase py-2.5 rounded-full hover:bg-white transition duration-300 cursor-pointer"
                              >
                                Añadir a Cotizador
                              </button>
                            )}

                            <button
                              onClick={() => setSelectedProductDetail(product)}
                              className="w-full mt-2 border border-white/10 text-gray-400 hover:text-white font-mono text-xs py-2 rounded-full transition cursor-pointer"
                            >
                              Ver detalles técnicos
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Next guide */}
                  <div className="bg-[#0e0e0e] border border-white/5 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 transition text-center md:text-left mt-8">
                    <div className="space-y-1">
                      <h4 className="text-white font-bold text-sm flex items-center justify-center md:justify-start gap-2">
                        📋 ¿Estás listo para enviar tu consulta?
                      </h4>
                      <p className="text-gray-400 text-xs">
                        Agrega los equipos que desees a la lista y dales click para enviar tu solicitud directa a M-Cam Seguridad vía WhatsApp.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setShowCartDrawer(true);
                      }}
                      className="bg-transparent border border-[#00dbe9] hover:bg-[#00dbe9] text-[#00dbe9] hover:text-black font-mono font-bold text-xs uppercase px-6 py-2.5 rounded-full transition shrink-0 cursor-pointer"
                    >
                      Abrir Mi Cotización
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ----------------- COMPARE PRODUCTS TAB ----------------- */}
        {activeTab === 'compare' && (
          <section className="space-y-12">
            
            {/* Header */}
            <div className="text-center space-y-4">
              <span className="inline-flex bg-[#00dbe9]/10 text-[#00dbe9] text-[10px] uppercase tracking-widest font-mono font-bold px-4 py-1.5 rounded-full border border-[#00dbe9]/20">
                COMPARADOR TÉCNICO DE COBERTURA
              </span>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-white font-semibold">
                Análisis Dual y Triple EZVIZ.
              </h2>
              <p className="text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
                Selecciona hasta 3 cámaras de seguridad en el catálogo para confrontar su resolución y capacidades técnicas cara a cara.
              </p>
            </div>

            {selectedCompareIds.length === 0 ? (
              <div className="text-center py-20 bg-[#090909]/40 border border-white/5 rounded-3xl backdrop-blur-md space-y-4 max-w-2xl mx-auto">
                <Sliders className="w-12 h-12 text-[#00dbe9] mx-auto animate-bounce" />
                <h3 className="text-xl font-bold text-white">Comparador Vacío</h3>
                <p className="text-gray-400 text-xs leading-relaxed max-w-md mx-auto">
                  Por favor, ve al catálogo de cámaras y selecciona "Comparar" en los modelos de tu interés. Así podrás validar diferencias críticas de manera ultrafluida.
                </p>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="px-6 py-3 bg-[#00dbe9] text-black font-mono font-bold text-xs uppercase rounded-full cursor-pointer transition hover:bg-white"
                >
                  Ir al catálogo
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Clear all comparison button */}
                <div className="flex justify-end">
                  <button
                    onClick={() => setSelectedCompareIds([])}
                    className="text-xs text-red-400 hover:underline flex items-center gap-1.5 cursor-pointer font-mono uppercase"
                  >
                    <X className="w-3.5 h-3.5" /> Limpiar comparador
                  </button>
                </div>

                {/* Main comparison matrix table responsive container */}
                <div className="bg-[#090909]/80 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md overflow-x-auto shadow-2xl">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-white/5 font-mono text-[10px] text-gray-500 uppercase">
                        <th className="p-6 bg-black/40 w-1/4">Especificación</th>
                        {selectedCompareProducts.map((product) => (
                          <th key={product.id} className="p-6 relative group border-l border-white/5">
                            <div className="space-y-2">
                              <div className="flex justify-between items-start">
                                <span className="bg-[#111] text-gray-400 text-[8px] font-bold tracking-widest px-2 py-0.5 rounded uppercase">
                                  {product.category}
                                </span>
                                <button
                                  onClick={() => handleCompareToggle(product.id)}
                                  className="text-gray-500 hover:text-red-400 transition"
                                  title="Quitar de la comparación"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                              <h4 className="font-display font-bold text-white text-base group-hover:text-[#00dbe9] transition">
                                {product.name}
                              </h4>
                              <p className="font-mono text-xs text-[#00dbe9] font-bold">
                                Calidad: {product.quality}
                              </p>
                            </div>
                          </th>
                        ))}
                        {/* Empty states columns up to 3 */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <th key={`empty-${i}`} className="p-6 text-center text-gray-600 bg-[#050505]/40 border-l border-white/5">
                            <div className="space-y-2 py-6">
                              <HelpCircle className="w-8 h-8 mx-auto opacity-20" />
                              <span className="font-mono text-xs text-gray-600 block">Ranura Vacía</span>
                              <button
                                onClick={() => setActiveTab('catalog')}
                                className="text-[10px] text-cyan-400/60 hover:text-cyan-400 font-mono transition"
                              >
                                + Agregar equipo
                              </button>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-xs text-gray-300">
                      
                      {/* Row 1: Characteristics */}
                      <tr>
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-400 bg-black/20 font-bold">Descripción Corta</td>
                        {selectedCompareProducts.map((p) => (
                          <td key={p.id} className="p-6 border-l border-white/5 text-gray-300 leading-relaxed font-light">
                            {p.characteristics}
                          </td>
                        ))}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-desc-${i}`} className="p-6 bg-[#050505]/20 border-l border-white/5" />
                        ))}
                      </tr>

                      {/* Row 2: Rotating Feature */}
                      <tr>
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-400 bg-black/20 font-bold">¿Es motorizada / gira?</td>
                        {selectedCompareProducts.map((p) => (
                          <td key={p.id} className="p-6 border-l border-white/5">
                            {p.specs.giratoria ? (
                              <div className="flex items-center gap-2 text-white font-bold">
                                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                                🔄 Giratoria Inteligente (340°-360°)
                              </div>
                            ) : (
                              <span className="text-gray-500">Estática Fija</span>
                            )}
                          </td>
                        ))}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-rot-${i}`} className="p-6 bg-[#050505]/20 border-l border-white/5" />
                        ))}
                      </tr>

                      {/* Row 3: Two Way Audio */}
                      <tr>
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-400 bg-black/20 font-bold">Audio Bidireccional</td>
                        {selectedCompareProducts.map((p) => (
                          <td key={p.id} className="p-6 border-l border-white/5">
                            {p.specs.audioBidireccional ? (
                              <div className="flex items-center gap-2 text-green-400 font-semibold">
                                <Volume2 className="w-4 h-4" /> Doble vía (Altavoz + Micro)
                              </div>
                            ) : (
                              <span className="text-gray-500">Solo Escucha / Silenciosa</span>
                            )}
                          </td>
                        ))}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-aud-${i}`} className="p-6 bg-[#050505]/20 border-l border-white/5" />
                        ))}
                      </tr>

                      {/* Row 4: Night Color Vision */}
                      <tr>
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-400 bg-black/20 font-bold">Visión Nocturna en Color</td>
                        {selectedCompareProducts.map((p) => (
                          <td key={p.id} className="p-6 border-l border-white/5">
                            {p.specs.visionNocturnaColor ? (
                              <div className="flex items-center gap-2 text-[#00dbe9] font-semibold">
                                <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" /> Visión Nocturna en Color Activa
                              </div>
                            ) : (
                              <span className="text-gray-400">Infrarroja Blanca-Negra tradicional</span>
                            )}
                          </td>
                        ))}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-ncv-${i}`} className="p-6 bg-[#050505]/20 border-l border-white/5" />
                        ))}
                      </tr>

                      {/* Row 5: Battery / Power */}
                      <tr>
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-400 bg-black/20 font-bold">Alimentación / Batería</td>
                        {selectedCompareProducts.map((p) => (
                          <td key={p.id} className="p-6 border-l border-white/5">
                            {p.specs.bateria ? (
                              <div className="flex items-center gap-2 text-green-400 font-semibold">
                                <Battery className="w-4 h-4 text-green-400 animate-pulse" /> 100% Inalámbrica a Batería
                              </div>
                            ) : (
                              <span className="text-gray-400">Energía por Tomacorriente normal</span>
                            )}
                          </td>
                        ))}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-pwr-${i}`} className="p-6 bg-[#050505]/20 border-l border-white/5" />
                        ))}
                      </tr>

                      {/* Row 6: Active alarms */}
                      <tr>
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-400 bg-black/20 font-bold">Alarma de Activación</td>
                        {selectedCompareProducts.map((p) => (
                          <td key={p.id} className="p-6 border-l border-white/5">
                            {p.specs.alarma ? (
                              <div className="flex items-center gap-2 text-red-400 font-semibold">
                                <Bell className="w-4 h-4 animate-bounce" /> Sirena y estrobo de defensa activa
                              </div>
                            ) : (
                              <span className="text-gray-500">Solo alertas al celular discretas</span>
                            )}
                          </td>
                        ))}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-ala-${i}`} className="p-6 bg-[#050505]/20 border-l border-white/5" />
                        ))}
                      </tr>

                      {/* Row 7: Smart features & Alexa */}
                      <tr>
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-400 bg-black/20 font-bold">Alexa & Asistentes Inteligentes</td>
                        {selectedCompareProducts.map((p) => (
                          <td key={p.id} className="p-6 border-l border-white/5">
                            {p.specs.alexaComp ? (
                              <span className="text-white font-semibold flex items-center gap-1.5">
                                <Wifi className="w-4 h-4 text-blue-400 animate-pulse" /> Compatible con Alexa Echo Show
                              </span>
                            ) : (
                              <span className="text-gray-500">Compatible App EZVIZ regular</span>
                            )}
                          </td>
                        ))}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-alx-${i}`} className="p-6 bg-[#050505]/20 border-l border-white/5" />
                        ))}
                      </tr>

                      {/* Row 8: Highlights */}
                      <tr>
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-400 bg-black/20 font-bold">Especificaciones Clave</td>
                        {selectedCompareProducts.map((p) => (
                          <td key={p.id} className="p-6 border-l border-white/5">
                            <ul className="space-y-1 text-xs text-gray-300">
                              {p.highlights.map((hl, k) => (
                                <li key={k} className="flex items-center gap-1">
                                  <span className="inline-block w-1 h-3 bg-[#00dbe9] mr-1.5" />
                                  {hl}
                                </li>
                              ))}
                            </ul>
                          </td>
                        ))}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-hlp-${i}`} className="p-6 bg-[#050505]/20 border-l border-white/5" />
                        ))}
                      </tr>

                      {/* Add Action Column Row */}
                      <tr className="bg-black/10">
                        <td className="p-6 font-mono text-[10px] uppercase text-gray-500 font-bold">Acción</td>
                        {selectedCompareProducts.map((p) => {
                          const isCartAdded = inquiryCart.some(item => item.product.id === p.id);
                          return (
                            <td key={p.id} className="p-6 border-l border-white/5 text-center">
                              {isCartAdded ? (
                                <span className="text-[#00dbe9] font-mono text-xs font-bold block py-2 bg-cyan-950/20 rounded-full border border-cyan-800/10">
                                  ✓ Agregado
                                </span>
                              ) : (
                                <button
                                  onClick={() => addToCart(p)}
                                  className="w-full bg-[#00dbe9] text-black font-mono font-bold text-xs uppercase py-2.5 rounded-full hover:bg-white transition duration-300 cursor-pointer"
                                >
                                  Inyectar a Lista
                                </button>
                              )}
                            </td>
                          );
                        })}
                        {/* Empty fills */}
                        {Array.from({ length: Math.max(0, 3 - selectedCompareProducts.length) }).map((_, i) => (
                          <td key={`empty-act-${i}`} className="p-6 border-l border-white/5" />
                        ))}
                      </tr>

                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

      </main>

      {/* ----------------- SIDE DRAWER: QUOTE SHOPPING LIST ----------------- */}
      <AnimatePresence>
        {showCartDrawer && (
          <>
            {/* Backdrop lock */}
            <div
              className="fixed inset-0 bg-black/65 z-40 backdrop-blur-sm transition-opacity"
              onClick={() => setShowCartDrawer(false)}
            />

            {/* Panel Drawer container */}
            <div className="fixed top-0 right-0 h-full w-full sm:max-w-md bg-[#090909] border-l border-white/5 shadow-2xl z-50 flex flex-col transition-luxury">
              
              {/* Drawer Header */}
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/40">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded bg-[#00dbe9]/10 border border-[#00dbe9]/20 text-[#00dbe9]">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">Mi Lista de Consulta</h3>
                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">EZVIZ M-Cam Seguridad</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCartDrawer(false)}
                  className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/5 cursor-pointer transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Drawer Body scrollable listing */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {inquiryCart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center p-4">
                      <Camera className="w-8 h-8 text-gray-600 animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-white font-bold text-sm">Tu cotizador está vacío</h4>
                      <p className="text-gray-400 text-xs max-w-xs leading-normal">
                        Continúa navegando las 24 cámaras EZVIZ de alta gama y agrega las de tu interés para automatizar tu solicitud de WhatsApp.
                      </p>
                    </div>
                    <button
                      onClick={() => { setShowCartDrawer(false); setActiveTab('catalog'); }}
                      className="px-6 py-2.5 bg-zinc-900 border border-white/10 text-white rounded-full font-mono text-xs hover:border-white transition cursor-pointer"
                    >
                      Explorar equipos
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#00dbe9] block">Cámaras pre-seleccionadas:</span>
                    <div className="space-y-3.5">
                      {inquiryCart.map((item) => (
                        <div
                          key={item.product.id}
                          className="flex gap-4 bg-[#111]/80 border border-white/5 p-4 rounded-2xl relative"
                        >
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="absolute top-3 right-3 text-gray-500 hover:text-red-400 cursor-pointer"
                            title="Quitar"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>

                          {/* Minimal geometric placeholder icon mimicking custom camera product image */}
                          <div className="w-12 h-12 bg-black rounded-xl border border-white/10 flex items-center justify-center shrink-0 overflow-hidden relative group-hover:border-[#00dbe9]/35">
                            {item.product.image ? (
                              <img 
                                src={item.product.image} 
                                alt={item.product.name}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center text-[#00dbe9]/60">
                                <span className="font-mono text-[8px] font-bold tracking-tight">{item.product.category === 'exterior' ? 'OUT' : 'IN'}</span>
                                <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-500" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 space-y-1.5 pr-4">
                            <span className="font-mono text-[9px] font-bold text-cyan-400 bg-[#00dbe9]/10 px-1.5 py-0.5 rounded uppercase">
                              {item.product.quality}
                            </span>
                            <h4 className="text-white font-bold text-xs leading-tight">{item.product.name}</h4>
                            
                            {/* Quantity Controls inside lists */}
                            <div className="flex items-center gap-3 pt-1">
                              <span className="text-xs text-gray-500 font-mono">Unidades:</span>
                              <div className="flex items-center gap-1.5 bg-black p-0.5 rounded-md border border-white/5">
                                <button
                                  onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                                  className="w-5 h-5 text-gray-400 hover:text-red-400 text-xs font-bold leading-none cursor-pointer"
                                >
                                  -
                                </button>
                                <span className="font-mono text-xs text-white px-1.5">{item.quantity}</span>
                                <button
                                  onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                                  className="w-5 h-5 text-gray-400 hover:text-[#00dbe9] text-xs font-bold leading-none cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Customer Info Form details to attach to WhatsApp */}
                    <div className="border-t border-white/5 pt-6 mt-6 space-y-4">
                      <span className="font-mono text-[9px] uppercase tracking-wider text-[#00dbe9] block">Datos del Cliente (Opcional):</span>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1.5">Nombre Completo</label>
                          <input
                            type="text"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="Ej: Luis Sandoval"
                            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#00dbe9]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1.5">Ciudad de Envío</label>
                            <input
                              type="text"
                              value={clientCity}
                              onChange={(e) => setClientCity(e.target.value)}
                              placeholder="Ej: Arequipa"
                              className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#00dbe9]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1.5">Ubicación Obra</label>
                            <select
                              value={clientCity === 'Arequipa' ? 'Cerro Colorado' : 'Otro'}
                              onChange={(e) => {
                                if (e.target.value === 'Cerro Colorado') setClientCity('Arequipa - Cerro Colorado');
                              }}
                              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#00dbe9]"
                            >
                              <option value="Cerro Colorado">Cerro Colorado</option>
                              <option value="Otro">Otro sector</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1.5">Notas / Consultas Técnicas</label>
                          <textarea
                            value={clientNote}
                            onChange={(e) => setClientNote(e.target.value)}
                            placeholder="Ej: ¿Soportan cortes de luz? ¿Tienen stock de MicroSD?"
                            rows={2}
                            className="w-full bg-black/60 border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-[#00dbe9]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer controls */}
              {inquiryCart.length > 0 && (
                <div className="p-6 border-t border-white/5 bg-[#0e0e0e] space-y-4">
                  <div className="flex justify-between items-center text-xs font-mono text-gray-400">
                    <span>Equipos Seleccionados:</span>
                    <span className="text-white font-bold">{inquiryCart.reduce((sum, item) => sum + item.quantity, 0)} u.</span>
                  </div>

                  <button
                    onClick={handleWhatsAppInquiry}
                    className="w-full bg-[#00dbe9] text-black font-mono font-bold text-xs uppercase py-4 rounded-full hover:bg-white hover:text-black transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-[#00dbe9]/20 cursor-pointer active:scale-95 text-center btn-shine-effect"
                  >
                    <MessageSquare className="w-4 h-4 fill-current" /> ENVIAR SOLICITUD WHATSAPP
                  </button>

                  <p className="text-[10px] text-gray-500 text-center leading-normal">
                    La cotización se enviará de forma real y directa al celular de ventas de M-Cam Seguridad: <strong className="text-[#00dbe9] font-medium">+51 966 987 662</strong>.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </AnimatePresence>

      {/* ----------------- TECHNICAL OVERLAY MODAL ----------------- */}
      <AnimatePresence>
        {selectedProductDetail && (
          <>
            <div
              className="fixed inset-0 bg-black/80 z-50 backdrop-blur-md"
              onClick={() => setSelectedProductDetail(null)}
            />

            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 z-50 overflow-y-auto max-h-[85vh] space-y-6 shadow-2xl transition-all">
              
              {/* Modal Header */}
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div>
                  <span className="bg-[#00dbe9]/10 text-[#00dbe9] text-[9px] font-mono font-extrabold px-3 py-1 rounded-full uppercase tracking-widest tracking-wider border border-[#00dbe9]/20">
                    Ficha Técnica Oficial
                  </span>
                  <h3 className="font-display text-2xl md:text-3xl font-bold text-white mt-2 leading-tight">
                    {selectedProductDetail.name}
                  </h3>
                  <span className="font-mono text-xs text-gray-400 block mt-1">Calidad Óptica: {selectedProductDetail.quality}</span>
                </div>
                <button
                  onClick={() => setSelectedProductDetail(null)}
                  className="bg-zinc-900 border border-white/10 hover:border-white p-2 text-gray-400 hover:text-white rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Detailed specs description */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Left Column: Image with cool glow */}
                <div className="relative w-full aspect-square bg-gradient-to-b from-white/[0.02] to-white/[0.06] border border-white/5 rounded-2xl flex items-center justify-center p-6 overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.1)_0%,transparent_70%)] pointer-events-none" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
                  {selectedProductDetail.image ? (
                    <img 
                      src={selectedProductDetail.image} 
                      alt={selectedProductDetail.name}
                      referrerPolicy="no-referrer"
                      className="max-h-[180px] max-w-full object-contain filter drop-shadow-[0_15px_20px_rgba(0,0,0,0.6)]"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-3 text-white/20">
                      <svg className="w-16 h-16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                        <circle cx="12" cy="13" r="4"/>
                        <circle cx="12" cy="13" r="1.5" className="fill-current text-blue-500/40" />
                      </svg>
                      <span className="text-[10px] font-mono tracking-widest uppercase text-white/30">Optics Vector</span>
                    </div>
                  )}
                  {/* Decorative technology crosshairs */}
                  <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-white/15 pointer-events-none" />
                  <div className="absolute top-3 right-3 w-3 h-3 border-t border-r border-white/15 pointer-events-none" />
                  <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-white/15 pointer-events-none" />
                  <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-white/15 pointer-events-none" />
                </div>

                {/* Right Column: Text & Features List */}
                <div className="space-y-4">
                  <div className="bg-[#0e0e11] border border-white/5 p-4 rounded-xl">
                    <h4 className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">Resumen Operativo</h4>
                    <p className="text-gray-300 text-sm leading-relaxed font-light">
                      {selectedProductDetail.characteristics}
                    </p>
                  </div>

                  {/* Grid matrix of specs checklist */}
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { label: "Capacidad de Rotación", value: selectedProductDetail.specs.giratoria ? "Gira 340° / 360° Motorizado" : "Soporte Fijo (Estático)" },
                      { label: "Audio de Comunicación", value: selectedProductDetail.specs.audioBidireccional ? "Bidireccional (Doble vía)" : "Silenciosa / Monitoreo" },
                      { label: "Visión Nocturna", value: selectedProductDetail.specs.visionNocturnaColor ? "Noche a Color (Focos integrados)" : "Infrarrojos Inalámbricos / Inteligentes" }
                    ].map((spec, i) => (
                      <div key={i} className="spec-line bg-black/40 border border-white/5 p-2 px-3 rounded-xl">
                        <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block mb-0.5">{spec.label}</span>
                        <span className="text-white text-xs font-semibold">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Grid 2 layer */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/5 pt-4">
                <div className="space-y-3">
                  <h4 className="text-xs font-mono text-gray-500 uppercase tracking-widest">Atributos de Energía e Integración</h4>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { label: "Control de Energía", value: selectedProductDetail.specs.bateria ? "A Batería Modular" : "Cableado Directo (220v)" },
                      { label: "Alexa / IFTT", value: selectedProductDetail.specs.alexaComp ? "Compatible Echo Show" : "Soporte App Estándar" },
                      { label: "Detección Humana / Auto-Giro", value: selectedProductDetail.specs.deteccionMovimiento ? "Sí, Seguimiento Inteligente" : "Detección Estándar" }
                    ].map((spec, i) => (
                      <div key={i} className="spec-line bg-black/40 border border-white/5 p-2 px-3 rounded-xl">
                        <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block mb-0.5">{spec.label}</span>
                        <span className="text-white text-xs font-semibold">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-mono text-gray-500 uppercase tracking-widest">Servicios Adicionales de M-Cam Seguridad</h4>
                  <ul className="text-xs text-gray-400 space-y-1.5 font-light">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                      <span>Instalación express profesional en toda la región de Arequipa (Cerro Colorado).</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                      <span>Configuración móvil y enlazado familiar sin costo extra.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                      <span>1 Año de garantía en Plaza Norte C-11, Cerro Colorado.</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Action buttons inside overlay modal */}
              <div className="flex gap-4 pt-6 border-t border-white/5">
                <button
                  onClick={() => {
                    addToCart(selectedProductDetail);
                    setSelectedProductDetail(null);
                  }}
                  className="flex-1 bg-[#00dbe9] text-black font-mono font-bold text-xs uppercase py-3.5 rounded-full hover:bg-white transition cursor-pointer text-center"
                >
                  Agregar a mi Lista
                </button>
                <button
                  onClick={() => {
                    handleCompareToggle(selectedProductDetail.id);
                  }}
                  className={`px-6 py-3.5 rounded-full font-mono text-xs uppercase font-medium transition cursor-pointer border ${
                    selectedCompareIds.includes(selectedProductDetail.id)
                      ? 'bg-[#00dbe9]/10 text-[#00dbe9] border-[#00dbe9]'
                      : 'bg-transparent text-gray-300 border-white/10 hover:border-white'
                  }`}
                >
                  {selectedCompareIds.includes(selectedProductDetail.id) ? 'Comparando ✓' : '+ Comparar'}
                </button>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* ----------------- DISTRIBUTOR LOCATION & DETAILS CARD SECTION ----------------- */}
      <section className="border-t border-white/5 pt-16 mt-8 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center bg-[#090909]/60 border border-white/5 rounded-3xl p-8 md:p-12 relative overflow-hidden backdrop-blur-md">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="bg-[#00dbe9]/10 text-[#00dbe9] text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded-full font-bold border border-[#00dbe9]/20">
                DIRECCIÓN DE SHOWROOM DE CALIDAD
              </span>
              <span className="text-gray-500 font-mono text-xs">VISÍTANOS EN AREQUIPA</span>
            </div>

            <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-white font-semibold">
              Especialistas Certificados EZVIZ.
            </h2>

            <p className="text-gray-400 text-sm leading-relaxed font-light">
              Visitas guiadas en nuestra Tienda Física Ubicada estratégicamente en Cerro Colorado. Podrás validar e interactuar con el funcionamiento de los lentes 2K, 3K y 4K antes de la instalación definitiva en tu hogar, comercio o garaje.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              {/* Touch cell: Map Location Info */}
              <div 
                onClick={copyLocation}
                className="flex items-start gap-3.5 p-4 bg-white/[0.02] border border-white/5 hover:border-[#00dbe9]/30 rounded-2xl transition duration-300 cursor-pointer active:scale-[0.98] select-none"
                title="Toca para copiar la ubicación"
              >
                <div className="p-2.5 bg-[#00dbe9]/10 rounded-full text-[#00dbe9] shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-white font-semibold block text-xs">Ubicación de Tienda</span>
                  <span className="text-gray-300 font-bold block text-sm mt-0.5">CC Plaza Norte C-11</span>
                  <span className="text-gray-400 text-xs block leading-tight mt-0.5">Cerro Colorado, Arequipa</span>
                  <span className="text-[#00dbe9] text-[9px] uppercase tracking-wider font-mono font-bold block mt-2">
                    {locationCopied ? '¡Copiado! ✓' : '☞ Toca para copiar'}
                  </span>
                </div>
              </div>

              {/* Touch cell: Phone Dialer */}
              <a 
                href="tel:+51966987662"
                className="flex items-start gap-3.5 p-4 bg-white/[0.02] border border-white/5 hover:border-[#00dbe9]/30 rounded-2xl transition duration-300 cursor-pointer active:scale-[0.98] select-none text-left"
                title="Toca para llamar directamente"
              >
                <div className="p-2.5 bg-[#00dbe9]/10 rounded-full text-[#00dbe9] shrink-0 mt-0.5">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-white font-semibold block text-xs">Llamar Directo Ventas</span>
                  <span className="text-white font-bold block text-sm mt-0.5 leading-snug">M-Cam Seguridad</span>
                  <span className="text-[#00dbe9] text-base font-extrabold tracking-wide block hover:underline mt-1">
                    966 987 662
                  </span>
                </div>
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4 w-full">
              <a
                href="https://wa.me/51966987662?text=Hola%20M-Cam%20Seguridad%2C%20quisiera%20saber%20el%20horario%20de%20atencion%20de%20su%20tienda%20en%20Arequipa."
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-[#00dbe9] text-black font-mono font-bold text-xs uppercase py-4 rounded-full hover:bg-white transition cursor-pointer text-center inline-flex items-center justify-center gap-2 select-none active:scale-95 shadow-lg shadow-[#00dbe9]/10"
              >
                <MessageSquare className="w-4 h-4 text-black" fill="currentColor" /> Horario de Atención
              </a>
              <button
                onClick={copyLocation}
                className="flex-1 border border-white/10 text-gray-300 hover:text-white py-4 rounded-full font-mono text-xs cursor-pointer active:scale-95 transition text-center select-none"
              >
                {locationCopied ? '¡Copiado al Portapapeles! ✓' : 'Copiar Ubicación'}
              </button>
            </div>
          </div>

          <div className="relative h-64 md:h-80 bg-zinc-950 border border-white/5 rounded-2xl flex items-center justify-center p-6 text-center">
            {/* Visual placeholder representing a luxury map route overlay */}
            <div className="absolute inset-0 bg-[#00dbe9]/5 mix-blend-color-dodge blur-sm" />
            <div className="absolute top-4 left-4 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            
            <div className="space-y-4 relative z-10">
              <div className="w-12 h-12 bg-zinc-900 border border-[#00dbe9]/30 text-[#00dbe9] rounded-full flex items-center justify-center mx-auto">
                <MapPin className="w-6 h-6 animate-bounce" />
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[9px] text-[#00dbe9] uppercase tracking-wider block">SHOWROOM M-CAM SEGURIDAD</span>
                <span className="text-white font-bold block text-sm">Cerro Colorado - C.C. Plaza Norte C-11</span>
                <span className="text-gray-500 text-xs text-center block max-w-xs mx-auto font-light leading-snug">
                  Costado del ingreso principal comercial, Arequipa. Soporte presencial y stock de repuestos inmediato.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------- COMPREHENSIVE FOOTER ----------------- */}
      <footer className="bg-[#090909] border-t border-white/5 py-16 mt-20 relative z-20">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          
          <div className="flex flex-col md:flex-row justify-between items-start gap-10 border-b border-white/5 pb-12">
            <div className="space-y-4 max-w-md">
              <h3 className="font-display text-2xl font-bold tracking-wider text-white">M-CAM SEGURIDAD</h3>
              <p className="text-gray-400 text-xs font-light leading-relaxed">
                Distribuidor certificado de tecnología de seguridad inteligente EZVIZ. Pioneros en óptica digital y soluciones de videovigilancia ultrafluida para la región sur del Perú.
              </p>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs text-left md:text-right">
              <div>
                <span className="text-gray-500 mr-2">Distribuidor:</span>
                <strong className="text-[#00dbe9] font-medium uppercase">M-Cam Seguridad</strong>
              </div>
              <div>
                <span className="text-gray-500 mr-2">Celular de Ventas:</span>
                <a href="tel:+51966987662" className="text-white font-bold hover:text-[#00dbe9] transition">+51 966 987 662</a>
              </div>
              <div>
                <span className="text-gray-500 mr-2">Sede Física:</span>
                <span className="text-white font-medium">CC Plaza Norte C-11, Cerro Colorado (Arequipa)</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center text-xs font-mono text-gray-500 gap-6">
            <span>
              &copy; 2026 M-CAM SEGURIDAD. TODOS LOS DERECHOS RESERVADOS.
            </span>

            <div className="flex flex-wrap gap-6 text-gray-400">
              <button onClick={() => { setActiveTab('catalog'); handleResetAdvisor(); }} className="hover:text-white cursor-pointer select-none">Catálogo</button>
              <button onClick={() => { setActiveTab('advisor'); }} className="hover:text-white cursor-pointer select-none">Asesor Inteligente</button>
              <button onClick={() => { setActiveTab('compare'); }} className="hover:text-white cursor-pointer select-none">Comparar Equipos</button>
              <a href="https://wa.me/51966987662" target="_blank" rel="noreferrer" className="hover:text-white cursor-pointer select-none">Ubicación física</a>
            </div>
          </div>

        </div>
      </footer>

      {/* ----------------- INTERACTIVE FLOATING ADVISOR WIDGET & FAB ----------------- */}
      {/* Floating Advisor FAB Bubble */}
      <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-[9999] select-none">
        <button
          id="advisor-floating-bubble"
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 border border-white/10 text-white shadow-2xl flex items-center justify-center cursor-pointer transition active:scale-95 duration-300 hover:shadow-blue-500/30 group p-0"
          aria-label="Asistente Virtual"
        >
          {/* Inner pulsating glow aura */}
          <div className="absolute inset-0 rounded-full bg-blue-500/25 animate-ping opacity-75 group-hover:opacity-100 transition-opacity" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full z-10 animate-pulse">
            IA
          </span>
          {/* Glowing Sparkles icon */}
          <div className="relative z-10 flex items-center justify-center">
            <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-white animate-pulse" />
          </div>
        </button>
      </div>

      {/* Floating Chat Dialogue Panel & Backdrop */}
      <AnimatePresence>
        {isChatOpen && (
          <>
            {/* Backdrop transparent cover to dismiss chat on mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsChatOpen(false)}
              className="fixed inset-0 bg-black/65 z-[9990] backdrop-blur-sm md:hidden"
            />
            
            {/* Elegant premium floating assistant container */}
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="fixed bottom-24 right-4 left-4 md:left-auto md:right-8 w-auto md:w-[420px] max-w-full h-[calc(100vh-140px)] md:h-[620px] bg-[#0c0c0e]/95 border border-white/10 rounded-3xl shadow-2xl shadow-blue-500/10 z-[9995] flex flex-col overflow-hidden backdrop-blur-md"
            >
              {/* Chat window Header */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-[#020203]/40 border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-10 bg-blue-600/10 border border-blue-500/30 rounded-full flex items-center justify-center text-blue-400 shrink-0">
                    <Sparkles className="w-5 h-5 text-blue-400" />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-[#0c0c0e] animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-white leading-none">Asesor de Seguridad Virtual</h3>
                    <span className="font-mono text-[9px] text-blue-400 uppercase tracking-widest block mt-1">Sistemas EZVIZ Inteligentes</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Chat Message Stream */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 scrollbar-thin">
                {/* Assistant greeting bubble */}
                <div className="flex items-start gap-2.5 max-w-[90%]">
                  <div className="w-7 h-7 rounded-full bg-zinc-900 border border-white/10 text-blue-400 flex items-center justify-center shrink-0">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white/[0.04] border border-white/5 rounded-2xl rounded-tl-none p-3.5 text-xs text-gray-200 leading-relaxed font-light">
                    ¡Hola! Soy tu <strong>Asesor Técnico de M-Cam Seguridad</strong>. 
                    <br /><br />
                    Te guiaré paso a paso entre las 24 cámaras de nuestro catálogo para sugerirte los 3 modelos que mejor se adapten a tu caso.
                  </div>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-[9px] font-mono text-gray-500 font-bold">
                    <span>CUESTIONARIO ASESOR</span>
                    <span>Progreso {advisorStep} de 4</span>
                  </div>
                  <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${(advisorStep / 4) * 100}%` }} />
                  </div>
                </div>

                {/* Interactive Question Card */}
                {!advisorSubmitted ? (
                  <div className="bg-zinc-950/40 border border-white/5 rounded-2xl p-4 sm:p-5 space-y-4">
                    {/* STEP 1: Area */}
                    {advisorStep === 1 && (
                      <div className="space-y-3">
                        <h4 className="text-white text-xs font-bold leading-relaxed">
                          ¿Qué área del inmueble deseas vigilar principalmente?
                        </h4>
                        <div className="flex flex-col gap-2">
                          {[
                            { key: 'interior', title: '🏠 Interiores', desc: 'Habitaciones, oficinas, pasadizos internos.' },
                            { key: 'exterior', title: '🌲 Exteriores', desc: 'Fachadas, cocheras, patios expuestos al clima.' },
                            { key: 'both', title: '🔄 Ambos Entornos', desc: 'Sistemas múltiples o híbridos mixtos.' }
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              onClick={() => {
                                setAdvisorAnswers(prev => ({ ...prev, area: opt.key as any }));
                                setAdvisorStep(2);
                              }}
                              className={`w-full p-3 rounded-xl border text-left transition text-xs cursor-pointer ${
                                advisorAnswers.area === opt.key
                                  ? 'bg-blue-600/10 border-blue-500 text-white font-medium shadow-lg'
                                  : 'bg-white/[0.01] border-white/5 hover:border-white/10 text-gray-300'
                              }`}
                            >
                              <div className="font-bold">{opt.title}</div>
                              <div className="text-[10px] text-gray-500 font-light mt-0.5">{opt.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* STEP 2: Power Option */}
                    {advisorStep === 2 && (
                      <div className="space-y-3">
                        <h4 className="text-white text-xs font-bold leading-relaxed">
                          ¿Tienes tomacorrientes de corriente eléctrica o cableado cerca?
                        </h4>
                        <div className="flex flex-col gap-2">
                          {[
                            { key: 'wired', title: '🔌 Cableado Directo (220v)', desc: 'Tengo un tomacorrientes o adaptador cerca.' },
                            { key: 'battery', title: '🔋 A Batería Interna', desc: '100% inalámbrico, recargable cada cierto tiempo.' },
                            { key: 'solar', title: '☀️ Soporta Panel Solar', desc: 'Autónomo con energía solar constante.' }
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              onClick={() => {
                                setAdvisorAnswers(prev => ({ ...prev, power: opt.key as any }));
                                setAdvisorStep(3);
                              }}
                              className={`w-full p-3 rounded-xl border text-left transition text-xs cursor-pointer ${
                                advisorAnswers.power === opt.key
                                  ? 'bg-blue-600/10 border-blue-500 text-white font-medium shadow-lg'
                                  : 'bg-white/[0.01] border-white/5 hover:border-white/10 text-gray-300'
                              }`}
                            >
                              <div className="font-bold">{opt.title}</div>
                              <div className="text-[10px] text-gray-500 font-light mt-0.5">{opt.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* STEP 3: Movement Option */}
                    {advisorStep === 3 && (
                      <div className="space-y-3">
                        <h4 className="text-white text-xs font-bold leading-relaxed">
                          ¿Necesitas que la cámara gire o que vigile en ángulo fijo?
                        </h4>
                        <div className="flex flex-col gap-2">
                          {[
                            { key: 'pan-tilt', title: '🔄 Giratoria (360°)', desc: 'Giro horizontal y vertical motorizado en vivo.' },
                            { key: 'static', title: '👁️ Soporte Fijo Estático', desc: 'Lente fija con gran apertura y amplio rango visual.' }
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              onClick={() => {
                                setAdvisorAnswers(prev => ({ ...prev, movement: opt.key as any }));
                                setAdvisorStep(4);
                              }}
                              className={`w-full p-3 rounded-xl border text-left transition text-xs cursor-pointer ${
                                advisorAnswers.movement === opt.key
                                  ? 'bg-blue-600/10 border-blue-500 text-white font-medium shadow-lg'
                                  : 'bg-white/[0.01] border-white/5 hover:border-white/10 text-gray-300'
                              }`}
                            >
                              <div className="font-bold">{opt.title}</div>
                              <div className="text-[10px] text-gray-500 font-light mt-0.5">{opt.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* STEP 4: Recording System */}
                    {advisorStep === 4 && (
                      <div className="space-y-3">
                        <h4 className="text-white text-xs font-bold leading-relaxed">
                          ¿Cómo deseas almacenar el material en video grabado?
                        </h4>
                        <div className="flex flex-col gap-2">
                          {[
                            { key: 'card', title: '💾 Tarjeta MicroSD Local', desc: 'Grabación autónoma dentro de cada cámara.' },
                            { key: 'nvr', title: '📺 Central NVR (Grabador IP)', desc: 'Grabación unificada de alto metraje.' }
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              onClick={() => {
                                setAdvisorAnswers(prev => ({ ...prev, recording: opt.key as any }));
                                setAdvisorSubmitted(true);
                              }}
                              className={`w-full p-3 rounded-xl border text-left transition text-xs cursor-pointer ${
                                advisorAnswers.recording === opt.key
                                  ? 'bg-blue-600/10 border-blue-500 text-white font-medium shadow-lg'
                                  : 'bg-white/[0.01] border-white/5 hover:border-white/10 text-gray-300'
                              }`}
                            >
                              <div className="font-bold">{opt.title}</div>
                              <div className="text-[10px] text-gray-500 font-light mt-0.5">{opt.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Navigation back and step status */}
                    <div className="flex justify-between items-center pt-2.5 border-t border-white/5 font-mono text-[10px]">
                      <button
                        onClick={() => {
                          if (advisorStep > 1) setAdvisorStep(advisorStep - 1);
                        }}
                        disabled={advisorStep === 1}
                        className="px-4 py-1.5 rounded-full border border-white/10 text-gray-400 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Atrás
                      </button>
                      <span className="text-gray-500 font-medium">Paso {advisorStep} de 4</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Chat response confirming recommendations */}
                    <div className="flex items-start gap-2.5 max-w-[90%]">
                      <div className="w-7 h-7 rounded-full bg-zinc-900 border border-white/10 text-blue-400 flex items-center justify-center shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      <div className="bg-white/[0.04] border border-white/5 rounded-2xl rounded-tl-none p-3.5 text-xs text-gray-200 leading-relaxed font-light">
                        ¡Excelente! He analizado el catálogo. Aquí tienes los <strong>3 equipos recomendados</strong> para tu configuración elegida:
                      </div>
                    </div>

                    {/* Compact layout cards for recommeded advisor cameras */}
                    <div className="space-y-2.5">
                      {advisorRecommendations.map((product) => {
                        const isCartAdded = inquiryCart.some(item => item.product.id === product.id);
                        return (
                          <div 
                            key={product.id} 
                            className="bg-zinc-950/90 border border-white/5 rounded-2xl p-3 flex gap-3 items-center group relative overflow-hidden transition hover:border-blue-500/20"
                          >
                            <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
                            
                            {/* Visual Asset */}
                            <div className="w-14 h-14 bg-white/[0.02] border border-white/5 rounded-xl flex items-center justify-center p-1.5 shrink-0 relative overflow-hidden group-hover:bg-white/[0.04] transition">
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  referrerPolicy="no-referrer"
                                  className="max-h-full max-w-full object-contain filter drop-shadow-md transition duration-300 group-hover:scale-110"
                                />
                              ) : (
                                <Camera className="w-5 h-5 text-gray-400" />
                              )}
                            </div>

                            {/* Info Block */}
                            <div className="min-w-0 flex-1">
                              <h5 
                                onClick={() => {
                                  setSelectedProductDetail(product);
                                  setIsChatOpen(false);
                                }}
                                className="text-white text-xs font-bold leading-tight truncate group-hover:text-blue-400 transition cursor-pointer"
                              >
                                {product.name}
                              </h5>
                              <span className="font-mono text-[8px] text-blue-400 uppercase tracking-widest block mt-1">
                                Calidad: {product.quality} • {product.category.toUpperCase()}
                              </span>
                            </div>

                            {/* Buttons */}
                            <div className="shrink-0 flex flex-col gap-1 text-right">
                              <button
                                onClick={() => {
                                  setSelectedProductDetail(product);
                                  setIsChatOpen(false);
                                }}
                                className="bg-[#111] hover:bg-[#1a1a1a] border border-white/10 text-gray-300 hover:text-white font-mono text-[8px] uppercase px-2 py-1 rounded-full cursor-pointer transition text-center"
                              >
                                Ficha
                              </button>
                              
                              {isCartAdded ? (
                                <span className="bg-green-500/15 text-green-400 text-[8px] font-mono uppercase px-2 py-1 rounded-full border border-green-500/20 text-center select-none">
                                  Listo ✓
                                </span>
                              ) : (
                                <button
                                  onClick={() => addToCart(product)}
                                  className="bg-blue-600 hover:bg-white text-white hover:text-black font-mono text-[8px] uppercase px-2 py-1 rounded-full cursor-pointer transition font-bold"
                                >
                                  + Cotizar
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Reset Button */}
                    <div className="pt-2 text-center">
                      <button
                        onClick={handleResetAdvisor}
                        className="mx-auto border border-dashed border-white/10 hover:border-blue-500/40 hover:text-blue-400 text-gray-500 font-mono text-[9px] uppercase px-4 py-1.5 rounded-full transition cursor-pointer select-none"
                      >
                        🔄 Reiniciar Asesoría
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat window Footer */}
              <div className="p-4 bg-zinc-950 border-t border-white/5 space-y-2 shrink-0">
                <a
                  href="https://wa.me/51966987662?text=Hola%20M-Cam%20Seguridad%2C%20solicito%20asesoria%20personalizada%20basada%2520en%252520mi%25252520seleccion."
                  target="_blank"
                  rel="noreferrer"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-mono font-bold text-[10px] uppercase py-3.5 rounded-xl hover:opacity-95 transition cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/10 active:scale-95"
                >
                  <Phone className="w-3.5 h-3.5" /> Consultar Asesor Humano Directo
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Onboarding Tour Overlay Mode */}
      <AnimatePresence>
        {showTour && (
          <div className="fixed inset-0 z-[100000] flex items-center justify-center select-none overflow-hidden font-sans">
            {/* Backdrop with elegant blurring and mask */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#020203]/90 backdrop-blur-md"
              onClick={handleFinishTour}
            />

            {/* Simulated Spotlight glow overlays depending on current step */}
            {tourStep === 2 && (
              <div className="fixed bottom-6 right-6 w-24 h-24 rounded-full border-2 border-[#00dbe9] bg-[#00dbe9]/10 animate-pulse pointer-events-none z-[100002] shadow-[0_0_55px_rgba(0,219,233,0.45)]" />
            )}
            {tourStep === 3 && (
              <div className="fixed bottom-0 inset-x-0 h-16 border-t-2 border-[#00dbe9]/50 bg-[#00dbe9]/10 animate-pulse pointer-events-none z-[100002] shadow-[0_-15px_45px_rgba(0,219,233,0.3)]" />
            )}

            {/* Main Premium Card Dialogue */}
            <motion.div
              initial={{ scale: 0.9, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative w-[92%] max-w-sm bg-[#0c0c0e]/95 border border-[#00dbe9]/25 rounded-3xl p-6 sm:p-8 flex flex-col space-y-6 shadow-2xl shadow-[#00dbe9]/15 text-center z-[100005] backdrop-blur-xl"
            >
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="bg-[#00dbe9]/10 text-[#00dbe9] border border-[#00dbe9]/20 font-mono text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full font-bold">
                  GUÍA DE BIENVENIDA
                </span>
                <span className="font-mono text-[10px] text-gray-400">
                  Paso {tourStep} de 4
                </span>
              </div>

              {/* Steps rendering */}
              <div className="min-h-[160px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  {tourStep === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-3.5 text-left"
                    >
                      <div className="w-12 h-12 bg-[#00dbe9]/10 rounded-full flex items-center justify-center text-[#00dbe9]">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <h4 className="font-display font-bold text-base text-white leading-tight">
                        ¡Bienvenido a M-Cam Seguridad Arequipa!
                      </h4>
                      <p className="text-gray-300 text-xs leading-relaxed font-light">
                        Diseñamos este catálogo móvil interactivo para ayudarte a descubrir los mejores sistemas de seguridad inteligentes. 
                        <br /><br />
                        Sigue esta breve guía rápida para conocer las potentes herramientas gratuitas de nuestra app.
                      </p>
                    </motion.div>
                  )}

                  {tourStep === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-3.5 text-left"
                    >
                      <div className="w-12 h-12 bg-blue-600/10 rounded-full flex items-center justify-center text-[#00dbe9] relative">
                        <div className="absolute inset-0 rounded-full bg-[#00dbe9]/20 animate-ping" />
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <h4 className="font-display font-bold text-base text-white leading-tight">
                        1. Asesoría Virtual Inteligente 🤖
                      </h4>
                      <p className="text-gray-300 text-xs leading-relaxed font-light">
                        Prueba la burbuja azul flotante con el icono de destellos (<Sparkles className="w-3.5 h-3.5 inline text-[#00dbe9]" />) en la esquina inferior derecha.
                        <br /><br />
                        <strong>Tócala en cualquier pantalla</strong> para iniciar un cuestionario rápido de 4 preguntas. La IA analizará tus respuestas y te sugerirá las 3 cámaras recomendadas de inmediato.
                      </p>
                    </motion.div>
                  )}

                  {tourStep === 3 && (
                    <motion.div
                      key="step-3"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-3.5 text-left"
                    >
                      <div className="w-12 h-12 bg-purple-600/10 rounded-full flex items-center justify-center text-[#00dbe9]">
                        <Sliders className="w-6 h-6" />
                      </div>
                      <h4 className="font-display font-bold text-base text-white leading-tight">
                        2. Menú de Navegación Móvil 📱
                      </h4>
                      <div className="text-gray-300 text-xs leading-relaxed font-light space-y-2">
                        <p>
                          Usa los tres botones del menú inferior para cambiar rápidamente de sección:
                        </p>
                        <div className="pl-3 border-l-2 border-[#00dbe9]/40 space-y-1 font-mono text-[10px] text-gray-400">
                          <div>• <strong className="text-white">Catálogo</strong>: Explora todos los modelos en detalle.</div>
                          <div>• <strong className="text-white">Asesor IA</strong>: El cuestionario inteligente interactivo.</div>
                          <div>• <strong className="text-white">Comparar</strong>: Tu selector de productos cara a cara.</div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {tourStep === 4 && (
                    <motion.div
                      key="step-4"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-3.5 text-left"
                    >
                      <div className="w-12 h-12 bg-green-600/10 rounded-full flex items-center justify-center text-green-400">
                        <Layers className="w-6 h-6" />
                      </div>
                      <h4 className="font-display font-bold text-base text-white leading-tight">
                        3. Sección de Comparación ⚖️
                      </h4>
                      <p className="text-gray-300 text-xs leading-relaxed font-light">
                        ¿Quieres ver especificaciones frente a frente? Selecciona el casillero <strong>"Comparar"</strong> en las fichas de los productos que te agraden. 
                        <br /><br />
                        Luego, toca <strong className="text-[#00dbe9]">"Comparar"</strong> en el menú inferior para evaluar calidades de video, alarmas disuasivas, micrófonos y almacenamiento de forma unificada.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Progress dots inside dialogue card */}
              <div className="flex gap-1.5 justify-center py-1">
                {[1, 2, 3, 4].map((step) => (
                  <button
                    key={step}
                    onClick={() => setTourStep(step)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      tourStep === step ? 'w-8 bg-[#00dbe9]' : 'w-2 bg-zinc-800'
                    }`}
                    aria-label={`Ir al paso ${step}`}
                  />
                ))}
              </div>

              {/* Footer controllers */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5 gap-3 shrink-0">
                <button
                  onClick={handleFinishTour}
                  className="font-mono text-[9px] uppercase tracking-wider text-gray-500 hover:text-white py-2 cursor-pointer transition select-none"
                >
                  Omitir guía
                </button>

                <div className="flex gap-2">
                  {tourStep > 1 && (
                    <button
                      onClick={() => setTourStep(tourStep - 1)}
                      className="border border-white/10 hover:border-white/30 text-gray-300 font-mono text-[9px] uppercase px-3 py-1.5 rounded-full cursor-pointer transition select-none"
                    >
                      Atrás
                    </button>
                  )}
                  {tourStep < 4 ? (
                    <button
                      onClick={() => setTourStep(tourStep + 1)}
                      className="bg-gradient-to-r from-blue-600 to-[#00dbe9] text-white font-mono font-bold text-[9px] uppercase px-5 py-1.5 rounded-full cursor-pointer transition select-none"
                    >
                      Siguiente →
                    </button>
                  ) : (
                    <button
                      onClick={handleFinishTour}
                      className="bg-[#00dbe9] text-black font-mono font-bold text-[9px] uppercase px-5 py-1.5 rounded-full cursor-pointer transition select-none hover:bg-white hover:text-black font-extrabold shadow-lg shadow-[#00dbe9]/10"
                    >
                      ¡Entendido! ✓
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
