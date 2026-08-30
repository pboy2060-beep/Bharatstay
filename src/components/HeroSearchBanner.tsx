import React from 'react';
import { 
  Search, 
  MapPin, 
  Calendar, 
  Users, 
  Building2, 
  Utensils, 
  Sparkles, 
  MessageSquare, 
  ShieldCheck, 
  IndianRupee,
  Flame,
  ArrowRight
} from 'lucide-react';
import { POPULAR_INDIAN_CITIES } from '../data/mockData';

interface HeroSearchBannerProps {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  selectedType: 'all' | 'hotel' | 'restaurant';
  setSelectedType: (type: 'all' | 'hotel' | 'restaurant') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenWhatsAppDrawer: () => void;
  onSelectPromptTemplate: (promptText: string) => void;
}

export const HeroSearchBanner: React.FC<HeroSearchBannerProps> = ({
  selectedCity,
  setSelectedCity,
  selectedType,
  setSelectedType,
  searchQuery,
  setSearchQuery,
  onOpenWhatsAppDrawer,
  onSelectPromptTemplate,
}) => {
  const quickAIPrompts = [
    '🏰 Heritage Palace with Lake View in Udaipur under ₹30,000',
    '🌴 Couple-friendly Beach Resort in Goa with private pool',
    '🥘 Romantic Awadhi Dum Biryani dinner in Delhi tonight',
    '🍺 Open-air botanical microbrewery in Bengaluru for 6 people',
    '🏔️ Snow-view wooden chalet in Manali with fireplace',
  ];

  return (
    <div className="relative bg-slate-900 text-white pt-8 pb-12 px-4 sm:px-6 lg:px-8 overflow-hidden rounded-2xl sm:rounded-3xl mx-4 sm:mx-6 lg:mx-8 my-4 border border-slate-800 shadow-xl">
      {/* Background Subtle Gradient Highlights */}
      <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-xs text-slate-300 font-medium">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-emerald-400">Live Across India</span>
            <span className="text-slate-600">|</span>
            <span>WhatsApp AI Hospitality Concierge</span>
          </div>

          <div className="inline-flex items-center gap-2 text-xs text-emerald-300 bg-slate-800/80 border border-slate-700 px-3 py-1 rounded-full font-medium">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
            <span>Earn 10% - 15% Platform Commission on Every Confirmed Reservation</span>
          </div>
        </div>

        {/* Hero Title */}
        <div className="text-center sm:text-left mb-6">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight font-['Outfit'] text-white">
            Discover & Book India’s Finest{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400">
              Stays & Dining via WhatsApp AI
            </span>
          </h1>
          <p className="mt-2.5 text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            From regal palace suites in Udaipur to sun-drenched beach cabanas in Goa and iconic Nawabi feasts in Delhi. Get instant AI availability, reserve tables, and pay securely via UPI & Card.
          </p>
        </div>

        {/* Type Filter Tabs */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              selectedType === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            All Inventory
          </button>
          <button
            onClick={() => setSelectedType('hotel')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              selectedType === 'hotel'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Hotels & Resorts (12-14% Commission)
          </button>
          <button
            onClick={() => setSelectedType('restaurant')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              selectedType === 'restaurant'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            Fine Dining & Shacks (₹150-₹300 Table Cut)
          </button>
        </div>

        {/* Search & Location Bar */}
        <div className="bg-white rounded-2xl p-3 sm:p-3.5 shadow-xl text-slate-900 border border-slate-200/80 flex flex-col md:flex-row items-center gap-3">
          {/* City Selection */}
          <div className="w-full md:w-1/3 flex items-center gap-2.5 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200/80">
            <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
            <div className="flex-1">
              <label className="block text-[10px] uppercase font-bold text-slate-500">Destination City</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-900 outline-hidden cursor-pointer"
              >
                {POPULAR_INDIAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All India' ? '🇮🇳 All Destinations in India' : `📍 ${c}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search Keyword */}
          <div className="w-full md:w-1/2 flex items-center gap-2.5 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200/80">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="flex-1">
              <label className="block text-[10px] uppercase font-bold text-slate-500">Search Property / Cuisine / Amenity</label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Lake Palace, Thalassa, Biryani, Private Pool, Pure Veg..."
                className="w-full bg-transparent text-xs font-medium text-slate-900 outline-hidden placeholder:text-slate-400"
              />
            </div>
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="text-xs text-slate-400 hover:text-slate-600 px-1"
              >
                ✕
              </button>
            )}
          </div>

          {/* WhatsApp AI Quick Action Button */}
          <div className="w-full md:w-auto">
            <button
              onClick={onOpenWhatsAppDrawer}
              className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask WhatsApp AI</span>
            </button>
          </div>
        </div>

        {/* Quick WhatsApp AI Prompt Chips */}
        <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Quick AI Inquiries:
          </span>
          {quickAIPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => onSelectPromptTemplate(prompt)}
              className="text-[11px] bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-slate-700/80 transition-colors text-left"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
