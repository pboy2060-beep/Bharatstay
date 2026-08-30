import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { HOTELS_DATA, RESTAURANTS_DATA, INITIAL_BOOKINGS, initialCommissionSettings } from './src/data/mockData.ts';
import { BookingRecord, CommissionSettings } from './src/types.ts';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// In-memory state for bookings and settings (seeded with initial data)
let bookingsStore: BookingRecord[] = [...INITIAL_BOOKINGS];
let commissionSettingsStore: CommissionSettings = { ...initialCommissionSettings };

// Gemini Client Lazy Initializer
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch (err) {
      console.warn('Failed to initialize GoogleGenAI client:', err);
    }
  }
  return aiClient;
}

// 1. Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    environment: process.env.NODE_ENV || 'development',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    totalBookings: bookingsStore.length,
  });
});

// 2. Catalog endpoint
app.get('/api/catalog', (req, res) => {
  const { type, city } = req.query;
  let hotels = HOTELS_DATA;
  let restaurants = RESTAURANTS_DATA;

  if (city && typeof city === 'string' && city !== 'All India') {
    hotels = hotels.filter((h) => h.city.toLowerCase() === city.toLowerCase());
    restaurants = restaurants.filter((r) => r.city.toLowerCase() === city.toLowerCase());
  }

  res.json({
    hotels: type === 'restaurant' ? [] : hotels,
    restaurants: type === 'hotel' ? [] : restaurants,
    allCities: ['All India', 'Goa', 'Udaipur', 'Jaipur', 'Delhi', 'Mumbai', 'Bengaluru', 'Kerala', 'Manali'],
  });
});

