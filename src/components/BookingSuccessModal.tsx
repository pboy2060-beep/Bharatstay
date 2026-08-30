import React from 'react';
import { 
  CheckCircle2, 
  X, 
  MessageSquare, 
  Printer, 
  Share2, 
  Building2, 
  Utensils, 
  MapPin, 
  Calendar, 
  Users, 
  ShieldCheck, 
  TrendingUp,
  Download,
  ExternalLink
} from 'lucide-react';
import { BookingRecord } from '../types';

interface BookingSuccessModalProps {
  booking: BookingRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenWhatsApp: () => void;
}

export const BookingSuccessModal: React.FC<BookingSuccessModalProps> = ({
  booking,
  isOpen,
  onClose,
  onOpenWhatsApp,
}) => {
  if (!isOpen || !booking) return null;

  const isHotel = booking.propertyType === 'hotel';

  const handleShareWhatsApp = () => {
    const text = `🎉 *RESERVATION CONFIRMED!* 🎉\n\n🏨 *Property*: ${booking.propertyName}\n📍 *City*: ${booking.propertyCity}\n🎫 *PNR*: ${booking.pnr}\n👤 *Guest*: ${booking.customerName}\n📅 *${isHotel ? 'Check-in' : 'Date & Time'}*: ${isHotel ? `${booking.checkInDate} to ${booking.checkOutDate}` : `${booking.reservationDate} at ${booking.reservationTimeSlot}`}\n💰 *Amount Paid*: ₹${booking.totalAmountPaid.toLocaleString('en-IN')}\n\n✅ 100% Guaranteed by BharatStay & Dine AI Concierge.`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-200/80 animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="bg-emerald-600 text-white p-6 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-emerald-700 text-emerald-100 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 bg-white text-emerald-600 rounded-full mx-auto flex items-center justify-center shadow-lg mb-3">
            <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
          </div>

          <h3 className="text-xl font-black text-white font-['Outfit']">
            Reservation Confirmed!
          </h3>
          <p className="text-xs text-emerald-100 mt-1">
            Official WhatsApp PNR & Guaranteed Voucher Issued
          </p>
        </div>

        {/* Voucher Container */}
        <div className="p-6 space-y-6">
          {/* PNR & QR Code Box */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Booking PNR Code</span>
              <p className="text-2xl font-black text-slate-900 font-mono tracking-wide text-indigo-600">
                {booking.pnr}
              </p>
              <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% Verified in Hotel PMS
              </p>
            </div>

            <div className="bg-white p-2 rounded-xl border border-slate-200 flex items-center gap-2 shadow-2xs shrink-0">
              <div className="w-16 h-16 bg-[radial-gradient(#000_1.5px,transparent_1.5px)] bg-[size:6px_6px] rounded border border-slate-300 flex items-center justify-center">
                <span className="text-[8px] font-bold bg-white px-1 py-0.5 rounded shadow-2xs font-mono">
                  VERIFIED
                </span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Scan for<br />Fast Check-in
              </div>
            </div>
          </div>

          {/* Property & Reservation Summary */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={booking.propertyImage}
                alt={booking.propertyName}
                className="w-16 h-16 rounded-xl object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                    isHotel ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {isHotel ? 'Hotel Stay' : 'Restaurant Table'}
                  </span>
                  <span className="text-xs text-slate-500">{booking.propertyCity}</span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 font-['Outfit'] truncate">
                  {booking.propertyName}
                </h4>
                <p className="text-xs text-slate-600">
                  Guest: <strong className="text-slate-900">{booking.customerName}</strong> ({booking.customerPhone})
                </p>
              </div>
            </div>

            {/* Key Timings */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              {isHotel ? (
                <>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Check-in Date</span>
                    <p className="font-bold text-slate-900">{booking.checkInDate}</p>
                    <p className="text-[10px] text-slate-500">From 2:00 PM</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Check-out Date</span>
                    <p className="font-bold text-slate-900">{booking.checkOutDate}</p>
                    <p className="text-[10px] text-slate-500">Until 12:00 PM</p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Reservation Date</span>
                    <p className="font-bold text-slate-900">{booking.reservationDate}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Time Slot</span>
                    <p className="font-bold text-slate-900">{booking.reservationTimeSlot}</p>
                  </div>
                </>
              )}
            </div>

            {/* Payment & Commission Receipt */}
            <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Transaction ID</span>
                <span className="font-mono text-slate-800">{booking.transactionId}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Method</span>
                <span className="font-semibold text-slate-800 uppercase">{booking.paymentMethod} (Verified)</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Amount Paid</span>
                <span className="font-bold text-slate-900 text-sm">
                  ₹{booking.totalAmountPaid.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Owner Monetization Indicator */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 mt-2 flex items-center justify-between text-xs text-emerald-900">
                <span className="flex items-center gap-1 font-medium">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  Owner Monetization Earned:
                </span>
                <span className="font-bold text-emerald-800">
                  ₹{booking.platformCommissionEarned.toLocaleString('en-IN')} ({booking.commissionPercentage}%)
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              onClick={handleShareWhatsApp}
              className="py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Share Voucher to WhatsApp</span>
            </button>

            <button
              onClick={handlePrint}
              className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Download PDF Voucher</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
