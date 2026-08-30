import React, { useState } from 'react';
import { 
  X, 
  Star, 
  MapPin, 
  Building2, 
  Utensils, 
  Check, 
  ShieldCheck, 
  MessageSquare, 
  Clock, 
  Sparkles, 
  IndianRupee, 
  ArrowRight,
  Info,
  Calendar
} from 'lucide-react';
import { PropertyItem, Hotel, Restaurant } from '../types';

interface PropertyDetailsModalProps {
  property: PropertyItem | null;
  isOpen: boolean;
  onClose: () => void;
  onBookNow: (property: PropertyItem) => void;
  onAskWhatsAppAI: (property: PropertyItem) => void;
}

export const PropertyDetailsModal: React.FC<PropertyDetailsModalProps> = ({
  property,
  isOpen,
  onClose,
  onBookNow,
  onAskWhatsAppAI,
}) => {
  if (!isOpen || !property) return null;

  const isHotel = property.type === 'hotel';
  const hotel = isHotel ? (property as Hotel) : null;
  const restaurant = !isHotel ? (property as Restaurant) : null;

  const [activePhoto, setActivePhoto] = useState(property.heroImage);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200/80 animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header Photo Gallery */}
        <div className="relative h-72 sm:h-80 bg-slate-900">
          <img
            src={activePhoto}
            alt={property.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/40" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/60 hover:bg-slate-900/90 text-white backdrop-blur-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Top category badge */}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md text-white backdrop-blur-md ${
              isHotel ? 'bg-indigo-600/90' : 'bg-emerald-600/90'
            }`}>
              {isHotel ? 'Luxury Stay' : 'Fine Dining'}
            </span>
          </div>

          {/* Title & Info in Header Overlay */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1 text-xs">
              <span className="flex items-center gap-1 bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-md">
                <Star className="w-3.5 h-3.5 fill-current" /> {property.rating}
              </span>
              <span className="text-slate-300">({property.reviewCount} verified guest reviews)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold font-['Outfit']">{property.name}</h2>
            <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" /> {property.address}
            </p>
          </div>
        </div>

        {/* Thumbnail Selector */}
        {property.gallery && property.gallery.length > 0 && (
          <div className="bg-slate-900 p-2 flex gap-2 overflow-x-auto border-b border-slate-800">
            {[property.heroImage, ...property.gallery].map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActivePhoto(img)}
                className={`w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                  activePhoto === img ? 'border-indigo-500 scale-95' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          {/* Description */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Overview & Atmosphere</h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {property.description}
            </p>
          </div>

          {/* Hotel Specific Room Types */}
          {isHotel && hotel && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-indigo-600" /> Available Suites & Room Options
              </h3>

              <div className="space-y-3">
                {hotel.roomTypes.map((room) => (
                  <div
                    key={room.id}
                    className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={room.image}
                        alt={room.name}
                        className="w-16 h-16 rounded-xl object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 font-['Outfit']">{room.name}</h4>
                        <p className="text-xs text-slate-500">{room.bedType} • Max {room.maxGuests} Guests</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {room.features.slice(0, 2).map((feat, i) => (
                            <span key={i} className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-600">
                              ✓ {feat}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="text-right sm:shrink-0 w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end">
                      <div>
                        <span className="text-base font-extrabold text-slate-900 font-['Outfit']">
                          ₹{room.pricePerNight.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-slate-500"> / night</span>
                      </div>
                      <button
                        onClick={() => onBookNow(property)}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl mt-1 shadow-2xs cursor-pointer"
                      >
                        Reserve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Restaurant Specialties & Seating */}
          {!isHotel && restaurant && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <Utensils className="w-4 h-4 text-emerald-600" /> Chef's Signature Specialties
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {restaurant.chefSpecialties.map((spec, i) => (
                    <div key={i} className="bg-emerald-50/60 border border-emerald-200/60 p-2.5 rounded-xl text-xs text-emerald-950 font-medium flex items-center gap-2">
                      <span className="text-emerald-600">✦</span>
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Seating Zones & Ambiance</h3>
                <div className="flex flex-wrap gap-2">
                  {restaurant.seatingZones.map((zone, i) => (
                    <span key={i} className="bg-slate-100 text-slate-800 text-xs px-3 py-1 rounded-xl border border-slate-200 font-medium">
                      🏛️ {zone}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Highlights Checklist */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Key Highlights</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {property.highlights.map((hl, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{hl}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Policy Box */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs text-slate-600 space-y-1">
            <span className="font-bold text-slate-800 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Guaranteed Reservation & Cancellation Policy
            </span>
            <p>
              {isHotel && hotel ? hotel.cancellationPolicy : 'Guaranteed table hold with full deposit credit on your dining bill.'}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={() => onAskWhatsAppAI(property)}
            className="px-4 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-2 border border-emerald-200 transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            <span>Ask WhatsApp AI</span>
          </button>

          <button
            onClick={() => onBookNow(property)}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <span>Proceed to Booking</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
