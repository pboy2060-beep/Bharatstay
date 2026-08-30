import React, { useState } from 'react';
import { 
  X, 
  Building2, 
  Utensils, 
  Calendar, 
  Clock, 
  Users, 
  ShieldCheck, 
  IndianRupee, 
  Sparkles, 
  Check, 
  Lock,
  ArrowRight,
  TrendingUp,
  MapPin
} from 'lucide-react';
import { PropertyItem, Hotel, Restaurant, RoomType } from '../types';

interface BookingModalProps {
  property: PropertyItem | null;
  isOpen: boolean;
  onClose: () => void;
  onProceedToPayment: (bookingDetails: any) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  property,
  isOpen,
  onClose,
  onProceedToPayment,
}) => {
  if (!isOpen || !property) return null;

  const isHotel = property.type === 'hotel';
  const hotel = isHotel ? (property as Hotel) : null;
  const restaurant = !isHotel ? (property as Restaurant) : null;

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Hotel specific state
  const [checkInDate, setCheckInDate] = useState('2026-09-12');
  const [checkOutDate, setCheckOutDate] = useState('2026-09-14');
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    hotel?.roomTypes?.[0]?.id || ''
  );
  const [numberOfRooms, setNumberOfRooms] = useState(1);
  const [guestsCount, setGuestsCount] = useState(2);

  // Restaurant specific state
  const [reservationDate, setReservationDate] = useState('2026-09-05');
  const [reservationTimeSlot, setReservationTimeSlot] = useState(
    restaurant?.timeSlots?.[0] || '8:00 PM'
  );
  const [seatingZone, setSeatingZone] = useState(
    restaurant?.seatingZones?.[0] || 'Grand Central Courtyard'
  );
  const [specialOccasion, setSpecialOccasion] = useState('Romantic Dinner');

  // Calculations
  const calculateNights = () => {
    if (!checkInDate || !checkOutDate) return 1;
    const d1 = new Date(checkInDate);
    const d2 = new Date(checkOutDate);
    const diff = Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24));
    return diff > 0 ? diff : 1;
  };

  const nights = isHotel ? calculateNights() : 1;
  const selectedRoom = hotel?.roomTypes.find((r) => r.id === selectedRoomId) || hotel?.roomTypes[0];

  let basePrice = 0;
  let platformCommissionEarned = 0;
  let commissionPct = 0;

  if (isHotel && hotel) {
    const roomRate = selectedRoom ? selectedRoom.pricePerNight : hotel.pricePerNight;
    basePrice = roomRate * nights * numberOfRooms;
    commissionPct = hotel.platformCommissionPct;
    platformCommissionEarned = Math.round((basePrice * commissionPct) / 100);
  } else if (restaurant) {
    basePrice = restaurant.tableReservationHoldFee || 200;
    commissionPct = 10;
    platformCommissionEarned = restaurant.platformCommissionFlat || 150;
  }

  const gstAmount = Math.round(basePrice * 0.18);
  const convenienceFee = 49;
  const discount = isHotel && basePrice > 20000 ? 1000 : 0;
  const totalAmountPaid = basePrice + gstAmount + convenienceFee - discount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Please enter your full name and 10-digit mobile number.');
      return;
    }

    const payload = {
      propertyType: property.type,
      propertyId: property.id,
      propertyName: property.name,
      propertyCity: property.city,
      propertyImage: property.heroImage,
      customerName,
      customerPhone,
      customerEmail: customerEmail || `${customerName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      customerCity: customerCity || property.city,
      checkInDate: isHotel ? checkInDate : undefined,
      checkOutDate: isHotel ? checkOutDate : undefined,
      roomTypeId: selectedRoom?.id,
      roomTypeName: selectedRoom?.name,
      numberOfRooms: isHotel ? numberOfRooms : undefined,
      nights: isHotel ? nights : undefined,
      reservationDate: !isHotel ? reservationDate : undefined,
      reservationTimeSlot: !isHotel ? reservationTimeSlot : undefined,
      seatingZone: !isHotel ? seatingZone : undefined,
      specialOccasion: !isHotel ? specialOccasion : undefined,
      guestsCount,
      specialRequests,
      basePrice,
      gstAmount,
      convenienceFee,
      discount,
      totalAmountPaid,
      platformCommissionEarned,
      commissionPercentage: commissionPct,
    };

    onProceedToPayment(payload);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200/80 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl text-white ${isHotel ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
              {isHotel ? <Building2 className="w-5 h-5" /> : <Utensils className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-base text-white font-['Outfit']">
                {isHotel ? 'Reserve Hotel Room' : 'Book Table Reservation'}
              </h3>
              <p className="text-xs text-slate-300">
                {property.name} • {property.city}, {property.state}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Property Mini Banner */}
          <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 flex items-center gap-3">
            <img
              src={property.heroImage}
              alt={property.name}
              className="w-16 h-16 rounded-xl object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-900 text-sm truncate font-['Outfit']">
                {property.name}
              </h4>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-indigo-600" />
                {property.address}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                  ★ {property.rating} ({property.reviewCount} reviews)
                </span>
                <span className="text-[11px] text-slate-600">
                  {isHotel ? 'Instant WhatsApp PNR Voucher' : 'Table Guaranteed with zero wait'}
                </span>
              </div>
            </div>
          </div>

          {/* Hotel Dates & Rooms Setup */}
          {isHotel && hotel && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-600" /> Stay Dates & Room Selection
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Check-in Date</label>
                  <input
                    type="date"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    required
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Check-out Date</label>
                  <input
                    type="date"
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    required
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Room Type Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Choose Room Category</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {hotel.roomTypes.map((room) => {
                    const isSelected = room.id === selectedRoomId;
                    return (
                      <div
                        key={room.id}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/50 shadow-2xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-slate-900 font-['Outfit']">{room.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                        </div>
                        <p className="text-[11px] text-slate-500 mb-1.5">{room.bedType} • Max {room.maxGuests} Guests</p>
                        <div className="flex items-baseline justify-between">
                          <span className="font-bold text-sm text-slate-900 font-['Outfit']">
                            ₹{room.pricePerNight.toLocaleString('en-IN')}<span className="text-[10px] text-slate-500">/nt</span>
                          </span>
                          <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded font-medium">
                            {room.availableRooms} rooms left
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Number of Rooms & Guests */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">No. of Rooms</label>
                  <select
                    value={numberOfRooms}
                    onChange={(e) => setNumberOfRooms(Number(e.target.value))}
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n} Room{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Total Guests</label>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
                  >
                    {[1, 2, 3, 4, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Restaurant Reservation Setup */}
          {!isHotel && restaurant && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Utensils className="w-4 h-4 text-emerald-600" /> Reservation Date, Time & Zone
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Reservation Date</label>
                  <input
                    type="date"
                    value={reservationDate}
                    onChange={(e) => setReservationDate(e.target.value)}
                    required
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Time Slot</label>
                  <select
                    value={reservationTimeSlot}
                    onChange={(e) => setReservationTimeSlot(e.target.value)}
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-emerald-500"
                  >
                    {restaurant.timeSlots.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Seating Zone</label>
                  <select
                    value={seatingZone}
                    onChange={(e) => setSeatingZone(e.target.value)}
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-emerald-500"
                  >
                    {restaurant.seatingZones.map((zone) => (
                      <option key={zone} value={zone}>{zone}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Number of Diners</label>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-emerald-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                      <option key={n} value={n}>{n} People</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Guest Information */}
          <div className="space-y-3 pt-3 border-t border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Primary Guest Contact (WhatsApp Notification)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  required
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Mobile Number (+91) *</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98201 44521"
                  required
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="e.g. aarav@gmail.com"
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City of Residence</label>
                <input
                  type="text"
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  placeholder="e.g. Mumbai, Delhi, Bengaluru"
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Special Requests (Optional)</label>
              <input
                type="text"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="e.g. Jain food required, late check-in, anniversary cake..."
                className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Pricing & Commission Breakdown */}
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-2 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>{isHotel ? `Base Room Rate (${nights} nights × ${numberOfRooms} rooms)` : 'Table Reservation Hold Fee (Credited to bill)'}</span>
              <span className="font-semibold text-white">₹{basePrice.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>GST Taxes (18% Statutory)</span>
              <span>₹{gstAmount.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>WhatsApp AI Booking & Escrow Protection</span>
              <span>₹{convenienceFee}</span>
            </div>

            {discount > 0 && (
              <div className="flex items-center justify-between text-xs text-emerald-400">
                <span>Special Promo Discount</span>
                <span>-₹{discount.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="pt-2 border-t border-slate-800 flex items-baseline justify-between">
              <div>
                <span className="text-xs text-slate-400">Total Amount to Pay:</span>
                <p className="text-xl font-extrabold text-white font-['Outfit']">
                  ₹{totalAmountPaid.toLocaleString('en-IN')}
                </p>
              </div>

              {/* Platform Commission Tag */}
              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800 font-medium">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  Platform cut: ₹{platformCommissionEarned.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Proceed to Secure Payment (₹{totalAmountPaid.toLocaleString('en-IN')})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
