import React from 'react';
import { 
  Star, 
  MapPin, 
  Building2, 
  Utensils, 
  ShieldCheck, 
  MessageSquare, 
  TrendingUp, 
  Check, 
  Clock, 
  Users,
  Sparkles,
  ArrowRight,
  Info
} from 'lucide-react';
import { Hotel, Restaurant, PropertyItem } from '../types';

interface PropertyCardProps {
  item: PropertyItem;
  onBookNow: (item: PropertyItem) => void;
  onAskWhatsAppAI: (item: PropertyItem) => void;
  onViewDetails: (item: PropertyItem) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  item,
  onBookNow,
  onAskWhatsAppAI,
  onViewDetails,
}) => {
  const isHotel = item.type === 'hotel';
  const hotel = isHotel ? (item as Hotel) : null;
  const restaurant = !isHotel ? (item as Restaurant) : null;

  // Platform commission calculation
  const commissionText = isHotel && hotel
    ? `Platform Earns: ₹${Math.round((hotel.pricePerNight * hotel.platformCommissionPct) / 100).toLocaleString('en-IN')} (${hotel.platformCommissionPct}%) / night`
    : restaurant
    ? `Platform Earns: ₹${restaurant.platformCommissionFlat} flat per table`
    : '';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-2xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col group">
      {/* Image Container with Badges */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={item.heroImage}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md backdrop-blur-md shadow-2xs ${
              isHotel
                ? 'bg-indigo-600/90 text-white'
                : 'bg-emerald-600/90 text-white'
            }`}
          >
            {isHotel ? (
              <span className="flex items-center gap-1">
                <Building2 className="w-3 h-3" /> Stay
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Utensils className="w-3 h-3" /> Dining
              </span>
            )}
          </span>

          {hotel && hotel.starRating === 5 && (
            <span className="bg-amber-400 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md flex items-center gap-0.5">
              <Sparkles className="w-3 h-3" /> 5-Star Luxury
            </span>
          )}

          {restaurant && restaurant.ambiance === 'beach_shack' && (
            <span className="bg-sky-400 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md">
              Sunset Cliff Shack
            </span>
          )}

          {restaurant && restaurant.ambiance === 'royal_heritage' && (
            <span className="bg-amber-400 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md">
              Fort Dining
            </span>
          )}
        </div>

        {/* City & Rating Badge in bottom corner */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white z-10">
          <div className="flex items-center gap-1 text-xs font-medium bg-slate-900/70 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
            <span>{item.city}, {item.state}</span>
          </div>

          <div className="flex items-center gap-1 bg-slate-900/70 backdrop-blur-md text-amber-300 text-xs font-bold px-2.5 py-1 rounded-md border border-white/10">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{item.rating}</span>
            <span className="text-[10px] text-slate-300 font-normal">({item.reviewCount})</span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Title */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 
              onClick={() => onViewDetails(item)}
              className="font-bold text-base text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer line-clamp-1 font-['Outfit']"
            >
              {item.name}
            </h3>
          </div>

          {/* Subtitle / Cuisines / Category */}
          <p className="text-xs text-slate-500 mb-3 line-clamp-1">
            {isHotel && hotel
              ? hotel.popularFor
              : restaurant
              ? `${restaurant.cuisine.join(' • ')} (${restaurant.timings})`
              : ''}
          </p>

          {/* Highlights & Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {isHotel && hotel && (
              <>
                {hotel.amenities.slice(0, 3).map((amenity, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1 border border-slate-200/60"
                  >
                    <Check className="w-2.5 h-2.5 text-emerald-600" />
                    {amenity}
                  </span>
                ))}
                {hotel.isPureVegKitchenAvailable && (
                  <span className="text-[11px] bg-emerald-50 text-emerald-800 font-medium px-2 py-0.5 rounded-md border border-emerald-200">
                    🌱 Pure Veg
                  </span>
                )}
              </>
            )}

            {!isHotel && restaurant && (
              <>
                {restaurant.chefSpecialties.slice(0, 2).map((spec, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1 border border-slate-200/60"
                  >
                    🍽️ {spec}
                  </span>
                ))}
                {restaurant.dietaryTags.slice(0, 1).map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] bg-emerald-50 text-emerald-800 font-medium px-2 py-0.5 rounded-md border border-emerald-200"
                  >
                    {tag}
                  </span>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Pricing & Monetization Box */}
        <div className="pt-3 border-t border-slate-100">
          {/* Monetization / Owner Commission Notice Badge */}
          <div className="mb-3 bg-slate-50 text-slate-800 border border-slate-200/80 rounded-xl px-2.5 py-1.5 text-[11px] flex items-center justify-between">
            <span className="flex items-center gap-1 font-medium text-slate-700">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              {commissionText}
            </span>
            <span className="text-[10px] text-emerald-700 font-semibold uppercase bg-emerald-100/80 px-1.5 py-0.5 rounded border border-emerald-200">
              Escrow
            </span>
          </div>

          <div className="flex items-baseline justify-between mb-3">
            <div>
              {isHotel && hotel ? (
                <div>
                  <span className="text-[11px] text-slate-400 line-through mr-1.5">
                    ₹{hotel.originalPricePerNight.toLocaleString('en-IN')}
                  </span>
                  <span className="text-lg font-bold text-slate-900 font-['Outfit']">
                    ₹{hotel.pricePerNight.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-slate-500"> / night</span>
                </div>
              ) : restaurant ? (
                <div>
                  <span className="text-xs text-slate-500">Cost for two: </span>
                  <span className="text-base font-bold text-slate-900 font-['Outfit']">
                    ₹{restaurant.costForTwo.toLocaleString('en-IN')}
                  </span>
                  <p className="text-[10px] text-emerald-600 font-medium">
                    Table Hold Fee: ₹{restaurant.tableReservationHoldFee} (Adjustable in Bill)
                  </p>
                </div>
              ) : null}
            </div>

            <button
              onClick={() => onViewDetails(item)}
              className="text-xs font-semibold text-slate-600 hover:text-indigo-600 flex items-center gap-0.5 transition-colors"
            >
              Details <Info className="w-3 h-3" />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onAskWhatsAppAI(item)}
              className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5 border border-emerald-200 transition-colors active:scale-95"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>Ask AI</span>
            </button>

            <button
              onClick={() => onBookNow(item)}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-95"
            >
              <span>{isHotel ? 'Reserve Room' : 'Book Table'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
