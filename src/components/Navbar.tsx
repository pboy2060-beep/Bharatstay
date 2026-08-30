import React from 'react';
import { 
  Building2, 
  Utensils, 
  MessageSquare, 
  TrendingUp, 
  ShieldCheck, 
  Sparkles, 
  CreditCard,
  PhoneCall,
  CheckCircle2
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'catalog' | 'whatsapp' | 'earnings' | 'bookings';
  setActiveTab: (tab: 'catalog' | 'whatsapp' | 'earnings' | 'bookings') => void;
  selectedType: 'all' | 'hotel' | 'restaurant';
  setSelectedType: (type: 'all' | 'hotel' | 'restaurant') => void;
  totalCommissionEarned: number;
  totalBookingsCount: number;
  onOpenWhatsAppDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedType,
  setSelectedType,
  totalCommissionEarned,
  totalBookingsCount,
  onOpenWhatsAppDrawer,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      {/* Top Notification Bar for Earnings & Secure Trust */}
      <div className="bg-slate-950 text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between border-b border-slate-800/80">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% RBI Compliant Secure Payments & Escrow
            </span>
            <span className="hidden md:inline text-slate-600">•</span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              WhatsApp AI Concierge 24/7 Across India
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 bg-slate-900 text-emerald-400 px-2.5 py-0.5 rounded-full border border-slate-800 font-medium">
              <TrendingUp className="w-3 h-3 text-emerald-400" />
              <span className="text-slate-400">Commission: </span>
              <strong className="font-semibold text-white">₹{totalCommissionEarned.toLocaleString('en-IN')}</strong>
            </div>
            <button 
              onClick={() => setActiveTab('earnings')}
              className="text-slate-300 hover:text-white transition-colors underline underline-offset-2 text-[11px]"
            >
              Owner Analytics
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveTab('catalog')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-all">
                <Building2 className="w-4.5 h-4.5 text-indigo-400" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-base sm:text-lg text-slate-900 tracking-tight font-['Outfit']">
                    Bharat<span className="text-indigo-600">Stay</span> <span className="text-slate-400 font-light">&</span> <span className="text-emerald-600">Dine</span>
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-md border border-slate-200">
                    India
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 hidden sm:block">
                  AI WhatsApp Bookings • Stays & Fine Dining • 10-15% Commission Engine
                </p>
              </div>
            </button>
          </div>

          {/* Center Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => {
                setActiveTab('catalog');
                setSelectedType('all');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              Explore Stays & Dining
            </button>

            <button
              onClick={onOpenWhatsAppDrawer}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'whatsapp'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-emerald-700 hover:bg-emerald-50/80'
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <MessageSquare className="w-3.5 h-3.5" />
              WhatsApp AI Concierge
            </button>

            <button
              onClick={() => setActiveTab('earnings')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'earnings'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              Monetization Hub
            </button>

            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'bookings'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
              Reservations ({totalBookingsCount})
            </button>
          </nav>

          {/* Action Trigger Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenWhatsAppDrawer}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask WhatsApp AI</span>
              <span className="sm:hidden">AI Chat</span>
            </button>

            <button
              onClick={() => setActiveTab('earnings')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 text-xs font-medium border border-slate-800 transition-colors shadow-xs"
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>Earnings</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex lg:hidden items-center justify-around py-2 border-t border-slate-100 text-xs">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-1 py-1 px-2.5 rounded-lg transition-colors ${
              activeTab === 'catalog' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Stays & Food
          </button>
          <button
            onClick={onOpenWhatsAppDrawer}
            className="flex items-center gap-1 py-1 px-2.5 rounded-lg text-emerald-700 font-medium"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp AI
          </button>
          <button
            onClick={() => setActiveTab('earnings')}
            className={`flex items-center gap-1 py-1 px-2.5 rounded-lg ${
              activeTab === 'earnings' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-600'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            Monetization
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex items-center gap-1 py-1 px-2.5 rounded-lg ${
              activeTab === 'bookings' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Bookings ({totalBookingsCount})
          </button>
        </div>
      </div>
    </header>
  );
};
