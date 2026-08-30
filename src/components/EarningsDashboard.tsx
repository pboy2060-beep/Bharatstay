import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  IndianRupee, 
  Building2, 
  Utensils, 
  ShieldCheck, 
  CreditCard, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  Sliders, 
  Download, 
  ArrowUpRight, 
  PieChart, 
  BarChart3,
  RefreshCw,
  Wallet,
  Sparkles
} from 'lucide-react';
import { BookingRecord, CommissionSettings } from '../types';

interface EarningsDashboardProps {
  bookings: BookingRecord[];
  onRefreshData: () => void;
}

export const EarningsDashboard: React.FC<EarningsDashboardProps> = ({
  bookings,
  onRefreshData,
}) => {
  const [commissionStats, setCommissionStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterType, setSelectedFilterType] = useState<'all' | 'hotel' | 'restaurant'>('all');
  
  // Commission settings simulation
  const [hotelRate, setHotelRate] = useState(12);
  const [restFlatRate, setRestFlatRate] = useState(150);
  const [surgeMultiplier, setSurgeMultiplier] = useState(2);
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);
  const [showSettingsSavedNotice, setShowSettingsSavedNotice] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/commission/summary');
      const data = await res.json();
      setCommissionStats(data);
      if (data.settings) {
        setHotelRate(data.settings.hotelCommissionPct || 12);
        setRestFlatRate(data.settings.restaurantCommissionFlat || 150);
        setSurgeMultiplier(data.settings.weekendSurgeMultiplierPct || 2);
      }
    } catch (e) {
      console.error('Error fetching commission stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [bookings]);

  const handleSaveCommissionSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingSettings(true);
    try {
      const res = await fetch('/api/commission/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hotelCommissionPct: Number(hotelRate),
          restaurantCommissionFlat: Number(restFlatRate),
          weekendSurgeMultiplierPct: Number(surgeMultiplier),
        }),
      });
      if (res.ok) {
        setShowSettingsSavedNotice(true);
        setTimeout(() => setShowSettingsSavedNotice(false), 3000);
        fetchStats();
        onRefreshData();
      }
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  // Filter bookings
  const filteredBookings = bookings.filter((b) => {
    const matchesType = selectedFilterType === 'all' || b.propertyType === selectedFilterType;
    const matchesSearch = 
      b.pnr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.propertyCity.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const totalGBV = bookings.reduce((sum, b) => sum + b.totalAmountPaid, 0);
  const totalCommissionEarned = bookings.reduce((sum, b) => sum + b.platformCommissionEarned, 0);
  const hotelCommission = bookings.filter(b => b.propertyType === 'hotel').reduce((sum, b) => sum + b.platformCommissionEarned, 0);
  const restaurantCommission = bookings.filter(b => b.propertyType === 'restaurant').reduce((sum, b) => sum + b.platformCommissionEarned, 0);
  const avgCommission = bookings.length > 0 ? Math.round(totalCommissionEarned / bookings.length) : 0;

  // City breakdown calculation
  const cityTotals = bookings.reduce((acc: any, b) => {
    const city = b.propertyCity || 'Other';
    if (!acc[city]) {
      acc[city] = { name: city, count: 0, commission: 0, gbv: 0 };
    }
    acc[city].count += 1;
    acc[city].commission += b.platformCommissionEarned;
    acc[city].gbv += b.totalAmountPaid;
    return acc;
  }, {});

  const cityList: any[] = Object.values(cityTotals);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header with Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Platform Owner Monetization Center
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-['Outfit'] text-white">
            India Bookings & Commission Engine
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Track real-time earnings, commission splits (10-15%), UPI/Card settlement escrow, and customize monetization rules for all hotels and restaurants across India.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              fetchStats();
              onRefreshData();
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Ledger</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Commission */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Platform Earnings</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit']">
              ₹{totalCommissionEarned.toLocaleString('en-IN')}
            </span>
            <p className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Settled in Escrow
            </p>
          </div>
        </div>

        {/* Gross Booking Value */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Booking Value (GBV)</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/60">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit']">
              ₹{totalGBV.toLocaleString('en-IN')}
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              From {bookings.length} reservations
            </p>
          </div>
        </div>

        {/* Stays Commission */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Hotels & Resorts Cut</span>
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800 border border-slate-200/60">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit']">
              ₹{hotelCommission.toLocaleString('en-IN')}
            </span>
            <p className="text-[11px] text-slate-600 font-medium mt-1">
              Avg 12-14% per room night
            </p>
          </div>
        </div>

        {/* Dining Commission */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Dining & Table Holds</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit']">
              ₹{restaurantCommission.toLocaleString('en-IN')}
            </span>
            <p className="text-[11px] text-emerald-700 font-medium mt-1">
              ₹150-₹300 flat per cover reservation
            </p>
          </div>
        </div>
      </div>

      {/* Middle Grid: City Breakdown & Commission Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* City Breakdown Heat Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 font-['Outfit']">
                Indian Destinations Revenue & Commission Share
              </h3>
              <p className="text-xs text-slate-500">Earnings distribution across top travel hubs</p>
            </div>
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
              {cityList.length} Active Cities
            </span>
          </div>

          <div className="space-y-3.5 pt-2">
            {cityList.map((city) => {
              const pct = totalCommissionEarned > 0 ? Math.round((city.commission / totalCommissionEarned) * 100) : 0;
              return (
                <div key={city.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                      {city.name}
                    </span>
                    <div className="text-right">
                      <span className="font-extrabold text-slate-900">₹{city.commission.toLocaleString('en-IN')}</span>
                      <span className="text-[11px] text-slate-500 ml-1">({city.count} bookings • {pct}%)</span>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full"
                      style={{ width: `${Math.max(pct, 5)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Commission Rules Configurator */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 mb-1">
              <Sliders className="w-4 h-4" />
              <h3 className="font-bold text-sm uppercase tracking-wider font-['Outfit']">
                Monetization Rates
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              Adjust commission cuts applied across all hotel & restaurant transactions.
            </p>
          </div>

          <form onSubmit={handleSaveCommissionSettings} className="space-y-4">
            {/* Hotel Commission Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">Hotel Base Cut</span>
                <span className="text-indigo-400 font-bold">{hotelRate}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={25}
                value={hotelRate}
                onChange={(e) => setHotelRate(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <span className="text-[10px] text-slate-500">Standard OTA cut across India (10-15%)</span>
            </div>

            {/* Restaurant Flat Cut */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">Restaurant Table Fee</span>
                <span className="text-emerald-400 font-bold">₹{restFlatRate} flat</span>
              </div>
              <input
                type="range"
                min={50}
                max={500}
                step={25}
                value={restFlatRate}
                onChange={(e) => setRestFlatRate(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <span className="text-[10px] text-slate-500">Earned instantly upon table confirmation</span>
            </div>

            {/* Weekend Surge */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">Weekend Surge Bonus</span>
                <span className="text-indigo-400 font-bold">+{surgeMultiplier}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={5}
                value={surgeMultiplier}
                onChange={(e) => setSurgeMultiplier(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            {showSettingsSavedNotice && (
              <div className="bg-emerald-900/60 border border-emerald-600 text-emerald-200 text-xs px-3 py-1.5 rounded-xl text-center font-medium">
                ✓ Rates updated in live booking pipeline!
              </div>
            )}

            <button
              type="submit"
              disabled={isUpdatingSettings}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
            >
              {isUpdatingSettings ? 'Saving...' : 'Apply New Commission Rates'}
            </button>
          </form>
        </div>
      </div>

      {/* Real-Time Reservation Ledger */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {/* Ledger Header */}
        <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-bold text-base text-slate-900 font-['Outfit']">
              Live Verified Booking Ledger ({filteredBookings.length})
            </h3>
            <p className="text-xs text-slate-500">Every customer reservation, payment mode, and earned platform commission</p>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setSelectedFilterType('all')}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  selectedFilterType === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedFilterType('hotel')}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  selectedFilterType === 'hotel' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Hotels
              </button>
              <button
                onClick={() => setSelectedFilterType('restaurant')}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  selectedFilterType === 'restaurant' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Dining
              </button>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PNR / Guest / City..."
              className="text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 outline-hidden focus:border-slate-500"
            />
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">PNR / Target</th>
                <th className="px-6 py-3">Guest Info</th>
                <th className="px-6 py-3">Date / Time</th>
                <th className="px-6 py-3">Payment Mode</th>
                <th className="px-6 py-3">Total GBV</th>
                <th className="px-6 py-3 text-right">Commission Cut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map((b) => {
                const isHotel = b.propertyType === 'hotel';
                return (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono font-bold text-indigo-600 text-xs">
                        {b.pnr}
                      </div>
                      <div className="font-bold text-slate-900 font-['Outfit'] line-clamp-1">
                        {b.propertyName}
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {b.propertyCity} • {isHotel ? 'Hotel Stay' : 'Restaurant Table'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{b.customerName}</div>
                      <div className="text-slate-500 text-[11px]">{b.customerPhone}</div>
                      <div className="text-slate-400 text-[10px]">{b.customerCity}</div>
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {isHotel ? (
                        <div>
                          <span className="font-semibold">{b.checkInDate}</span> to {b.checkOutDate}
                          <p className="text-[10px] text-slate-500">{b.nights} nights • {b.guestsCount} guests</p>
                        </div>
                      ) : (
                        <div>
                          <span className="font-semibold">{b.reservationDate}</span> at {b.reservationTimeSlot}
                          <p className="text-[10px] text-slate-500">{b.guestsCount} diners</p>
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 font-semibold uppercase text-[11px] bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md border border-slate-200">
                        {b.paymentMethod}
                      </span>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate max-w-[120px]">
                        {b.transactionId}
                      </p>
                    </td>

                    <td className="px-6 py-4 font-bold text-slate-900 font-['Outfit']">
                      ₹{b.totalAmountPaid.toLocaleString('en-IN')}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                        <TrendingUp className="w-3.5 h-3.5" />
                        +₹{b.platformCommissionEarned.toLocaleString('en-IN')}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        ({b.commissionPercentage}%)
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
