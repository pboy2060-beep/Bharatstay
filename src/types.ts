export type PropertyType = 'hotel' | 'restaurant';

export type HotelCategory = 'luxury_palace' | 'heritage_haveli' | 'beach_resort' | 'mountain_retreat' | 'boutique_stay' | 'business_hotel';

export type RestaurantAmbiance = 'rooftop_romantic' | 'royal_heritage' | 'casual_family' | 'lively_microbrewery' | 'beach_shack' | 'fine_dining';

export interface RoomType {
  id: string;
  name: string;
  pricePerNight: number;
  originalPrice: number;
  maxGuests: number;
  bedType: string;
  availableRooms: number;
  features: string[];
  image: string;
}

export interface Hotel {
  id: string;
  type: 'hotel';
  name: string;
  category: HotelCategory;
  city: string;
  state: string;
  address: string;
  rating: number;
  reviewCount: number;
  starRating: 3 | 4 | 5;
  pricePerNight: number;
  originalPricePerNight: number;
  platformCommissionPct: number; // e.g. 12% earned by platform owner
  heroImage: string;
  gallery: string[];
  amenities: string[];
  roomTypes: RoomType[];
  cancellationPolicy: string;
  checkInTime: string;
  checkOutTime: string;
  description: string;
  highlights: string[];
  nearbyAttractions: string[];
  popularFor: string;
  isPureVegKitchenAvailable: boolean;
  isPetFriendly: boolean;
  isCoupleFriendly: boolean;
}

export interface Restaurant {
  id: string;
  type: 'restaurant';
  name: string;
  cuisine: string[];
  ambiance: RestaurantAmbiance;
  city: string;
  state: string;
  locality: string;
  address: string;
  rating: number;
  reviewCount: number;
  costForTwo: number;
  tableReservationHoldFee: number; // e.g., ₹200 cover charge adjusted in final bill
  platformCommissionFlat: number; // e.g., ₹150 flat commission per reservation table
  platformCommissionPct: number; // e.g. 10%
  heroImage: string;
  gallery: string[];
  dietaryTags: ('Pure Veg' | 'Jain Friendly' | 'Halal Certified' | 'Vegan Options' | 'Organic / Farm Fresh')[];
  timings: string;
  description: string;
  chefSpecialties: string[];
  seatingZones: string[];
  timeSlots: string[];
  highlights: string[];
  popularFor: string;
  valetParking: boolean;
  alcoholServed: boolean;
}

export type PropertyItem = Hotel | Restaurant;

export interface BookingRecord {
  id: string;
  pnr: string;
  propertyType: PropertyType;
  propertyId: string;
  propertyName: string;
  propertyCity: string;
  propertyImage: string;
  
  // Customer info
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerCity: string;
  
  // Hotel specific
  checkInDate?: string;
  checkOutDate?: string;
  roomTypeId?: string;
  roomTypeName?: string;
  numberOfRooms?: number;
  nights?: number;

  // Restaurant specific
  reservationDate?: string;
  reservationTimeSlot?: string;
  seatingZone?: string;
  specialOccasion?: string;

  // Common booking metrics
  guestsCount: number;
  specialRequests?: string;
  
  // Pricing & Platform Monetization
  basePrice: number;
  gstAmount: number;
  convenienceFee: number;
  discount: number;
  totalAmountPaid: number;
  platformCommissionEarned: number; // In ₹ INR
  commissionPercentage: number;
  
  // Payment Details
  paymentStatus: 'completed' | 'pending' | 'refunded';
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'pay_at_property';
  transactionId: string;
  upiId?: string;
  cardLast4?: string;
  paymentTimestamp: string;
  bookingChannel: 'whatsapp_ai' | 'website_direct' | 'whatsapp_link';
  qrCodeToken: string;
}

export interface WhatsAppMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: string;
  suggestedProperties?: PropertyItem[];
  bookingActionPayload?: {
    propertyId: string;
    propertyType: PropertyType;
    propertyName: string;
    city: string;
    datesOrTime?: string;
    guests?: number;
    estimatedTotal: number;
    commissionEarned: number;
  };
  paymentIntent?: {
    bookingPnr: string;
    amount: number;
    title: string;
    upiString: string;
  };
  quickReplies?: string[];
}

export interface CommissionSettings {
  hotelCommissionPct: number;
  restaurantCommissionFlat: number;
  restaurantCommissionPct: number;
  weekendSurgeMultiplierPct: number;
  luxuryTierBonusPct: number;
  gstRatePct: number;
  platformConvenienceFee: number;
}
