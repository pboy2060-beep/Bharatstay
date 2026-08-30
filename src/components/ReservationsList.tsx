import React, { useState } from 'react';
import { 
  Building2, 
  Utensils, 
  Search, 
  CheckCircle2, 
  Calendar, 
  MapPin, 
  MessageSquare, 
  ExternalLink,
  Printer,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import { BookingRecord } from '../types';

interface ReservationsListProps {
  bookings: BookingRecord[];
  onOpenBookingVoucher: (booking: BookingRecord) => void;
  onOpenWhatsApp: () => void;
}

export const ReservationsList: React.FC<ReservationsListProps> = ({
  bookings,
  onOpenBookingVoucher,
  onOpenWhatsApp,
}) => {
  const [searchPnr, setSearchPnr] = useState('');

  const filtered = bookings.filter((b) =>
    b.pnr.toLowerCase().includes(searchPnr.toLowerCase()) ||
    b.customerName.toLowerCase().includes(searchPnr.toLowerCase()) ||
    b.propertyName.toLowerCase().includes(searchPnr.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold mb-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verified Digital Reservations
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-['Outfit']">
            My Reservations & Vouchers
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Access your official PNR vouchers, check-in QR codes, and WhatsApp confirmation summaries.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchPnr}
            onChange={(e) => setSearchPnr(e.target.value)}
            placeholder="Search by PNR or Name..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl outline-hidden focus:border-indigo-500 font-medium"
          />
        </div>
      </div>

      {/* Grid of Bookings */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-3 shadow-2xs">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-base text-slate-800">No Reservations Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Book luxury stays or reserve fine-dining tables across India to see your instant vouchers here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((b) => {
            const isHotel = b.propertyType === 'hotel';
            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4"
              >
                {/* Top Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={b.propertyImage}
                      alt={b.propertyName}
                      className="w-14 h-14 rounded-xl object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          isHotel ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {isHotel ? 'Hotel Stay' : 'Table Reservation'}
                        </span>
                        <span className="text-[11px] text-slate-500">{b.propertyCity}</span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 font-['Outfit'] line-clamp-1">
                        {b.propertyName}
                      </h4>
                      <p className="text-xs text-slate-600">
                        Guest: <strong className="text-slate-900">{b.customerName}</strong>
                      </p>
                    </div>
                  </div>

                  {/* PNR Badge */}
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">PNR</span>
                    <span className="font-mono font-bold text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {b.pnr}
                    </span>
                  </div>
                </div>

                {/* Dates & Details */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-xs flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">
                      {isHotel ? 'Stay Duration' : 'Reservation Slot'}
                    </span>
                    <p className="font-bold text-slate-800">
                      {isHotel ? `${b.checkInDate} → ${b.checkOutDate}` : `${b.reservationDate} at ${b.reservationTimeSlot}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Amount Paid</span>
                    <p className="font-extrabold text-slate-900 font-['Outfit']">
                      ₹{b.totalAmountPaid.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Guaranteed Active
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenBookingVoucher(b)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
                    >
                      <Printer className="w-3 h-3" />
                      <span>View Voucher</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