// 3. WhatsApp AI Chat Endpoint
app.post('/api/whatsapp-ai/chat', async (req, res) => {
  try {
    const { message, conversationHistory, preferredCity, preferredType } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const ai = getGeminiClient();
    const hotelsContext = HOTELS_DATA.map((h) => ({
      id: h.id,
      name: h.name,
      city: h.city,
      rating: h.rating,
      pricePerNight: `₹${h.pricePerNight}`,
      popularFor: h.popularFor,
      amenities: h.amenities.slice(0, 4).join(', '),
      roomCount: h.roomTypes.length,
      commissionRate: `${h.platformCommissionPct}%`,
    }));

    const restaurantsContext = RESTAURANTS_DATA.map((r) => ({
      id: r.id,
      name: r.name,
      city: r.city,
      cuisine: r.cuisine.join(', '),
      rating: r.rating,
      costForTwo: `₹${r.costForTwo}`,
      timings: r.timings,
      popularFor: r.popularFor,
      specialties: r.chefSpecialties.slice(0, 3).join(', '),
    }));

    let aiReplyText = '';
    let suggestedPropertyIds: string[] = [];
    let bookingIntent: any = null;

    if (ai) {
      const systemInstruction = `You are "BharatStay & Dine AI" - India's most trusted, polite, and rapid 24/7 WhatsApp Hospitality Concierge.
You help consumers instantly discover and book the best luxury & heritage hotels, beachfront resorts, mountain chalets, and top fine-dining/rooftop restaurants across India (Goa, Udaipur, Jaipur, Delhi, Mumbai, Bengaluru, Kerala, Manali, etc.).

Your Personality:
- Professional, warm, respectful Indian hospitality tone ("Namaste!", "Ji", "Glad to assist you").
- Understands Hinglish, Hindi, English, and local travel preferences seamlessly (e.g. Jain food, pure veg, pet-friendly, couple-friendly, candlelit sunset tables, pool villas).
- Proactively provides prices in INR (₹), highlights key amenities, and guides users to 1-click booking confirmation with secure payments (UPI/Card).
- Keep WhatsApp messages crisp, formatted nicely with emojis, bullet points, and clear call-to-actions.

Available Inventory in System:
Hotels: ${JSON.stringify(hotelsContext)}
Restaurants: ${JSON.stringify(restaurantsContext)}

Rules:
1. Always suggest specific matching properties from the inventory when relevant.
2. If the user mentions booking dates, guests, or a specific place (e.g., "Book Lake Palace for 2 nights on Sept 15 for 2 people"), acknowledge and confirm the details clearly.
3. At the end of your response, mention that they can complete the booking instantly with instant WhatsApp PNR verification and secure UPI/Card checkout.
4. Also output a JSON block at the very end of your response in the format:
\`\`\`json
{
  "suggestedIds": ["hotel-udaipur-lake-palace"],
  "bookingIntent": {
    "propertyId": "hotel-udaipur-lake-palace",
    "propertyType": "hotel",
    "propertyName": "The Grand Rajputana Lake Palace",
    "city": "Udaipur",
    "estimatedPrice": 28500,
    "confidence": "high"
  }
}
\`\`\`
(Only include bookingIntent if the user expressed specific intent to book or inquire deeply about a specific property; otherwise bookingIntent can be null).`;

      const prompt = `Conversation history:
${(conversationHistory || [])
  .slice(-6)
  .map((m: any) => `${m.sender.toUpperCase()}: ${m.text}`)
  .join('\n')}

USER: ${message}`;

      const geminiRes = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const fullOutput = geminiRes.text || '';
      
      // Parse out JSON metadata block if present
      const jsonMatch = fullOutput.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[1]);
          suggestedPropertyIds = parsed.suggestedIds || [];
          bookingIntent = parsed.bookingIntent || null;
          aiReplyText = fullOutput.replace(/```json[\s\S]*?```/, '').trim();
        } catch (e) {
          aiReplyText = fullOutput.replace(/```json[\s\S]*?```/, '').trim();
        }
      } else {
        aiReplyText = fullOutput;
      }
    } else {
      // Fallback smart rule-based engine when API key is not yet set
      const lower = message.toLowerCase();
      if (lower.includes('udaipur') || lower.includes('palace') || lower.includes('lake')) {
        aiReplyText = `Namaste! 🙏 For Udaipur, I highly recommend **The Grand Rajputana Lake Palace** on Lake Pichola. 🏰✨\n\n• **Price**: ₹28,500/night (Complimentary boat transfer & royal high tea)\n• **Rating**: 4.9/5 (1,420+ reviews)\n• **Highlights**: Marble Jacuzzi suites, sunset dinner, Pure Veg & Jain kitchen available.\n\nWould you like me to reserve dates for you with instant WhatsApp PNR confirmation?`;
        suggestedPropertyIds = ['hotel-udaipur-lake-palace'];
      } else if (lower.includes('goa') || lower.includes('beach') || lower.includes('thalassa')) {
        aiReplyText = `Namaste! 🌴 For Goa, we have two stellar picks for you:\n\n1. **Azure Palms Beach & Spa Resort** (Candolim) - ₹12,500/night with direct private beach access & sunset infinity pool.\n2. **Olive & Aegean Sunset Cliff Shack** (Vagator) - India's iconic sunset dining & fresh seafood on the cliff top.\n\nWhich one would you like to explore or book today?`;
        suggestedPropertyIds = ['hotel-goa-beach-resort', 'rest-goa-thalassa'];
      } else if (lower.includes('delhi') || lower.includes('biryani') || lower.includes('awadh') || lower.includes('dinner')) {
        aiReplyText = `Namaste! 👑 For dining in Delhi, **Dastaan-e-Awadh & Royal Tandoor** in Connaught Place is a royal masterpiece!\n\n• **Cost for two**: ~₹3,800\n• **Signature Dishes**: 18-hour Dal Dum Awadhi & Saffron Galouti Kebabs.\n• **Table Hold Fee**: ₹300 (adjusted against final bill).\n\nShall I lock a prime table slot for you tonight or this weekend?`;
        suggestedPropertyIds = ['rest-delhi-bukhara'];
      } else {
        aiReplyText = `Namaste! Welcome to **BharatStay & Dine WhatsApp Concierge** 🇮🇳✨\n\nI can instantly help you find, reserve, and securely pay for:\n🏨 **Heritage Palaces & Luxury Resorts** (Udaipur, Goa, Jaipur, Kerala, Manali)\n🍽️ **Top Fine Dining & Sunset Shacks** (Delhi, Bengaluru, Mumbai, Goa)\n\nTell me: Which city are you planning to visit, or what kind of vibe are you craving?`;
        suggestedPropertyIds = ['hotel-udaipur-lake-palace', 'hotel-goa-beach-resort', 'rest-delhi-bukhara'];
      }
    }

    // Match full property objects
    const allProperties = [...HOTELS_DATA, ...RESTAURANTS_DATA];
    const suggestedProperties = allProperties.filter((p) =>
      suggestedPropertyIds.includes(p.id)
    );

    return res.json({
      reply: aiReplyText,
      suggestedProperties,
      bookingIntent,
      quickReplies: [
        '🌴 Goa Beach Resorts',
        '🏰 Udaipur Heritage Palaces',
        '🍽️ Delhi Awadhi Dining',
        '🍺 Bengaluru Breweries',
        '🏔️ Manali Snow Chalets',
        '💳 How do payments & commissions work?',
      ],
    });
  } catch (error: any) {
    console.error('Error in /api/whatsapp-ai/chat:', error);
    res.status(500).json({
      error: 'Failed to process AI chat request',
      details: error?.message || 'Internal Server Error',
    });
  }
});

