import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Sparkles,
  Coffee,
  Heart,
  MapPin,
  Truck,
  Phone,
  ShoppingBag,
  Star,
  Check,
  Calendar,
  Clock,
  ArrowRight,
  Search,
  X,
  Menu,
  ChevronRight,
  Plus,
  Minus,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BOOKS_DATA, PET_ITEMS_DATA, CAFE_MENU, RESCUE_PETS, DELIVERY_ZONES, TIME_SLOTS } from './data';
import { Book, PetItem, MenuItem, RescuePet, CafeBooking, DeliveryZone, MatchmakerResponse } from './types';

export interface SavedMatch {
  id: string;
  timestamp: string;
  readingInterest: string;
  petVibe: string;
  result: MatchmakerResponse;
}

export default function App() {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<'home' | 'books' | 'paws' | 'cafe' | 'adoption' | 'matchmaker' | 'profile'>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Pet Profile State (Persistent via localStorage)
  const [profileName, setProfileName] = useState('');
  const [profileBreed, setProfileBreed] = useState('');
  const [profileDate, setProfileDate] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  // AI Matchmaker History State (Persistent via localStorage, records up to last 3)
  const [matchHistory, setMatchHistory] = useState<SavedMatch[]>([]);

  useEffect(() => {
    try {
      const n = localStorage.getItem('books_and_paws_pet_name') || '';
      const b = localStorage.getItem('books_and_paws_pet_breed') || '';
      const d = localStorage.getItem('books_and_paws_pet_vac_date') || '';
      setProfileName(n);
      setProfileBreed(b);
      setProfileDate(d);

      const h = localStorage.getItem('books_and_paws_match_history') || '';
      if (h) {
        setMatchHistory(JSON.parse(h));
      }
    } catch (e) {
      console.error("LocalStorage load error", e);
    }
  }, []);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('books_and_paws_pet_name', profileName);
      localStorage.setItem('books_and_paws_pet_breed', profileBreed);
      localStorage.setItem('books_and_paws_pet_vac_date', profileDate);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (err) {
      console.error("LocalStorage save error", err);
    }
  };

  // Cart State
  const [cart, setCart] = useState<Array<{ id: string; name: string; price: number; type: 'book' | 'pet'; quantity: number; image: string }>>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState<DeliveryZone>(DELIVERY_ZONES[0]);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Card'>('COD');
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderAddress, setOrderAddress] = useState('');

  // Book Filters
  const [bookSearch, setBookSearch] = useState('');
  const [selectedBookGenre, setSelectedBookGenre] = useState<string>('All');

  // Pet Filters
  const [petSearch, setPetSearch] = useState('');
  const [selectedPetCategory, setSelectedPetCategory] = useState<string>('All');

  // Cafe Booking Form
  const [booking, setBooking] = useState<CafeBooking>({
    name: '',
    phone: '',
    date: new Date().toISOString().split('T')[0],
    timeSlot: TIME_SLOTS[0],
    petCount: 0,
    specialRequests: ''
  });
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // AI Matchmaker State
  const [readingInterest, setReadingInterest] = useState('');
  const [petVibe, setPetVibe] = useState('');
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchmakerResponse | null>(null);
  const [matchError, setMatchError] = useState('');

  // WhatsApp Widget State
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [whatsAppMsg, setWhatsAppMsg] = useState('');
  const [whatsappChatHistory, setWhatsappChatHistory] = useState<Array<{ sender: 'user' | 'bot'; text: string }>>([
    { sender: 'bot', text: 'Salam! Welcome to Books & Paws Lahore. How can we help you and your furry friend today?' }
  ]);

  // Handle addition to shopping cart
  const addToCart = (item: Book | PetItem, type: 'book' | 'pet') => {
    const existing = cart.find(c => c.id === item.id);
    const itemName = type === 'book' ? (item as Book).title : (item as PetItem).name;
    
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, {
        id: item.id,
        name: itemName,
        price: item.price,
        type,
        quantity: 1,
        image: item.image
      }]);
    }
    // Highlight cart icon or open briefly
    setIsCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(c => {
      if (c.id === id) {
        const nextQty = c.quantity + delta;
        return nextQty > 0 ? { ...c, quantity: nextQty } : c;
      }
      return c;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(c => c.id !== id));
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartTotal = cartSubtotal + (cart.length > 0 ? selectedZone.deliveryFee : 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setOrderConfirmed(true);
  };

  const resetCart = () => {
    setCart([]);
    setOrderConfirmed(false);
    setIsCartOpen(false);
    setOrderName('');
    setOrderPhone('');
    setOrderAddress('');
  };

  // Handle Cafe Booking Submission
  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking.name || !booking.phone || !booking.date) return;
    setBookingConfirmed(true);
  };

  // Handle AI recommendation request
  const runMatchmaker = async () => {
    if (!readingInterest.trim() || !petVibe.trim()) {
      setMatchError("Please tell us your reading tastes and your pet's vibe first.");
      return;
    }
    setMatchLoading(true);
    setMatchError('');
    setMatchResult(null);

    try {
      const response = await fetch("/api/matchmaker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ readingInterest, petVibe })
      });
      if (!response.ok) {
        throw new Error("Could not fetch recommendation. Please try again.");
      }
      const data = await response.json();
      setMatchResult(data);

      setMatchHistory(prev => {
        const item: SavedMatch = {
          id: `match-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          readingInterest: readingInterest.trim(),
          petVibe: petVibe.trim(),
          result: data
        };
        const updated = [item, ...prev].slice(0, 3);
        try {
          localStorage.setItem('books_and_paws_match_history', JSON.stringify(updated));
        } catch (e) {
          console.error("LocalStorage save match history error", e);
        }
        return updated;
      });
    } catch (err: any) {
      setMatchError(err?.message || "An unexpected issue occurred while finding your recommendations.");
    } finally {
      setMatchLoading(false);
    }
  };

  // WhatsApp Simulated Q&A response
  const sendWhatsAppSimulatedMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatsAppMsg.trim()) return;

    const userText = whatsAppMsg;
    const history = [...whatsappChatHistory, { sender: 'user' as const, text: userText }];
    setWhatsappChatHistory(history);
    setWhatsAppMsg('');

    // Generate cute simulated response based on keywords
    setTimeout(() => {
      let botResponse = "That sounds lovely! We are located in Block K, Gulberg III, Lahore (near M.M. Alam Road). You can visit us daily from 11:00 AM to 11:00 PM.";
      const cleanText = userText.toLowerCase();

      if (cleanText.includes('delivery') || cleanText.includes('order') || cleanText.includes('cod')) {
        botResponse = "Yes, we offer Cash on Delivery (COD) across Lahore! Gulberg delivery is under 3 hours, and DHA/Johar Town is under 4 hours. You can place your order right here via our shopping bag!";
      } else if (cleanText.includes('dog') || cleanText.includes('cat') || cleanText.includes('pet') || cleanText.includes('policy')) {
        botResponse = "We're 100% pet friendly! All vaccinated and friendly dogs, cats, or small pets are welcome inside of our cozy reading nooks. We even have comfortable floor logs and treats!";
      } else if (cleanText.includes('menu') || cleanText.includes('chai') || cleanText.includes('eat') || cleanText.includes('coffee')) {
        botResponse = "Our cafe serves premium Espresso, Cardamom Karak Chai, Kashmiri Pink Tea, and homemade warm cookies. For pets, we have the legendary Puppuccino with goat-milk cream!";
      } else if (cleanText.includes('book') || cleanText.includes('read')) {
        botResponse = "We have a curated collection of local Pakistani English/Urdu literature, bestsellers, and children books! Feel free to search our 'Book Corner' tab or ask us to hold a copy.";
      } else if (cleanText.includes('adopt') || cleanText.includes('rescue')) {
        botResponse = "God bless you! We partner with local Lahore welfare teams to feature lovely rescue souls in our café. Check out current pets under the 'Rescue & Community' section.";
      }

      setWhatsappChatHistory([...history, { sender: 'bot', text: botResponse }]);
    }, 850);
  };

  // Pre-fill fields for Demo ease
  const fillDemoMatchmaker = () => {
    setReadingInterest("gothic mysteries and historic courtroom thrillers");
    setPetVibe("a super lazy Persian cat who only wakes up for dried salmon snacks");
  };

  return (
    <div className="min-h-screen bg-warmcream-50 text-forest-900 selection:bg-terracotta-100 selection:text-terracotta-700 font-sans flex flex-col">
      
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 bg-warmcream-50/90 backdrop-blur-md border-b border-forest-100 px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo and Branding */}
          <div 
            onClick={() => { setActiveTab('home'); setIsMobileMenuOpen(false); }} 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-warmcream-50 flex items-center justify-center shadow-md shadow-forest-800/20 group-hover:bg-terracotta-500 transition-colors duration-300">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-xl md:text-2xl tracking-tight text-forest-900 flex items-center">
                Books & Paws
                <span className="ml-1 text-terracotta-500">🐾</span>
              </h1>
              <p className="text-xs uppercase tracking-widest text-forest-600 font-mono">Gulberg III, Lahore</p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center space-x-1 font-medium">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors duration-200 ${activeTab === 'home' ? 'bg-forest-800 text-warmcream-50 font-semibold' : 'text-forest-800 hover:bg-forest-100/50'}`}
            >
              Home
            </button>
            <button
              onClick={() => setActiveTab('books')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors duration-200 ${activeTab === 'books' ? 'bg-forest-800 text-warmcream-50 font-semibold' : 'text-forest-800 hover:bg-forest-100/50'}`}
            >
              📖 Book Corner
            </button>
            <button
              onClick={() => setActiveTab('paws')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors duration-200 ${activeTab === 'paws' ? 'bg-forest-800 text-warmcream-50 font-semibold' : 'text-forest-800 hover:bg-forest-100/50'}`}
            >
              🐕 Paws Shop
            </button>
            <button
              onClick={() => setActiveTab('cafe')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors duration-200 ${activeTab === 'cafe' ? 'bg-forest-800 text-warmcream-50 font-semibold' : 'text-forest-800 hover:bg-forest-100/50'}`}
            >
              ☕ Cozy Cafe & Booking
            </button>
            <button
              onClick={() => setActiveTab('adoption')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors duration-200 ${activeTab === 'adoption' ? 'bg-forest-800 text-warmcream-50 font-semibold' : 'text-forest-800 hover:bg-forest-100/50'}`}
            >
              🤝 Adoption & Local Care
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-lg text-sm transition-colors duration-200 ${activeTab === 'profile' ? 'bg-forest-800 text-warmcream-50 font-semibold' : 'text-forest-800 hover:bg-forest-100/50'}`}
            >
              🐶 My Pet's Profile
            </button>
            <button
              onClick={() => setActiveTab('matchmaker')}
              className={`px-4 py-2 rounded-lg text-sm flex items-center space-x-1 border border-dashed border-terracotta-500 text-terracotta-600 rounded-lg hover:bg-terracotta-50 transition-colors duration-200 ${activeTab === 'matchmaker' ? 'bg-terracotta-500 text-white font-semibold border-solid' : ''}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Matchmaker</span>
            </button>
          </nav>

          {/* Right utilities (Cart summary button, mobile drawer) */}
          <div className="flex items-center space-x-2">
            
            {/* Cart trigger button */}
            <button
              onClick={() => setIsCartOpen(!isCartOpen)}
              className="relative p-2.5 rounded-xl border border-forest-100 bg-white shadow-sm hover:border-forest-600 transition-all duration-200 text-forest-800"
              aria-label="Toggle shopping cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-terracotta-500 text-white text-[10px] font-bold font-mono w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2.5 rounded-xl border border-forest-100 bg-white lg:hidden text-forest-800 hover:border-forest-600 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>
      </header>

      {/* MOBILE DRAWER NAVIGATION */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="lg:hidden bg-warmcream-100 border-b border-forest-100 p-4 absolute top-[65px] left-0 right-0 z-30 shadow-lg flex flex-col space-y-2"
          >
            <button
              onClick={() => { setActiveTab('home'); setIsMobileMenuOpen(false); }}
              className={`p-3 rounded-xl text-left text-sm font-semibold transition-colors ${activeTab === 'home' ? 'bg-forest-800 text-warmcream-50' : 'hover:bg-warmcream-200/50'}`}
            >
              Home Center
            </button>
            <button
              onClick={() => { setActiveTab('books'); setIsMobileMenuOpen(false); }}
              className={`p-3 rounded-xl text-left text-sm font-semibold transition-colors ${activeTab === 'books' ? 'bg-forest-800 text-warmcream-50' : 'hover:bg-warmcream-200/50'}`}
            >
              📖 Book Corner
            </button>
            <button
              onClick={() => { setActiveTab('paws'); setIsMobileMenuOpen(false); }}
              className={`p-3 rounded-xl text-left text-sm font-semibold transition-colors ${activeTab === 'paws' ? 'bg-forest-800 text-warmcream-50' : 'hover:bg-warmcream-200/50'}`}
            >
              🐕 Paws Shop
            </button>
            <button
              onClick={() => { setActiveTab('cafe'); setIsMobileMenuOpen(false); }}
              className={`p-3 rounded-xl text-left text-sm font-semibold transition-colors ${activeTab === 'cafe' ? 'bg-forest-800 text-warmcream-50' : 'hover:bg-warmcream-200/50'}`}
            >
              ☕ Cozy Cafe & Booking
            </button>
            <button
              onClick={() => { setActiveTab('adoption'); setIsMobileMenuOpen(false); }}
              className={`p-3 rounded-xl text-left text-sm font-semibold transition-colors ${activeTab === 'adoption' ? 'bg-forest-800 text-warmcream-50' : 'hover:bg-warmcream-200/50'}`}
            >
              🤝 Adoption & Local Care
            </button>
            <button
              onClick={() => { setActiveTab('profile'); setIsMobileMenuOpen(false); }}
              className={`p-3 rounded-xl text-left text-sm font-semibold transition-colors ${activeTab === 'profile' ? 'bg-forest-800 text-warmcream-50' : 'hover:bg-warmcream-200/50'}`}
            >
              🐶 My Pet's Profile
            </button>
            <button
              onClick={() => { setActiveTab('matchmaker'); setIsMobileMenuOpen(false); }}
              className={`p-3 rounded-xl text-left text-sm font-semibold border border-dashed border-terracotta-500 text-terracotta-600 rounded-xl hover:bg-terracotta-50 flex items-center space-x-2 ${activeTab === 'matchmaker' ? 'bg-terracotta-500 text-white border-solid' : ''}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Matchmaker Recommendation</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SHOPPING CART OVERLAY / SIDE PANEL */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop click closes cart */}
            <div 
              className="absolute inset-0 bg-forest-900/40 backdrop-blur-sm"
              onClick={() => setIsCartOpen(false)}
            />
            
            {/* Cart Panel */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-warmcream-50 shadow-2xl h-full flex flex-col z-10 border-l border-forest-100"
            >
              
              {/* Cart Header */}
              <div className="p-4 border-b border-forest-100 flex items-center justify-between bg-warmcream-100">
                <div className="flex items-center space-x-2 text-forest-800">
                  <ShoppingBag className="w-5 h-5 text-terracotta-500" />
                  <span className="font-serif font-bold text-lg">Your Literary Bundle ({cart.reduce((sum, i) => sum + i.quantity, 0)})</span>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-lg hover:bg-forest-100 transition-colors text-forest-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cart Contents */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {orderConfirmed ? (
                  /* ORDER SUCCESS SCREEN */
                  <div className="text-center py-8 px-4 flex flex-col items-center justify-center h-full">
                    <div className="w-16 h-16 rounded-full bg-forest-800 text-warmcream-100 flex items-center justify-center mb-4 shadow">
                      <Check className="w-8 h-8" />
                    </div>
                    <h3 className="font-serif font-bold text-xl text-forest-900 mb-2">Order Received!</h3>
                    <p className="text-sm text-forest-600 mb-6">
                      Salam, <strong className="text-forest-900">{orderName || 'Valued Customer'}</strong>! We are preparing your cozy parcel. Our dispatch representative from <strong>Books & Paws</strong> will call you at <strong className="text-forest-900">{orderPhone}</strong> before delivery.
                    </p>
                    
                    <div className="bg-warmcream-100 p-4 rounded-xl text-left w-full mb-6 text-xs font-mono space-y-2 border border-forest-100">
                      <div className="text-forest-700 font-bold uppercase tracking-wider mb-2 text-center border-b border-forest-200 pb-1">Delivery Sheet</div>
                      <div className="flex justify-between"><span>Region:</span> <span>{selectedZone.name}</span></div>
                      <div className="flex justify-between"><span>Estimate:</span> <span>{selectedZone.promisedHours}</span></div>
                      <div className="flex justify-between"><span>Payment Method:</span> <span className="font-semibold">{paymentMethod} (COD)</span></div>
                      <div className="flex justify-between pt-2 border-t border-dashed border-forest-200 text-sm font-bold text-forest-900">
                        <span>Paid Total:</span>
                        <span>Rs. {cartTotal.toLocaleString()}</span>
                      </div>
                    </div>

                    <button
                      onClick={resetCart}
                      className="w-full bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-semibold py-3 px-6 rounded-xl transition-all shadow"
                    >
                      Shop More Goodies
                    </button>
                  </div>
                ) : cart.length === 0 ? (
                  /* EMPTY STATE */
                  <div className="flex flex-col items-center justify-center text-center h-full text-forest-600">
                    <div className="p-4 bg-warmcream-100 rounded-full mb-3 text-forest-400">
                      <BookOpen className="w-10 h-10" />
                    </div>
                    <p className="font-serif font-semibold text-lg text-forest-800 mb-1">Your bundle is empty</p>
                    <p className="text-xs max-w-xs mb-6">Choose curated local literature or dapper dog bandanas to build your ultimate custom package.</p>
                    <button
                      onClick={() => { setIsCartOpen(false); setActiveTab('books'); }}
                      className="px-5 py-2.5 bg-forest-800 hover:bg-forest-700 text-warmcream-50 rounded-xl text-sm font-semibold transition-colors"
                    >
                      Browse Book Corner
                    </button>
                  </div>
                ) : (
                  /* LIST OF ITEMS */
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-forest-600 border-b border-forest-100 pb-2">
                      <span> curating selected items:</span>
                      <button onClick={() => setCart([])} className="text-terracotta-600 hover:underline">Clear all</button>
                    </div>

                    <div className="space-y-3 flex flex-col">
                      <AnimatePresence initial={false}>
                        {cart.map(item => (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.9, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: -15 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                            className="flex items-start space-x-3 bg-white p-3 rounded-xl border border-forest-100 shadow-sm"
                          >
                            <img 
                              src={item.image} 
                              alt={item.name} 
                              className="w-12 h-12 object-cover rounded-lg border border-forest-100 flex-shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-serif font-semibold text-sm leading-snug text-forest-900 truncate">{item.name}</h4>
                              <p className="text-xs text-forest-500 font-mono italic">Rs. {item.price.toLocaleString()}</p>
                              
                              <div className="flex items-center space-x-2 mt-2">
                                <button 
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="p-1 rounded bg-warmcream-100 text-forest-600 hover:bg-warmcream-200"
                                  type="button"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="font-mono text-sm px-1.5 font-bold text-forest-800">{item.quantity}</span>
                                <button 
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="p-1 rounded bg-warmcream-100 text-forest-600 hover:bg-warmcream-200"
                                  type="button"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="text-forest-400 hover:text-terracotta-500 p-1"
                              type="button"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                    
                    {/* Checkout Form */}
                    <form onSubmit={handleCheckout} className="border-t border-forest-100 pt-4 mt-6 space-y-3.5">
                      <h4 className="font-serif font-bold text-sm text-forest-800 flex items-center gap-1">
                        <Truck className="w-4 h-4 text-terracotta-500" />
                        <span>Lahore Home Delivery Logistics</span>
                      </h4>

                      {/* Zone rate selection */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-mono uppercase text-forest-600">Select Lahore Region</label>
                        <select
                          value={selectedZone.name}
                          onChange={(e) => {
                            const z = DELIVERY_ZONES.find(dz => dz.name === e.target.value);
                            if (z) setSelectedZone(z);
                          }}
                          className="w-full bg-white text-sm border border-forest-200 rounded-xl p-2.5 text-forest-800 focus:outline-none focus:border-forest-600 font-medium"
                        >
                          {DELIVERY_ZONES.map(dz => (
                            <option key={dz.name} value={dz.name}>
                              {dz.name} (Rs. {dz.deliveryFee} / {dz.promisedHours})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Customer Details info */}
                      <div className="space-y-2">
                        <div>
                          <input
                            type="text"
                            placeholder="Full Name (e.g. Ahmad Kamal)"
                            required
                            value={orderName}
                            onChange={(e) => setOrderName(e.target.value)}
                            className="w-full bg-white text-xs border border-forest-200 rounded-xl p-2.5 focus:outline-none focus:border-forest-600"
                          />
                        </div>
                        <div>
                          <input
                            type="tel"
                            placeholder="Phone Number (e.g. 03001234567)"
                            required
                            value={orderPhone}
                            onChange={(e) => setOrderPhone(e.target.value)}
                            className="w-full bg-white text-xs border border-forest-200 rounded-xl p-2.5 focus:outline-none focus:border-forest-600"
                          />
                        </div>
                        <div>
                          <textarea
                            placeholder="Delivery Address description (e.g., Street No. 3, Phase 5 DHA)"
                            required
                            rows={2}
                            value={orderAddress}
                            onChange={(e) => setOrderAddress(e.target.value)}
                            className="w-full bg-white text-xs border border-forest-200 rounded-xl p-2.5 focus:outline-none focus:border-forest-600 resize-none"
                          />
                        </div>
                      </div>

                      {/* Payment Indicator */}
                      <div className="bg-terracotta-50 border border-terracotta-100 p-3 rounded-xl flex items-center space-x-2">
                        <input
                          type="checkbox"
                          defaultChecked
                          disabled
                          className="accent-terracotta-600 rounded"
                        />
                        <span className="text-xs text-terracotta-700">
                          <strong>Cash on Delivery (COD)</strong> is enabled for trust and ease. Pay securely in rupees at your door.
                        </span>
                      </div>

                      {/* Summary calculations */}
                      <div className="bg-warmcream-100 p-3.5 rounded-xl space-y-1.5 text-xs text-forest-700 font-mono">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>Rs. {cartSubtotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Delivery ({selectedZone.name.split(' ')[0]}):</span>
                          <span>Rs. {selectedZone.deliveryFee}</span>
                        </div>
                        <div className="flex justify-between border-t border-forest-200 pt-1.5 font-bold text-sm text-forest-900">
                          <span>Grand Total:</span>
                          <span>Rs. {cartTotal.toLocaleString()}</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-serif font-bold text-base py-3.5 px-6 rounded-xl transition-all shadow-md hover:translate-y-[-1px] cursor-pointer"
                      >
                        Confirm Cash on Delivery
                      </button>
                    </form>
                  </div>
                )}
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOATING WHATSAPP CHAT DRAWER */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
        <AnimatePresence>
          {isWhatsAppOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="mb-4 bg-white shadow-2xl border border-forest-100 rounded-2xl w-80 md:w-96 overflow-hidden flex flex-col"
            >
              {/* WhatsApp Header */}
              <div className="bg-forest-800 text-warmcream-50 p-3.5 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center font-bold text-white shadow-inner animate-pulse">
                     WA
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-sm leading-none flex items-center gap-1.5">
                      <span>Books & Paws Lahore</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                    </h4>
                    <span className="text-[10px] opacity-80 uppercase tracking-widest font-mono">Instant Support Assistant</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsWhatsAppOpen(false)}
                  className="p-1 rounded-lg hover:bg-forest-700 transition-colors text-warmcream-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Thread */}
              <div className="p-3 h-64 overflow-y-auto space-y-2.5 bg-[#eae6df]">
                {whatsappChatHistory.map((chat, idx) => (
                  <div
                    key={idx}
                    className={`flex ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`p-2.5 max-w-[85%] rounded-2xl text-xs leading-relaxed shadow-sm ${
                        chat.sender === 'user'
                          ? 'bg-emerald-100 text-forest-900 rounded-tr-none'
                          : 'bg-white text-forest-900 rounded-tl-none'
                      }`}
                    >
                      {chat.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Prompt Chips */}
              <div className="p-2 border-t border-forest-100 bg-warmcream-100 flex flex-wrap gap-1">
                <button
                  onClick={() => {
                    setWhatsAppMsg("Where is your cafe in Gulberg III?");
                  }}
                  className="text-[10px] bg-white border border-forest-100 rounded-full px-2 py-1 text-forest-700 font-medium hover:border-forest-400 transition-colors"
                >
                  📍 Gulberg Address
                </button>
                <button
                  onClick={() => {
                    setWhatsAppMsg("Is it okay if I bring my golden retriever?");
                  }}
                  className="text-[10px] bg-white border border-forest-100 rounded-full px-2 py-1 text-forest-700 font-medium hover:border-forest-400 transition-colors"
                >
                  🐕 Bring My Puppy?
                </button>
                <button
                  onClick={() => {
                    setWhatsAppMsg("Tell me about Cash on Delivery options.");
                  }}
                  className="text-[10px] bg-white border border-forest-100 rounded-full px-2 py-1 text-forest-700 font-medium hover:border-forest-400 transition-colors"
                >
                  🚚 Delivery Options
                </button>
              </div>

              {/* Input Form */}
              <form onSubmit={sendWhatsAppSimulatedMsg} className="p-2 border-t border-forest-100 bg-white flex space-x-1.5">
                <input
                  type="text"
                  placeholder="Type a message or policy question..."
                  value={whatsAppMsg}
                  onChange={(e) => setWhatsAppMsg(e.target.value)}
                  className="flex-1 text-xs border border-forest-100 rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-3 text-xs font-serif font-bold transition-all"
                >
                  Send
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Float Activation Trigger button with customized pulsating green logo */}
        <div className="relative">
          {/* Subtle glowing pulse ring */}
          <motion.div
            className="absolute inset-0 rounded-full bg-emerald-500/40 -z-10 pointer-events-none"
            animate={{
              scale: [1, 1.35, 1.6],
              opacity: [0.7, 0.3, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3, // 2s duration + 3s delay = 5s total cycle
              ease: "easeOut",
            }}
          />
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsWhatsAppOpen(!isWhatsAppOpen)}
            className="relative z-10 flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-serif font-bold py-3.5 px-5 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer"
            id="whatsapp-trigger"
          >
            <Phone className="w-4 h-4 fill-white" />
            <span className="text-sm">Inquire on WhatsApp</span>
          </motion.button>
        </div>
      </div>


      {/* MAIN LAYOUT */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 md:py-10">
        
        {/* TAB 1: HOME CENTER */}
        {activeTab === 'home' && (
          <div className="space-y-12">
            
            {/* HERO HERO SECTION */}
            <section className="bg-forest-900 text-warmcream-50 rounded-3xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-2">
              
              <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center space-y-6">
                <div>
                  <span className="text-terracotta-100 font-mono text-xs uppercase tracking-widest bg-forest-600/50 border border-forest-100/20 px-3 py-1 rounded-full inline-block mb-3">
                    📖 Literati + Furry Companions 🐾
                  </span>
                  <h2 className="font-serif font-semibold text-3xl md:text-5xl leading-tight">
                    Where Bookworms <br />
                    Meet Wagging Tails.
                  </h2>
                </div>
                
                <p className="text-warmcream-100/80 text-sm md:text-base leading-relaxed">
                  Welcome to <strong>Books & Paws Lahore</strong>. Nestled in the heart of Gulberg III, we are Lahore's first premium literary sanctuary where you can explore dapper national literature, shop bookish pet accessories, or unwind in our cozy garden with your loyal companion over warm Pink tea.
                </p>

                <div className="flex flex-wrap gap-3 pt-3">
                  <button
                    onClick={() => setActiveTab('matchmaker')}
                    className="bg-terracotta-500 hover:bg-terracotta-600 text-white font-serif font-bold px-6 py-3.5 rounded-xl transition-all shadow-md flex items-center space-x-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Try AI Book Matchmaker</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('cafe')}
                    className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-serif font-bold px-6 py-3.5 rounded-xl transition-all cursor-pointer"
                  >
                    Reserve Coffee Nook
                  </button>
                </div>
              </div>

              {/* Beautiful side graphic layout representing warmth */}
              <div className="relative h-64 lg:h-auto min-h-[320px] bg-gradient-to-tr from-forest-800 to-forest-600 flex items-center justify-center p-8 overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-terracotta-500/20 via-transparent to-transparent"></div>
                
                {/* Floating graphic card mockups */}
                <div className="relative w-full max-w-sm border border-white/10 bg-white/5 backdrop-blur-md rounded-2xl p-6 shadow-2xl text-center space-y-4">
                  <div className="w-14 h-14 bg-terracotta-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-terracotta-600/30">
                    <Heart className="w-6 h-6 fill-white" />
                  </div>
                  <h3 className="font-serif font-bold text-lg">Weekly Reads & Treats</h3>
                  <p className="text-xs text-warmcream-100/70">
                    "A room without books is like a body without a soul... and a garden without a dog is simply too quiet."
                  </p>
                  
                  {/* Lahore location strip */}
                  <div className="flex items-center justify-center space-x-1 text-[10px] text-terracotta-100 font-mono uppercase bg-forest-900/60 py-1.5 px-3 rounded-full border border-white/5">
                    <MapPin className="w-3 h-3 text-terracotta-400" />
                    <span>Street 4, Off MM Alam Rd, Gulberg III</span>
                  </div>
                </div>
              </div>
            </section>


            {/* BENTO GRID: STORE EXPERIENCES */}
            <section className="space-y-6">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <h3 className="font-serif font-bold text-2xl md:text-3xl text-forest-800">Designed For Quiet Pleasures</h3>
                <p className="text-sm text-forest-600">Step inside our four distinct Lahore cafe pavilions catering to comfort and canine luxury.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Bento Item 1 */}
                <div className="bg-white border border-forest-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center font-bold">
                       01
                    </div>
                    <h4 className="font-serif font-bold text-lg text-forest-900">The Cozy Veranda</h4>
                    <p className="text-xs text-forest-600 leading-relaxed">
                      Sip freshly brewed cardamom Karak Chai or flat whites while your cat rests on comfortable Persian pillows or hand-crafted floor rugs under cooling fans.
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('cafe')} 
                    className="text-xs font-bold text-terracotta-600 hover:text-terracotta-700 flex items-center group pt-3 mt-auto self-start"
                  >
                    <span>Reserve a slot</span>
                    <ChevronRight className="w-3 h-3 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                {/* Bento Item 2 */}
                <div className="bg-white border border-forest-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center font-bold">
                       02
                    </div>
                    <h4 className="font-serif font-bold text-lg text-forest-900">Curated Local Corner</h4>
                    <p className="text-xs text-forest-600 leading-relaxed">
                      Explore beautiful novels written by local Pakistani English authors or standard translations of classics. Filter books by poetry, fiction, or historic chronicles.
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('books')} 
                    className="text-xs font-bold text-terracotta-600 hover:text-terracotta-700 flex items-center group pt-3 mt-auto self-start"
                  >
                    <span>Browse Book Corner</span>
                    <ChevronRight className="w-3 h-3 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                {/* Bento Item 3 */}
                <div className="bg-white border border-forest-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-600 flex items-center justify-center font-bold">
                       03
                    </div>
                    <h4 className="font-serif font-bold text-lg text-forest-900">Bookish Dog Bandanas</h4>
                    <p className="text-xs text-forest-600 leading-relaxed">
                      Dress your paws in high sophistication. Check out our signature "Shakespeare" or "Sherlock Bones" bandanas, hand-woven with fine local Pakistani cotton.
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('paws')} 
                    className="text-xs font-bold text-terracotta-600 hover:text-terracotta-700 flex items-center group pt-3 mt-auto self-start"
                  >
                    <span>Go to Paws Shop</span>
                    <ChevronRight className="w-3 h-3 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

              </div>
            </section>


            {/* DUAL PRODUCT PREVIEW: SEEN ON INSTAGRAM */}
            <section className="bg-warmcream-100 rounded-3xl p-6 md:p-10 border border-forest-100 grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Featured Book */}
              <div className="space-y-4 flex flex-col justify-between bg-white p-5 md:p-7 rounded-2xl border border-forest-100 shadow-sm">
                <div>
                  <span className="px-2 py-0.5 bg-forest-100 text-forest-800 text-[10px] font-mono font-bold uppercase rounded-full">
                    Featured Reading of the Season
                  </span>
                  <h4 className="font-serif font-bold text-xl md:text-2xl mt-1.5 text-forest-900">Moth Smoke</h4>
                  <p className="text-xs text-forest-500 font-medium">By Mohsin Hamid — Set in Lahore</p>
                  <p className="text-xs text-forest-600 leading-relaxed mt-2.5">
                    "In 1998, as testing of nuclear missiles electrifies the summer evening air, a young banker loses his job, triggering a dramatic descent into love, passion, and Lahore's buzzing underworld..."
                  </p>
                  <div className="flex items-center space-x-1 text-terracotta-500 mt-3">
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <span className="text-xs font-bold text-forest-700 ml-1">4.8 Rating</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-forest-50">
                  <span className="font-mono text-base font-bold text-forest-900">Rs. 1,250</span>
                  <button
                    onClick={() => {
                      const book = BOOKS_DATA.find(b => b.id === 'b1');
                      if (book) addToCart(book, 'book');
                    }}
                    className="px-4 py-2 bg-forest-800 hover:bg-forest-700 text-warmcream-50 rounded-xl text-xs font-semibold font-serif transition-colors"
                  >
                    Add to Bundle Bag
                  </button>
                </div>
              </div>

              {/* Featured Groom / Accessory */}
              <div className="space-y-4 flex flex-col justify-between bg-white p-5 md:p-7 rounded-2xl border border-forest-100 shadow-sm">
                <div>
                  <span className="px-2 py-0.5 bg-terracotta-50 text-terracotta-700 text-[10px] font-mono font-bold uppercase rounded-full">
                    Instagram Best-Seller
                  </span>
                  <h4 className="font-serif font-bold text-xl md:text-2xl mt-1.5 text-forest-900">Sherlock Bones Tweed Bandana</h4>
                  <p className="text-xs text-forest-500 font-medium">"Elementary, my dear reader!"</p>
                  <p className="text-xs text-forest-600 leading-relaxed mt-2.5">
                    Beautifully woven on vintage looms in our Punjab cotton circle, this rich green and amber tweed bandana lets your loyal hound express their sheer analytical brilliance in complete comfort.
                  </p>
                  <div className="flex items-center space-x-1 text-terracotta-500 mt-3">
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <Star className="w-4 h-4 fill-terracotta-500" />
                    <span className="text-xs font-bold text-forest-700 ml-1">4.9 Rating</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-forest-50">
                  <span className="font-mono text-base font-bold text-forest-900">Rs. 890</span>
                  <button
                    onClick={() => {
                      const gear = PET_ITEMS_DATA.find(p => p.id === 'p1' || p.id === 'p2');
                      if (gear) addToCart(gear, 'pet');
                    }}
                    className="px-4 py-2 bg-forest-800 hover:bg-forest-700 text-warmcream-50 rounded-xl text-xs font-semibold font-serif transition-colors"
                  >
                    Add to Bundle Bag
                  </button>
                </div>
              </div>

            </section>

          </div>
        )}


        {/* TAB 2: BOOK CORNER */}
        {activeTab === 'books' && (
          <div className="space-y-8">
            
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-forest-100 pb-5">
              <div className="space-y-1">
                <h3 className="font-serif font-semibold text-2xl md:text-3xl text-forest-900">The Book Corner</h3>
                <p className="text-xs text-forest-600">A hand-picked collection of local literature, modern paperbacks, and young reading tales.</p>
              </div>

              {/* Genre Selection & Interactive Search bar */}
              <div className="flex flex-col sm:flex-row gap-3.5 items-stretch sm:items-center">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-forest-400" />
                  <input
                    type="text"
                    placeholder="Search by title or author..."
                    value={bookSearch}
                    onChange={(e) => setBookSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-forest-200 focus:border-forest-600 outline-none rounded-xl text-sm bg-white min-w-[200px]"
                  />
                  {bookSearch && (
                    <button onClick={() => setBookSearch('')} className="absolute right-3 top-3 text-forest-400 hover:text-forest-600">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1 bg-warmcream-100 p-1 rounded-xl border border-forest-50">
                  {['All', 'Pakistani Literature', 'Fiction', 'Non-Fiction', 'Children'].map(gen => (
                    <button
                      key={gen}
                      onClick={() => setSelectedBookGenre(gen)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedBookGenre === gen 
                          ? 'bg-forest-800 text-warmcream-50 shadow-sm' 
                          : 'text-forest-700 hover:text-forest-900 hover:bg-warmcream-200/50'
                      }`}
                    >
                      {gen === 'Children' ? "Children's" : gen}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Books Listing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {BOOKS_DATA.filter(book => {
                const matchesGenre = selectedBookGenre === 'All' || book.genre === selectedBookGenre;
                const matchesSearch = book.title.toLowerCase().includes(bookSearch.toLowerCase()) || 
                                     book.author.toLowerCase().includes(bookSearch.toLowerCase());
                return matchesGenre && matchesSearch;
              }).map(book => (
                <div key={book.id} className="bg-white border border-forest-100 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between hover:translate-y-[-2px] transition-all duration-200">
                  <div className="relative">
                    <img 
                      src={book.image} 
                      alt={book.title} 
                      className="w-full h-48 object-cover object-center bg-gray-100"
                      referrerPolicy="no-referrer"
                    />
                    {book.featured && (
                      <span className="absolute top-3 left-3 bg-terracotta-500 text-white font-mono text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-md">
                        Staff Pick
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 bg-forest-900/85 backdrop-blur-sm text-warmcream-50 font-mono text-[10px] px-2.5 py-1 rounded-md border border-white/10">
                      {book.genre}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <h4 className="font-serif font-bold text-base text-forest-900 line-clamp-1 leading-snug">{book.title}</h4>
                      <p className="text-xs text-forest-500 font-medium">By {book.author}</p>
                      <p className="text-xs text-forest-600 line-clamp-2 pt-1 leading-relaxed">{book.description}</p>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-forest-400">Stock: <strong className="text-forest-700">{book.stock} left</strong></span>
                        <div className="flex items-center text-terracotta-500">
                          <Star className="w-3.5 h-3.5 fill-terracotta-500" />
                          <span className="font-bold ml-0.5 text-forest-800">{book.rating}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-forest-50">
                        <span className="font-mono text-sm font-bold text-forest-900">Rs. {book.price.toLocaleString()}</span>
                        <button
                          onClick={() => addToCart(book, 'book')}
                          className="px-3.5 py-2 bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-medium font-serif text-xs rounded-xl transition-all shadow flex items-center space-x-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Bundle</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>

          </div>
        )}


        {/* TAB 3: PET GOODS / PAWS CORNER */}
        {activeTab === 'paws' && (
          <div className="space-y-8">
            
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-forest-100 pb-5">
              <div className="space-y-1">
                <h3 className="font-serif font-semibold text-2xl md:text-3xl text-forest-900">The Paws Shop</h3>
                <p className="text-xs text-forest-600">Adorn your furry friends with handcrafted Lahori-woven accessories, toys, and premium dry bites.</p>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-3.5 items-stretch sm:items-center">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-forest-400" />
                  <input
                    type="text"
                    placeholder="Search pets accessories..."
                    value={petSearch}
                    onChange={(e) => setPetSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-forest-200 focus:border-forest-600 outline-none rounded-xl text-sm bg-white min-w-[200px]"
                  />
                  {petSearch && (
                    <button onClick={() => setPetSearch('')} className="absolute right-3 top-3 text-forest-400 hover:text-forest-600">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1 bg-warmcream-100 p-1 rounded-xl border border-forest-50">
                  {['All', 'Wearables', 'Toys', 'Snacks', 'Beds'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedPetCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedPetCategory === cat 
                          ? 'bg-forest-800 text-warmcream-50 shadow-sm' 
                          : 'text-forest-700 hover:text-forest-900 hover:bg-warmcream-200/50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Accessories Listing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {PET_ITEMS_DATA.filter(item => {
                const matchesCat = selectedPetCategory === 'All' || item.category === selectedPetCategory;
                const matchesSearch = item.name.toLowerCase().includes(petSearch.toLowerCase()) || 
                                    item.description.toLowerCase().includes(petSearch.toLowerCase());
                return matchesCat && matchesSearch;
              }).map(item => (
                <div key={item.id} className="bg-white border border-forest-100 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between hover:translate-y-[-2px] transition-all duration-200">
                  <div className="relative">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-48 object-cover object-center bg-gray-100"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-3 right-3 bg-forest-900/85 backdrop-blur-sm text-warmcream-50 font-mono text-[10px] px-2.5 py-1 rounded-md border border-white/10">
                      {item.category}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <h4 className="font-serif font-bold text-base text-forest-900 line-clamp-1 leading-snug">{item.name}</h4>
                      {item.quote ? (
                        <p className="text-xs text-terracotta-600 font-serif italic mt-0.5">"{item.quote}"</p>
                      ) : (
                        <p className="text-xs text-forest-500 font-medium">Comfort engineered</p>
                      )}
                      <p className="text-xs text-forest-600 line-clamp-2 pt-1 leading-relaxed">{item.description}</p>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-forest-400">Stock: <strong className="text-forest-700">{item.stock} left</strong></span>
                        <div className="flex items-center text-terracotta-500">
                          <Star className="w-3.5 h-3.5 fill-terracotta-500" />
                          <span className="font-bold ml-0.5 text-forest-800">{item.rating}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-forest-50">
                        <span className="font-mono text-sm font-bold text-forest-900">Rs. {item.price.toLocaleString()}</span>
                        <button
                          onClick={() => addToCart(item, 'pet')}
                          className="px-3.5 py-2 bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-medium font-serif text-xs rounded-xl transition-all shadow flex items-center space-x-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Bundle</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>

          </div>
        )}


        {/* TAB 4: COZY CAFE MENU & SLOTS RESERVATION */}
        {activeTab === 'cafe' && (
          <div className="space-y-12">
            
            {/* Split layout: Cafe Intro & Slots Reservation */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Cafe Details & Beautiful Menu (Left 7 Cols) */}
              <div className="lg:col-span-7 space-y-8">
                
                <div className="space-y-3">
                  <span className="text-xs font-mono uppercase bg-forest-100 text-forest-800 px-3 py-1 rounded-full font-bold">
                    Cafe Menu & Culinary Craft
                  </span>
                  <h3 className="font-serif font-bold text-2xl md:text-3xl text-forest-900">Sip Kashmiri Pink Tea While Your Hound Snoozes</h3>
                  <p className="text-sm text-forest-600 leading-relaxed">
                    Our cafe kitchen curates dapper snacks and premium roasts for human readers, alongside carefully balanced treats specifically developed for dog and cat safety. Our specialty is the <strong>The Legendary Puppuccino</strong> (topped with localized goat milk powder).
                  </p>
                </div>

                {/* Styled Menu Categorized list */}
                <div className="bg-white border border-forest-100 rounded-2xl overflow-hidden shadow-sm">
                  <div className="p-4 bg-warmcream-100 border-b border-forest-100 flex justify-between items-center">
                    <span className="font-serif font-bold text-forest-900">The Books & Paws Cafe Card</span>
                    <span className="text-[10px] font-mono text-forest-500 uppercase tracking-widest">Fresh daily in Gulberg</span>
                  </div>

                  <div className="divide-y divide-forest-50">
                    {CAFE_MENU.map(menuItem => (
                      <div key={menuItem.id} className="p-4 flex items-start justify-between space-x-4">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-serif font-bold text-sm text-forest-900">{menuItem.name}</span>
                            {menuItem.isPopular && (
                              <span className="text-[9px] bg-terracotta-50 text-terracotta-600 border border-terracotta-100 px-1.5 py-0.5 rounded uppercase font-mono font-bold">
                                Popular
                              </span>
                            )}
                            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                              menuItem.category === 'Pet Treat' ? 'bg-forest-50 text-forest-700' : 'bg-warmcream-100 text-forest-600'
                            }`}>
                              {menuItem.category}
                            </span>
                          </div>
                          <p className="text-xs text-forest-500 leading-relaxed">{menuItem.description}</p>
                        </div>
                        <span className="font-mono text-sm font-bold text-forest-800 shrink-0">Rs. {menuItem.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pet Rules notice */}
                <div className="bg-forest-900 text-warmcream-50 p-5 rounded-2xl space-y-2 border border-forest-800">
                  <h4 className="font-serif font-bold text-sm flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-terracotta-400" />
                    <span>Our Pet Hospitality Policy</span>
                  </h4>
                  <ul className="text-xs space-y-1 list-disc list-inside text-warmcream-100/90 leading-relaxed">
                    <li>All visiting dogs or cats must have up-to-date vaccinations.</li>
                    <li>Leashes are appreciated in transitional pathways; free-roaming is allowed in designated play nooks under parental supervision.</li>
                    <li>Please represent basic courtesy: we supply scooping bags and hygiene wipe stations across the garden corridor.</li>
                  </ul>
                </div>

              </div>

              {/* Booking Slot Form (Right 5 Cols) */}
              <div className="lg:col-span-5 bg-warmcream-100 border border-forest-100 rounded-3xl p-6 md:p-8 space-y-6">
                
                <div className="space-y-1.5 text-center lg:text-left">
                  <h4 className="font-serif font-bold text-xl text-forest-900 flex items-center justify-center lg:justify-start gap-1">
                    <Calendar className="w-5 h-5 text-terracotta-500" />
                    <span>Reserve Reading Corner</span>
                  </h4>
                  <p className="text-[11px] text-forest-600">Avoid the weekend rush. Secure a sunlit garden table or specialized pet sofa slot in Lahore.</p>
                </div>

                {bookingConfirmed ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8 space-y-4"
                  >
                    <div className="w-12 h-12 bg-forest-800 text-white rounded-full flex items-center justify-center mx-auto shadow">
                      <Check className="w-6 h-6" />
                    </div>
                    <div className="space-y-2">
                      <h5 className="font-serif font-bold text-lg text-forest-900">Slot Confirmed!</h5>
                      <p className="text-xs text-forest-600 max-w-xs mx-auto">
                        Thank you, <strong className="text-forest-800">{booking.name}</strong>. Your reading nook for <strong className="text-forest-800">{booking.petCount} pets</strong> is locked for <strong className="text-forest-850">{booking.date}</strong> at <strong className="text-forest-850">{booking.timeSlot}</strong>.
                      </p>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-forest-100 text-left text-[11px] font-mono space-y-1.5">
                      <div className="text-center text-forest-500 border-b border-forest-50 pb-1.5 mb-1.5 uppercase font-bold tracking-wider">Reservation Pass</div>
                      <div className="flex justify-between"><span>Guest:</span> <span>{booking.name}</span></div>
                      <div className="flex justify-between"><span>Phone Contact:</span> <span>{booking.phone}</span></div>
                      <div className="flex justify-between"><span>Slot Time:</span> <span>{booking.timeSlot}</span></div>
                      <div className="flex justify-between"><span>Date:</span> <span>{booking.date}</span></div>
                      <div className="flex justify-between"><span>Furry Buddies:</span> <span>{booking.petCount}</span></div>
                    </div>

                    <button
                      onClick={() => {
                        setBookingConfirmed(false);
                        setBooking({
                          name: '',
                          phone: '',
                          date: new Date().toISOString().split('T')[0],
                          timeSlot: TIME_SLOTS[0],
                          petCount: 0,
                          specialRequests: ''
                        });
                      }}
                      className="px-4 py-2 bg-forest-800 hover:bg-forest-700 text-warmcream-50 text-xs font-semibold rounded-xl transition-all"
                    >
                      Book Another Slot
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-4">
                    
                    {/* Pet Profile Pre-fill Helper */}
                    {profileName ? (
                      <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center justify-between text-xs text-forest-850">
                        <div className="flex items-center space-x-2">
                          <span className="text-base animate-bounce">🐾</span>
                          <div>
                            <p className="font-semibold text-emerald-800">Use Saved Pet Profile</p>
                            <p className="text-[10px] text-forest-600 font-mono">{profileName} ({profileBreed})</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setBooking({
                              ...booking,
                              petCount: 1,
                              specialRequests: `Pet: ${profileName} (${profileBreed}), Last Vac: ${profileDate}`
                            });
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-2.5 py-1 rounded-lg text-[10px] transition-colors cursor-pointer shrink-0"
                        >
                          Pre-fill Form
                        </button>
                      </div>
                    ) : (
                      <div className="bg-warmcream-50 border border-forest-100 p-3 rounded-xl flex items-center justify-between text-xs text-forest-600">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[11px] leading-none">💡</span>
                          <p className="text-[10px] leading-normal font-medium">Have a saved pet? Set up their profile to pre-fill instantly.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('profile')}
                          className="text-terracotta-600 hover:underline font-bold text-[10px] shrink-0 font-mono"
                        >
                          Setup
                        </button>
                      </div>
                    )}

                    {/* Full Name */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-forest-600 block">Your Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Ahmad Raza"
                        value={booking.name}
                        onChange={(e) => setBooking({ ...booking, name: e.target.value })}
                        className="w-full bg-white border border-forest-200 rounded-xl p-3 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium"
                      />
                    </div>

                    {/* Phone details */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-forest-600 block">Contact Phone (Cell)</label>
                      <input
                        type="tel"
                        required
                        placeholder="03217654321"
                        value={booking.phone}
                        onChange={(e) => setBooking({ ...booking, phone: e.target.value })}
                        className="w-full bg-white border border-forest-200 rounded-xl p-3 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium"
                      />
                    </div>

                    {/* Date and Time slots */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-forest-600 block">Desired Date</label>
                        <input
                          type="date"
                          required
                          value={booking.date}
                          onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                          className="w-full bg-white border border-forest-200 rounded-xl p-3 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono uppercase text-forest-600 block">Time Interval</label>
                        <select
                          value={booking.timeSlot}
                          onChange={(e) => setBooking({ ...booking, timeSlot: e.target.value })}
                          className="w-full bg-white border border-forest-200 rounded-xl p-3 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium"
                        >
                          {TIME_SLOTS.map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Pet count */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-forest-600 block">Number of Accompanying Pets</label>
                      <div className="flex items-center space-x-2">
                        {[0, 1, 2, 3].map(cnt => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => setBooking({ ...booking, petCount: cnt })}
                            className={`flex-1 py-2.5 rounded-lg border text-xs font-mono font-bold transition-all ${
                              booking.petCount === cnt
                                ? 'bg-forest-800 border-forest-800 text-warmcream-50'
                                : 'bg-white border-forest-200 text-forest-700 hover:border-forest-400'
                            }`}
                          >
                            {cnt === 0 ? "None (Just me!)" : cnt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Special request notes */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-forest-600 block">Accompanying Breed / Special Requests (Optional)</label>
                      <textarea
                        rows={2}
                        placeholder="e.g. My cat requires quiet sofa space, or would like a clean Puppuccino waiting..."
                        value={booking.specialRequests}
                        onChange={(e) => setBooking({ ...booking, specialRequests: e.target.value })}
                        className="w-full bg-white border border-forest-200 rounded-xl p-3 text-xs text-forest-800 focus:outline-none focus:border-forest-600 resize-none font-medium"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-serif font-bold text-base py-3 px-6 rounded-xl transition-all shadow cursor-pointer"
                    >
                      Lock My Pass Card
                    </button>
                  </form>
                )}

              </div>

            </div>

          </div>
        )}


        {/* TAB 5: COMMUNITYRESCUE & HOME DELIVERY */}
        {activeTab === 'adoption' && (
          <div className="space-y-16">
            
            {/* Sector 1: Rescue Adoption Spot */}
            <div className="space-y-6">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <span className="px-3 py-1 bg-terracotta-50 text-terracotta-700 rounded-full text-xs font-bold uppercase tracking-wider font-mono border border-terracotta-100">
                  Local Lahore Shorthairs & Mix Pointers
                </span>
                <h3 className="font-serif font-bold text-2xl md:text-3xl text-forest-900">Adopt, Don't Shop 🤝</h3>
                <p className="text-xs text-forest-600">
                  We partner with Lahori animal welfare centers to host vaccinated cats and dogs looking for absolute love. Stop by our cafe and read to them!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {RESCUE_PETS.map(pet => (
                  <div key={pet.id} className="bg-white border border-forest-100 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
                    <div className="relative">
                      <img 
                        src={pet.image} 
                        alt={pet.name} 
                        className="w-full h-56 object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className={`absolute top-4 right-4 text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-md ${
                        pet.status === 'Available' ? 'bg-emerald-600 text-white' : 'bg-forest-850 text-warmcream-200'
                      }`}>
                        {pet.status === 'Available' ? 'Available for Foster' : 'Temporarily Fostered'}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h4 className="font-serif font-bold text-lg text-forest-900 leading-none">{pet.name}</h4>
                          <span className="text-[10px] font-mono bg-warmcream-100 text-forest-700 px-2 py-0.5 rounded-md border border-forest-100">{pet.gender}, {pet.age}</span>
                        </div>
                        <p className="text-[11px] text-terracotta-600 font-bold tracking-tight uppercase leading-none">{pet.breed}</p>
                        <p className="text-xs text-forest-600 leading-relaxed pt-1">{pet.story}</p>
                      </div>

                      <div className="pt-3 border-t border-forest-50 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-forest-400">Vaccinated & Neutered</span>
                        <button
                          onClick={() => {
                            setIsWhatsAppOpen(true);
                            setWhatsAppMsg(`As-salamu alaykum! I am highly interested in inquiring about adoptable pet: ${pet.name} (${pet.breed})! Please let me know the procedure.`);
                          }}
                          className="px-4 py-2 bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-medium font-serif text-xs rounded-xl transition-all shadow"
                        >
                          Adopt {pet.name}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sector 2: Interactive Delivery Logistics */}
            <div className="bg-warmcream-100 rounded-3xl p-6 md:p-10 border border-forest-100 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Delivery Info */}
                <div className="lg:col-span-7 space-y-4">
                  <h4 className="font-serif font-bold text-2xl text-forest-900 flex items-center gap-1.5">
                    <Truck className="w-6 h-6 text-terracotta-500" />
                    <span>Real-time Lahore Delivery Checker</span>
                  </h4>
                  <p className="text-sm text-forest-600 leading-relaxed">
                    Choose from our curated local delivery map. Running out of premium pet cookies or need a great weekend novel immediately in Lahore? Select your township below to inspect estimated dispatch intervals and transparent drop rates.
                  </p>

                  <div className="border border-forest-200 rounded-2xl bg-white overflow-hidden divide-y divide-forest-50">
                    {DELIVERY_ZONES.map(dz => (
                      <div key={dz.name} className="p-3.5 flex justify-between items-center text-xs md:text-sm font-medium">
                        <div className="flex items-center space-x-2 text-forest-800">
                          <MapPin className="w-4 h-4 text-terracotta-500 shrink-0" />
                          <span>{dz.name}</span>
                        </div>
                        <div className="flex items-center space-x-6">
                          <span className="text-[11px] font-mono bg-forest-50 text-forest-700 px-2 py-0.5 rounded">{dz.promisedHours}</span>
                          <span className="font-mono font-bold text-forest-900">Rs. {dz.deliveryFee}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Fee details CTA card */}
                <div className="lg:col-span-5 bg-white border border-forest-100 rounded-2xl p-6 text-center space-y-4">
                  <div className="w-12 h-12 bg-forest-50 text-forest-800 rounded-full flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-5 h-5 text-terracotta-600" />
                  </div>
                  <h5 className="font-serif font-bold text-lg text-forest-900">Build Your Custom Bundle</h5>
                  <p className="text-xs text-forest-650 leading-relaxed">
                    Combine beautiful books, soft bandanas, and fresh treats. Pay securely with Cash on Delivery (COD) across Lahore. Same-day shipping applies automatically!
                  </p>
                  <button
                    onClick={() => setActiveTab('books')}
                    className="w-full bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-serif font-bold text-sm py-3 px-6 rounded-xl transition-all"
                  >
                    Start Curating Wallet
                  </button>
                </div>

              </div>
            </div>

          </div>
        )}


        {/* TAB 6: AI MATCHMAKER recommendation System */}
        {activeTab === 'matchmaker' && (
          <div className="space-y-8 max-w-3xl mx-auto">
            
            {/* Matchmaker introduction headings */}
            <div className="text-center space-y-2">
              <span className="text-xs font-mono uppercase bg-terracotta-50 text-terracotta-700 px-3.5 py-1.5 rounded-full font-bold border border-terracotta-100 inline-block">
                Resident AI Librarian & Pet Concierge ✨
              </span>
              <h3 className="font-serif font-bold text-3xl md:text-4xl text-forest-900">The Cozy Paws & Pages Matchmaker</h3>
              <p className="text-xs text-forest-600 leading-relaxed max-w-lg mx-auto">
                Powered by Gemini AI, tell us our reader's style and describe your pet's breed or daily temperament. Our system will custom synthesize the perfect Book + Pet accessory pair.
              </p>
            </div>

            {/* Input card container */}
            <div className="bg-white border border-forest-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
              
              <div className="space-y-4">
                
                {/* Reading taste input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-forest-600 block">1. What are your reading tastes / interests?</label>
                  <input
                    type="text"
                    placeholder="e.g. atmospheric courtroom thrillers, magical realism set in Asia, or warm cozy self-care"
                    value={readingInterest}
                    onChange={(e) => setReadingInterest(e.target.value)}
                    className="w-full bg-warmcream-50 border border-forest-100 rounded-xl p-3.5 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium placeholder:text-forest-400"
                  />
                </div>

                {/* Pet personality vibe */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-forest-600 block">2. Describe your pet's personality or breed vibe</label>
                  <input
                    type="text"
                    placeholder="e.g. extremely energetic young husky, or a sleepy old Persian cat who loves high perches"
                    value={petVibe}
                    onChange={(e) => setPetVibe(e.target.value)}
                    className="w-full bg-warmcream-50 border border-forest-100 rounded-xl p-3.5 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium placeholder:text-forest-400"
                  />
                </div>
              </div>

              {/* Demo Assist panel */}
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-forest-400 font-mono">Quick Test:</span>
                <button
                  type="button"
                  onClick={fillDemoMatchmaker}
                  className="text-terracotta-600 hover:underline hover:text-terracotta-700 font-medium flex items-center space-x-1"
                >
                  <span>🪄 Auto-fill Lahore Cozy Demo</span>
                </button>
              </div>

              {/* Error block */}
              {matchError && (
                <div className="bg-red-50 border border-red-100 text-red-700 text-xs p-3.5 rounded-xl flex items-start gap-1.5 leading-normal">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{matchError}</span>
                </div>
              )}

              {/* Submission button with loading spinner */}
              <button
                onClick={runMatchmaker}
                disabled={matchLoading}
                className="w-full bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-serif font-bold text-base py-4 px-6 rounded-xl transition-all shadow disabled:opacity-75 flex items-center justify-center space-x-2"
              >
                {matchLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
                    <span>Brewing Lahori Literati Recs...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Custom Paws & Pages Pair</span>
                  </>
                )}
              </button>

            </div>

            {/* AI Recommendation Result Rendering */}
            <AnimatePresence>
              {matchResult && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6"
                >
                  
                  {/* Styled Ticket / Certificate layout */}
                  <div className="bg-gradient-to-tr from-forest-900 to-forest-850 text-warmcream-100 border border-forest-800 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden space-y-6">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-12 translate-y-[-12px] pointer-events-none"></div>
                    
                    {/* Badge */}
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <div>
                        <h4 className="font-serif font-bold text-xl text-warmcream-50">Curated Match Pass</h4>
                        <p className="text-[10px] font-mono uppercase tracking-widest text-terracotta-200">Books & Paws Lahore • Custom Print</p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-terracotta-500 text-white flex items-center justify-center">
                        <Gift className="w-5 h-5" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      
                      {/* Left side: Book */}
                      <div className="space-y-2.5 bg-black/15 p-4 rounded-2xl border border-white/5">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-terracotta-300 font-bold block">
                           curated book pair
                        </span>
                        <div>
                          <h5 className="font-serif font-bold text-lg text-white leading-tight">{matchResult.book.title}</h5>
                          <p className="text-xs text-warmcream-200/80 italic">By {matchResult.book.author}</p>
                          <span className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded mt-1.5 inline-block text-warmcream-100">
                            {matchResult.book.genre}
                          </span>
                        </div>
                        <p className="text-xs text-warmcream-100/70 leading-relaxed pr-2 pt-1">{matchResult.book.description}</p>
                        <div className="text-xs text-terracotta-200 pt-1 border-t border-white/5">
                          <strong>Why it fits:</strong> "{matchResult.book.whyMatchesReader}"
                        </div>
                      </div>

                      {/* Right side: Pet item */}
                      <div className="space-y-2.5 bg-black/15 p-4 rounded-2xl border border-white/5">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-terracotta-300 font-bold block">
                           curated pet care match
                        </span>
                        <div>
                          <h5 className="font-serif font-bold text-lg text-white leading-tight">{matchResult.petMatch.item}</h5>
                          <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded mt-1 inline-block">
                            {matchResult.petMatch.vibeMatch}
                          </span>
                        </div>
                        <p className="text-xs text-warmcream-100/70 leading-relaxed pr-2 pt-1">{matchResult.petMatch.description}</p>
                        <div className="text-xs text-warmcream-100/60 pt-2 border-t border-white/5 flex items-center gap-1">
                          <span>Pair with a safe</span>
                          <strong className="text-warmcream-200">The Legendary Puppuccino</strong>
                        </div>
                      </div>

                    </div>

                    {/* Verdict */}
                    <div className="pt-4 border-t border-white/10 text-center">
                      <p className="text-xs text-warmcream-50 font-serif leading-relaxed italic max-w-xl mx-auto">
                        <strong>Librarian Verdict:</strong> "{matchResult.cozyVerdict}"
                      </p>
                    </div>

                    {/* Call to Order matches */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-3">
                      <button
                        onClick={() => {
                          const mockBookItem: Book = {
                            id: `ai-b-${Date.now()}`,
                            title: matchResult.book.title,
                            author: matchResult.book.author,
                            genre: 'Fiction',
                            price: 1350,
                            image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format",
                            rating: 5,
                            description: matchResult.book.description,
                            stock: 1
                          };
                          addToCart(mockBookItem, 'book');
                        }}
                        className="flex-1 bg-terracotta-500 hover:bg-terracotta-650 text-white font-serif font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center space-x-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add curations to Cart (Rs. 1,350)</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsWhatsAppOpen(true);
                          setWhatsAppMsg(`As-salamu alaykum! I ran your "Paws & Pages AI Matchmaker". I love the suggestion of "${matchResult.book.title}" by ${matchResult.book.author} matched with "${matchResult.petMatch.item}"! Do you have this copy ready for pickup or same-day delivery at Gulberg?`);
                        }}
                        className="bg-white/10 hover:bg-white/20 border border-white/15 text-white py-2.5 px-4 rounded-xl text-xs font-semibold transition-all flex items-center justify-center space-x-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Check Stock on WhatsApp</span>
                      </button>
                    </div>

                  </div>

                </motion.div>
              )}
            </AnimatePresence>

            {/* AI Matchmaker History & Comparison Dashboard */}
            <div className="pt-8 border-t border-forest-100 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-serif font-bold text-xl text-forest-900 flex items-center gap-2">
                    <span>🕰️</span>
                    <span>Compare Recent Curations</span>
                  </h4>
                  <p className="text-xs text-forest-600">
                    Review and compare the details of your last {matchHistory.length} query combinations.
                  </p>
                </div>
                {matchHistory.length > 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm("Are you sure you want to clear your recommendation history?")) {
                        setMatchHistory([]);
                        localStorage.removeItem('books_and_paws_match_history');
                      }
                    }}
                    className="p-1.5 px-3 rounded-lg border border-forest-150 hover:bg-forest-50 text-xs text-forest-500 font-mono transition-colors self-start cursor-pointer hover:text-terracotta-600"
                  >
                    Clear History
                  </button>
                )}
              </div>

              {matchHistory.length === 0 ? (
                <div className="bg-warmcream-100/50 border border-dashed border-forest-200 rounded-2xl p-8 text-center text-xs text-forest-500 max-w-lg mx-auto space-y-2">
                  <span className="text-2xl block">✨</span>
                  <p className="font-medium">No previous match history found.</p>
                  <p className="opacity-85">Generated recommendations will instantly load here for secure side-by-side comparisons.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {matchHistory.map((item, index) => {
                    const isSelected = matchResult && matchResult.book.title === item.result.book.title;
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`bg-white border rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4 relative overflow-hidden transition-all duration-300 ${
                          isSelected ? 'ring-2 ring-forest-800 border-transparent bg-warmcream-50/20' : 'border-forest-100'
                        }`}
                      >
                        {/* Upper tag / count */}
                        <div className="flex items-center justify-between border-b border-forest-50 pb-2 text-[10px] font-mono">
                          <span className={`px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                            isSelected ? 'bg-forest-800 text-white' : 'bg-forest-50 text-forest-700'
                          }`}>
                            Recommendation #{matchHistory.length - index}
                          </span>
                          <span className="text-forest-400 font-medium">{item.timestamp}</span>
                        </div>

                        {/* Input criteria */}
                        <div className="space-y-2 text-[11px] leading-relaxed font-sans">
                          <div className="bg-warmcream-50/50 p-2.5 rounded-lg border border-forest-50/40">
                            <p className="text-[9px] font-mono uppercase text-forest-400 font-bold tracking-wider">Your Input Criteria:</p>
                            <p className="text-forest-800 line-clamp-2"><span className="text-terracotta-500 mr-0.5">📖</span> "{item.readingInterest}"</p>
                            <p className="text-forest-800 line-clamp-2"><span className="text-emerald-600 mr-0.5">🐾</span> "{item.petVibe}"</p>
                          </div>
                        </div>

                        {/* Recommendation Details */}
                        <div className="space-y-3 flex-1 pt-1">
                          {/* Recommended Book */}
                          <div className="space-y-1">
                            <span className="font-mono text-[9px] uppercase tracking-widest text-terracotta-500 font-bold block">
                              Book Suggestion
                            </span>
                            <div>
                              <h5 className="font-serif font-bold text-sm text-forest-900 leading-tight line-clamp-1">{item.result.book.title}</h5>
                              <p className="text-[10px] text-forest-500 italic">By {item.result.book.author} • <span className="font-mono text-[8px] uppercase">{item.result.book.genre}</span></p>
                            </div>
                            <p className="text-[11px] text-forest-600 line-clamp-2 italic">"{item.result.book.whyMatchesReader}"</p>
                          </div>

                          {/* Recommended Accessory */}
                          <div className="space-y-1 pt-2 border-t border-forest-50">
                            <span className="font-mono text-[9px] uppercase tracking-widest text-emerald-600 font-bold block">
                              Pet item matching
                            </span>
                            <div>
                              <h5 className="font-serif font-bold text-sm text-forest-900 leading-tight line-clamp-1">{item.result.petMatch.item}</h5>
                              <p className="text-[9px] font-mono text-emerald-600 font-medium">{item.result.petMatch.vibeMatch}</p>
                            </div>
                            <p className="text-[11px] text-forest-650 line-clamp-2 font-serif italic">"{item.result.petMatch.description}"</p>
                          </div>
                        </div>

                        {/* Bottom actions */}
                        <div className="pt-3 border-t border-forest-50">
                          <button
                            type="button"
                            onClick={() => {
                              setMatchResult(item.result);
                              setReadingInterest(item.readingInterest);
                              setPetVibe(item.petVibe);
                            }}
                            className={`w-full text-center font-serif font-bold text-xs py-2 px-3 rounded-xl transition-all cursor-pointer ${
                              isSelected 
                                ? 'bg-forest-800 text-warmcream-50 hover:bg-forest-700' 
                                : 'bg-warmcream-100 hover:bg-warmcream-200 text-forest-800'
                            }`}
                          >
                            {isSelected ? 'Active Selection • View Details' : 'Load curation'}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 7: MY PET'S PROFILE FORM */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="space-y-8 max-w-2xl mx-auto"
          >
            {/* Header intro headings */}
            <div className="text-center space-y-2">
              <span className="text-xs font-mono uppercase bg-emerald-50 text-emerald-800 px-3.5 py-1.5 rounded-full font-bold border border-emerald-100 inline-block">
                Pet Hospitality Card 🐾
              </span>
              <h3 className="font-serif font-bold text-3xl text-forest-900">My Pet's Lounge Profile</h3>
              <p className="text-xs text-forest-600 leading-relaxed max-w-md mx-auto">
                Keep your companion's details secure. Saved credentials will automatically validate vaccination health codes and streamline your Cozy Cafe reservations.
              </p>
            </div>

            {/* Form Section */}
            <div className="bg-white border border-forest-100 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-forest-50/50 rounded-full translate-x-8 translate-y-[-8px] pointer-events-none"></div>

              <form onSubmit={handleProfileSave} className="space-y-5">
                
                {/* Pet Name */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-forest-700 block">1. Pet's Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rumi, Simba, Fluffy"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-warmcream-50 border border-forest-100 rounded-xl p-3.5 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium placeholder:text-forest-400"
                  />
                </div>

                {/* Pet Breed */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-forest-700 block">2. Breed or Species</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Persian Cat, Shorthair Mix, Golden Retriever"
                    value={profileBreed}
                    onChange={(e) => setProfileBreed(e.target.value)}
                    className="w-full bg-warmcream-50 border border-forest-100 rounded-xl p-3.5 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium placeholder:text-forest-400"
                  />
                </div>

                {/* Vaccination Date */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-forest-700 block">3. Last Vaccination Date</label>
                  <input
                    type="date"
                    required
                    value={profileDate}
                    onChange={(e) => setProfileDate(e.target.value)}
                    className="w-full bg-warmcream-50 border border-forest-100 rounded-xl p-3.5 text-xs text-forest-800 focus:outline-none focus:border-forest-600 font-medium text-forest-800"
                  />
                  <p className="text-[10px] text-forest-500 font-serif italic pt-0.5">Required for open-play terrace eligibility in Gulberg III</p>
                </div>

                {/* Saved Confirmation Banner */}
                {profileSaved && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs p-3.5 rounded-xl flex items-center gap-2"
                  >
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Success! Pet hospitality profile is securely saved in your local workspace.</span>
                  </motion.div>
                )}

                {/* Actions */}
                <div className="pt-3 flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="flex-1 bg-forest-800 hover:bg-forest-700 text-warmcream-50 font-serif font-bold text-sm py-3 px-5 rounded-xl transition-all shadow cursor-pointer text-center"
                  >
                    Save Lounge Pass 🐾
                  </button>

                  {profileName && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('cafe');
                      }}
                      className="text-terracotta-600 hover:underline hover:text-terracotta-700 text-xs font-serif font-bold shrink-0 flex items-center gap-1"
                    >
                      <span>Proceed to Booking</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

              </form>
            </div>

            {/* Extra decorative details mirroring premium visual identity */}
            {profileName && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-forest-900 text-warmcream-100 p-6 rounded-3xl border border-forest-800 shadow-lg space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">🛡️</span>
                    <div>
                      <h4 className="font-serif font-bold text-white text-sm">Books & Paws Cafe Pass</h4>
                      <p className="text-[9px] font-mono text-terracotta-300 tracking-wider">MEMBER STATUS: VERIFIED</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">Verified Health</span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                  <div>
                    <span className="text-warmcream-100/50 block text-[10px]">PET RESIDENT</span>
                    <span className="text-white font-serif text-sm font-semibold">{profileName}</span>
                  </div>
                  <div>
                    <span className="text-warmcream-100/50 block text-[10px]">BREED CODE</span>
                    <span className="text-white font-semibold">{profileBreed}</span>
                  </div>
                  <div>
                    <span className="text-warmcream-100/50 block text-[10px]">LAST VACCINATION</span>
                    <span className="text-white font-semibold">{profileDate || "Not Specified"}</span>
                  </div>
                  <div>
                    <span className="text-warmcream-100/50 block text-[10px]">AUTHORIZED ENTRY</span>
                    <span className="text-emerald-300 font-semibold">100% Eligible</span>
                  </div>
                </div>

                <p className="text-[11px] text-warmcream-100/60 leading-relaxed pt-2 border-t border-white/5">
                  Kindly present this digital member card to our reading garden steward upon arrival in Gulberg III to claim your complimentary puppy treat.
                </p>
              </motion.div>
            )}

          </motion.div>
        )}

      </main>

      {/* FOOTER SECTION */}
      <footer className="bg-forest-900 text-warmcream-100 border-t border-forest-850 px-4 py-8 md:py-12 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <h4 className="font-serif font-bold text-lg text-white">Books & Paws Lahore 🐾</h4>
            <p className="text-xs text-warmcream-150/70 leading-relaxed max-w-xs">
              Lahore's premier pet-friendly reading garden cafe and curated bookstore corner. Bringing dapper local literature & happy tails closer since 2026.
            </p>
          </div>

          <div className="space-y-3">
            <h5 className="font-serif font-bold text-sm text-white uppercase tracking-wider font-mono">Store Location</h5>
            <p className="text-xs text-warmcream-150/70 leading-relaxed">
              Street 4, Sector K, Block III<br />
              Off M.M. Alam Road, Gulberg III,<br />
              Lahore, Pakistan
            </p>
            <div className="flex items-center space-x-1.5 text-[11px] text-terracotta-300 font-mono">
              <MapPin className="w-3.5 h-3.5" />
              <span>Gulberg III Hub</span>
            </div>
          </div>

          <div className="space-y-3">
            <h5 className="font-serif font-bold text-sm text-white uppercase tracking-wider font-mono">Operating Hours</h5>
            <ul className="text-xs text-warmcream-150/70 space-y-1">
              <li>Weekdays: 11:00 AM - 11:00 PM</li>
              <li>Weekends: 11:00 AM - Midnight</li>
              <li className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                <span>Open for friendly vaccinated pets</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="font-serif font-bold text-sm text-white uppercase tracking-wider font-mono">Security & Payments</h5>
            <p className="text-xs text-warmcream-150/70 leading-relaxed">
              All deliveries are fulfilled via Cash on Delivery (COD) for maximum local security and convenience. Free custom packaging with any bookstore bundle order.
            </p>
            <div className="flex space-x-2 pt-1 font-mono text-[10px] text-terracotta-200 uppercase font-bold">
               ★ Cash On Delivery Support
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto border-t border-white/5 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-warmcream-100/50">
          <p>© 2026 Books & Paws Lahore. Licensed and approved for absolute tail happiness.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <button onClick={() => { setActiveTab('cafe'); }} className="hover:underline hover:text-white">Pet Rules</button>
            <button onClick={() => { setActiveTab('adoption'); }} className="hover:underline hover:text-white">Foster Application</button>
            <button onClick={() => { setIsWhatsAppOpen(true); }} className="hover:underline hover:text-white">Direct WA Inquiries</button>
          </div>
        </div>
      </footer>

    </div>
  );
}

// Minimal placeholder typings so lucide types compiled successfully
interface GiftProps {
  className?: string;
}
function Gift({ className }: GiftProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C9 3 11 5 12 8" />
      <path d="M16.5 8a2.5 2.5 0 0 0 0-5C15 3 13 5 12 8" />
    </svg>
  );
}
