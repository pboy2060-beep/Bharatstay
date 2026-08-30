import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Utensils, 
  MessageSquare, 
  TrendingUp, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  SlidersHorizontal,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSearchBanner } from './components/HeroSearchBanner';
import { PropertyCard } from './components/PropertyCard';
import { WhatsAppAIChatDrawer } from './components/WhatsAppAIChatDrawer';
import { BookingModal } from './components/BookingModal';
import { SecurePaymentModal } from './components/SecurePaymentModal';
import { BookingSuccessModal } from './components/BookingSuccessModal';
import { EarningsDashboard } from './components/EarningsDashboard';
import { ReservationsList } from './components/ReservationsList';
import { PropertyDetailsModal } from './components/PropertyDetailsModal';
import { HOTELS_DATA, RESTAURANTS_DATA, INITIAL_BOOKINGS } from './data/mockData';
import { PropertyItem, BookingRecord } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'catalog' | 'whatsapp' | 'earnings' | 'bookings'>('catalog');
  const [selectedType, setSelectedType] = useState<'all' | 'hotel' | 'restaurant'>('all');
  const [selectedCity, setSelectedCity] = useState<string>('All India');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Data & Bookings State
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [hotels, setHotels] = useState(HOTELS_DATA);
  const [restaurants, setRestaurants] = useState(RESTAURANTS_DATA);

  // Modals & Drawers
  const [isWhatsAppDrawerOpen, setIsWhatsAppDrawerOpen] = useState(false);
  const [initialChatQuery, setInitialChatQuery] = useState('');
  const [selectedPropertyForDetails, setSelectedPropertyForDetails] = useState<PropertyItem | null>(null);
  const [selectedPropertyForBooking, setSelectedPropertyForBooking] = useState<PropertyItem | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [pendingPaymentDetails, setPendingPaymentDetails] = useState<any>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [confirmedBookingForSuccess, setConfirmedBookingForSuccess] = useState<BookingRecord | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Fetch live bookings from server
  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        if (data.bookings) {
          setBookings(data.bookings);
        }
      }
    } catch (e) {
      console.warn('Using local bookings store fallback');
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Filter Catalog
  const filteredProperties = [...hotels, ...restaurants].filter((item) => {
    // Type match
    if (selectedType !== 'all' && item.type !== selectedType) return false;

    // City match
    if (selectedCity !== 'All India' && item.city.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
    }

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchCity = item.city.toLowerCase().includes(q);
      const matchHighlight = item.highlights.some((h) => h.toLowerCase().includes(q));
      const matchPopular = item.popularFor.toLowerCase().includes(q);
      const matchCuisine = item.type === 'restaurant' && (item as any).cuisine.some((c: string) => c.toLowerCase().includes(q));
      const matchAmenity = item.type === 'hotel' && (item as any).amenities.some((a: string) => a.toLowerCase().includes(q));
      return matchName || matchCity || matchHighlight || matchPopular || matchCuisine || matchAmenity;
    }

    return true;
  });

  // Calculate platform totals
  const totalCommissionEarned = bookings.reduce((sum, b) => sum + b.platformCommissionEarned, 0);

  // Handlers
  const handleOpenBooking = (property: PropertyItem) => {
    setSelectedPropertyForDetails(null);
    setSelectedPropertyForBooking(property);
    setIsBookingModalOpen(true);
  };

  const handleAskWhatsAppAI = (property: PropertyItem) => {
    const isHotel = property.type === 'hotel';
    const query = isHotel
      ? `Namaste! Please tell me more about available rooms and best deals at ${property.name} in ${property.city}.`
      : `Namaste! I would like to reserve a table at ${property.name} in ${property.city}. What are the chef specialties and available slots?`;
    setInitialChatQuery(query);
    setIsWhatsAppDrawerOpen(true);
  };

  const handleProceedToPayment = (details: any) => {
    setIsBookingModalOpen(false);
    setPendingPaymentDetails(details);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (confirmedBooking: BookingRecord) => {
    setIsPaymentModalOpen(false);
    setConfirmedBookingForSuccess(confirmedBooking);
    setIsSuccessModalOpen(true);
    fetchBookings();
  };

  const handlePromptTemplateSelect = (promptText: string) => {
    setInitialChatQuery(promptText);
    setIsWhatsAppDrawerOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-indigo-600 selection:text-white">
      {/* Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        totalCommissionEarned={totalCommissionEarned}
        totalBookingsCount={bookings.length}
        onOpenWhatsAppDrawer={() => setIsWhatsAppDrawerOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'catalog' && (
          <div>
            {/* Hero Search & Monetization Banner */}
            <HeroSearchBanner
              selectedCity={selectedCity}
              setSelectedCity={setSelectedCity}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onOpenWhatsAppDrawer={() => setIsWhatsAppDrawerOpen(true)}
              onSelectPromptTemplate={handlePromptTemplateSelect}
            />

            {/* Catalog Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {/* Section Heading & Result Count */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-['Outfit'] tracking-tight">
                    {selectedCity === 'All India' ? 'Top Verified Stays & Dining Across India' : `Best Stays & Dining in ${selectedCity}`}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Showing {filteredProperties.length} handpicked luxury properties with instant WhatsApp reservation & escrow security.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                    {selectedType === 'all' ? 'All Stays & Dining' : selectedType === 'hotel' ? 'Hotels & Resorts Only' : 'Restaurants Only'}
                  </span>
                </div>
              </div>

              {/* Properties Grid */}
              {filteredProperties.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-xs space-y-3">
                  <p className="text-sm font-semibold text-slate-700">No properties match your current filter.</p>
                  <button
                    onClick={() => {
                      setSelectedCity('All India');
                      setSelectedType('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProperties.map((item) => (
                    <PropertyCard
                      key={item.id}
                      item={item}
                      onBookNow={handleOpenBooking}
                      onAskWhatsAppAI={handleAskWhatsAppAI}
                      onViewDetails={(prop) => setSelectedPropertyForDetails(prop)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'earnings' && (
          <EarningsDashboard
            bookings={bookings}
            onRefreshData={fetchBookings}
          />
        )}

        {activeTab === 'bookings' && (
          <ReservationsList
            bookings={bookings}
            onOpenBookingVoucher={(b) => {
              setConfirmedBookingForSuccess(b);
              setIsSuccessModalOpen(true);
            }}
            onOpenWhatsApp={() => setIsWhatsAppDrawerOpen(true)}
          />
        )}
      </main>

      {/* Floating WhatsApp AI Action Button */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
        <div className="hidden sm:block bg-slate-900 text-white text-xs px-3.5 py-1.5 rounded-xl shadow-lg border border-slate-800 font-medium">
          💬 Need help? Ask WhatsApp AI Concierge!
        </div>

        <button
          onClick={() => setIsWhatsAppDrawerOpen(true)}
          className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 group relative"
          title="Open WhatsApp AI Assistant"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-white">
            1
          </span>
        </button>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
              B
            </div>
            <span className="font-bold text-white font-['Outfit']">
              BharatStay & Dine
            </span>
            <span className="text-slate-400">• 100% RBI Escrow Compliant Hospitality Booking Platform</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" /> 256-Bit SSL Encrypted
            </span>
            <span>•</span>
            <span className="text-amber-300">
              ⚡ WhatsApp AI Automated 10-15% Commission Engine
            </span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <WhatsAppAIChatDrawer
        isOpen={isWhatsAppDrawerOpen}
        onClose={() => setIsWhatsAppDrawerOpen(false)}
        onBookProperty={handleOpenBooking}
        initialQuery={initialChatQuery}
        onClearInitialQuery={() => setInitialChatQuery('')}
      />

      <PropertyDetailsModal
        property={selectedPropertyForDetails}
        isOpen={Boolean(selectedPropertyForDetails)}
        onClose={() => setSelectedPropertyForDetails(null)}
        onBookNow={handleOpenBooking}
        onAskWhatsAppAI={handleAskWhatsAppAI}
      />

      <BookingModal
        property={selectedPropertyForBooking}
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        onProceedToPayment={handleProceedToPayment}
      />

      <SecurePaymentModal
        bookingDetails={pendingPaymentDetails}
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />

      <BookingSuccessModal
        booking={confirmedBookingForSuccess}
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        onOpenWhatsApp={() => setIsWhatsAppDrawerOpen(true)}
      />
    </div>
  );
}