// 4. Create Reservation & Secure Payment Flow
app.post('/api/bookings/create', (req, res) => {
  try {
    const {
      propertyType,
      propertyId,
      customerName,
      customerPhone,
      customerEmail,
      customerCity,
      checkInDate,
      checkOutDate,
      roomTypeId,
      numberOfRooms = 1,
      nights = 1,
      reservationDate,
      reservationTimeSlot,
      seatingZone,
      specialOccasion,
      guestsCount = 2,
      paymentMethod = 'upi',
      specialRequests,
      bookingChannel = 'website_direct',
    } = req.body;

    if (!propertyId || !customerName || !customerPhone) {
      return res.status(400).json({ error: 'Missing required booking fields' });
    }

    const hotel = HOTELS_DATA.find((h) => h.id === propertyId);
    const restaurant = RESTAURANTS_DATA.find((r) => r.id === propertyId);
    const property = hotel || restaurant;

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const isHotel = property.type === 'hotel';
    const selectedRoom = isHotel
      ? (property as any).roomTypes.find((r: any) => r.id === roomTypeId) || (property as any).roomTypes[0]
      : null;

    // Pricing calculation
    let basePrice = 0;
    let commissionPercentage = 0;
    let platformCommissionEarned = 0;

    if (isHotel && hotel) {
      const roomPrice = selectedRoom ? selectedRoom.pricePerNight : hotel.pricePerNight;
      basePrice = roomPrice * Number(nights || 1) * Number(numberOfRooms || 1);
      commissionPercentage = hotel.platformCommissionPct || commissionSettingsStore.hotelCommissionPct;
      platformCommissionEarned = Math.round((basePrice * commissionPercentage) / 100);
    } else if (restaurant) {
      basePrice = restaurant.tableReservationHoldFee || 200;
      commissionPercentage = restaurant.platformCommissionPct || 10;
      platformCommissionEarned = restaurant.platformCommissionFlat || commissionSettingsStore.restaurantCommissionFlat;
    }

    const gstAmount = Math.round((basePrice * commissionSettingsStore.gstRatePct) / 100);
    const convenienceFee = commissionSettingsStore.platformConvenienceFee;
    const discount = isHotel && basePrice > 15000 ? 1000 : 0;
    const totalAmountPaid = basePrice + gstAmount + convenienceFee - discount;

    const pnrPrefix = isHotel ? 'BSTAY' : 'BDINE';
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const cityCode = property.city.substring(0, 3).toUpperCase();
    const pnr = `${pnrPrefix}-${cityCode}${randomSuffix}`;

    const newBooking: BookingRecord = {
      id: `bk-${Date.now()}`,
      pnr,
      propertyType: property.type,
      propertyId: property.id,
      propertyName: property.name,
      propertyCity: property.city,
      propertyImage: property.heroImage,
      customerName,
      customerPhone,
      customerEmail: customerEmail || `${customerName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      customerCity: customerCity || property.city,
      checkInDate: isHotel ? checkInDate || '2026-09-15' : undefined,
      checkOutDate: isHotel ? checkOutDate || '2026-09-17' : undefined,
      roomTypeId: selectedRoom?.id,
      roomTypeName: selectedRoom?.name || (isHotel ? 'Deluxe Heritage Suite' : undefined),
      numberOfRooms: isHotel ? Number(numberOfRooms) : undefined,
      nights: isHotel ? Number(nights) : undefined,
      reservationDate: !isHotel ? reservationDate || '2026-09-05' : undefined,
      reservationTimeSlot: !isHotel ? reservationTimeSlot || '8:00 PM' : undefined,
      seatingZone: !isHotel ? seatingZone || 'Prime Dining Area' : undefined,
      specialOccasion,
      guestsCount: Number(guestsCount),
      specialRequests,
      basePrice,
      gstAmount,
      convenienceFee,
      discount,
      totalAmountPaid,
      platformCommissionEarned,
      commissionPercentage,
      paymentStatus: 'completed',
      paymentMethod,
      transactionId: `${paymentMethod.toUpperCase()}-TXN-${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 900)}`,
      upiId: paymentMethod === 'upi' ? `${customerName.toLowerCase().split(' ')[0]}@okaxis` : undefined,
      cardLast4: paymentMethod === 'card' ? '4242' : undefined,
      paymentTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      bookingChannel,
      qrCodeToken: `${pnr}-VERIFIED-SECURE`,
    };

    // Prepend to store
    bookingsStore = [newBooking, ...bookingsStore];

    return res.status(201).json({
      success: true,
      message: 'Reservation confirmed successfully!',
      booking: newBooking,
    });
  } catch (error: any) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking', details: error?.message });
  }
});

// 5. Get all bookings
app.get('/api/bookings', (req, res) => {
  res.json({
    bookings: bookingsStore,
    totalCount: bookingsStore.length,
  });
});

// 6. Commission & Platform Monetization Metrics
app.get('/api/commission/summary', (req, res) => {
  const totalBookings = bookingsStore.length;
  const totalGBV = bookingsStore.reduce((acc, b) => acc + b.totalAmountPaid, 0);
  const totalCommissionEarned = bookingsStore.reduce((acc, b) => acc + b.platformCommissionEarned, 0);
  const hotelBookings = bookingsStore.filter((b) => b.propertyType === 'hotel');
  const restaurantBookings = bookingsStore.filter((b) => b.propertyType === 'restaurant');

  const hotelCommission = hotelBookings.reduce((acc, b) => acc + b.platformCommissionEarned, 0);
  const restaurantCommission = restaurantBookings.reduce((acc, b) => acc + b.platformCommissionEarned, 0);

  // City breakdown
  const cityMap: Record<string, { bookings: number; totalGBV: number; commission: number }> = {};
  for (const b of bookingsStore) {
    const city = b.propertyCity || 'Other';
    if (!cityMap[city]) {
      cityMap[city] = { bookings: 0, totalGBV: 0, commission: 0 };
    }
    cityMap[city].bookings += 1;
    cityMap[city].totalGBV += b.totalAmountPaid;
    cityMap[city].commission += b.platformCommissionEarned;
  }

  const cityWise = Object.entries(cityMap).map(([city, stats]) => ({
    city,
    ...stats,
  }));

  res.json({
    totalBookings,
    totalGBV,
    totalCommissionEarned,
    hotelCommission,
    restaurantCommission,
    hotelBookingsCount: hotelBookings.length,
    restaurantBookingsCount: restaurantBookings.length,
    averageCommissionPerBooking: totalBookings > 0 ? Math.round(totalCommissionEarned / totalBookings) : 0,
    cityWise,
    settings: commissionSettingsStore,
  });
});

// 7. Update Commission Settings
app.post('/api/commission/settings', (req, res) => {
  const newSettings = req.body;
  commissionSettingsStore = {
    ...commissionSettingsStore,
    ...newSettings,
  };
  res.json({
    success: true,
    message: 'Commission settings updated successfully',
    settings: commissionSettingsStore,
  });
});

// Vite & Static Asset Handling
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BharatStay & Dine server running at http://localhost:${PORT}`);
  });
}

startServer();
