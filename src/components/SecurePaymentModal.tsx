import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  QrCode, 
  CreditCard, 
  Building, 
  CheckCircle2, 
  Smartphone, 
  Sparkles, 
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { BookingRecord } from '../types';

interface SecurePaymentModalProps {
  bookingDetails: any;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (confirmedBooking: BookingRecord) => void;
}

export const SecurePaymentModal: React.FC<SecurePaymentModalProps> = ({
  bookingDetails,
  isOpen,
  onClose,
  onPaymentSuccess,
}) => {
  if (!isOpen || !bookingDetails) return null;

  const [paymentTab, setPaymentTab] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('892');
  const [cardName, setCardName] = useState(bookingDetails.customerName || 'Aarav Sharma');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(180);

  // Timer countdown for UPI QR
  useEffect(() => {
    if (timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const formatTimer = () => {
    const mins = Math.floor(timerSeconds / 60);
    const secs = timerSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleInitiatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    if (paymentTab === 'card') {
      // Show 3D Secure OTP verification
      setTimeout(() => {
        setIsProcessing(false);
        setShowOtpModal(true);
      }, 1000);
    } else {
      // Simulate UPI / NetBanking instant processing
      setTimeout(() => {
        executeBackendConfirmation(paymentTab);
      }, 1500);
    }
  };

  const handleVerifyOtpAndPay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      executeBackendConfirmation('card');
    }, 1200);
  };

  const executeBackendConfirmation = async (method: 'upi' | 'card' | 'netbanking') => {
    try {
      const response = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...bookingDetails,
          paymentMethod: method,
          bookingChannel: 'website_direct',
        }),
      });

      const data = await response.json();
      if (response.ok && data.booking) {
        // Trigger celebratory confetti
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });

        setIsProcessing(false);
        setShowOtpModal(false);
        onPaymentSuccess(data.booking);
      } else {
        throw new Error(data.error || 'Payment failed');
      }
    } catch (err: any) {
      alert(`Payment confirmation error: ${err.message}`);
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-200/80 animate-in fade-in zoom-in-95 duration-200">
        {/* Header with Security Badges */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white font-['Outfit']">
                  Secure Checkout Escrow
                </h3>
                <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700 px-1.5 py-0.5 rounded">
                  256-Bit SSL
                </span>
              </div>
              <p className="text-xs text-slate-400">
                RBI Compliant • 100% Guaranteed Reservation Hold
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

        {/* Amount Banner */}
        <div className="bg-slate-50 px-6 py-3 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Reservation Target</span>
            <p className="text-xs font-bold text-slate-900 truncate max-w-xs font-['Outfit']">
              {bookingDetails.propertyName} ({bookingDetails.propertyCity})
            </p>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Total Payable</span>
            <p className="text-lg font-extrabold text-slate-900 font-['Outfit']">
              ₹{bookingDetails.totalAmountPaid.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Payment Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-100/70 p-1.5 gap-1 text-xs">
          <button
            onClick={() => setPaymentTab('upi')}
            className={`flex-1 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 ${
              paymentTab === 'upi'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <QrCode className="w-4 h-4 text-emerald-600" />
            <span>UPI / QR Code</span>
          </button>

          <button
            onClick={() => setPaymentTab('card')}
            className={`flex-1 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 ${
              paymentTab === 'card'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CreditCard className="w-4 h-4 text-indigo-600" />
            <span>Cards (Debit/Credit)</span>
          </button>

          <button
            onClick={() => setPaymentTab('netbanking')}
            className={`flex-1 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 ${
              paymentTab === 'netbanking'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building className="w-4 h-4 text-sky-600" />
            <span>Net Banking</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6">
          {/* UPI TAB */}
          {paymentTab === 'upi' && (
            <div className="space-y-5 text-center">
              {/* QR Box */}
              <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-4 max-w-xs mx-auto relative group">
                <div className="w-44 h-44 mx-auto bg-white p-2.5 rounded-xl shadow-2xs border border-slate-200 flex flex-col items-center justify-center relative">
                  {/* Visual QR Code Pattern */}
                  <div className="w-full h-full bg-[radial-gradient(#000_2px,transparent_2px)] bg-[size:10px_10px] rounded flex items-center justify-center border border-slate-300">
                    <div className="bg-white p-1.5 rounded-md shadow-2xs border border-slate-200">
                      <span className="font-extrabold text-[10px] text-emerald-800 font-['Outfit']">BHIM UPI</span>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>QR expires in <strong className="text-slate-900 font-mono">{formatTimer()}</strong></span>
                </div>
              </div>

              {/* Supported Indian UPI apps */}
              <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500 font-semibold">
                <span className="px-2 py-1 bg-slate-100 rounded-md border border-slate-200">Google Pay</span>
                <span className="px-2 py-1 bg-slate-100 rounded-md border border-slate-200">PhonePe</span>
                <span className="px-2 py-1 bg-slate-100 rounded-md border border-slate-200">Paytm</span>
                <span className="px-2 py-1 bg-slate-100 rounded-md border border-slate-200">Cred UPI</span>
              </div>

              {/* Or enter UPI VPA */}
              <div className="pt-2 text-left">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Or Pay via UPI ID / VPA
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. mobile@upi or name@okaxis"
                    className="flex-1 text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-hidden focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setUpiId('aarav@okaxis')}
                    className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 underline self-center cursor-pointer"
                  >
                    Use Sample ID
                  </button>
                </div>
              </div>

              {/* Pay Button */}
              <button
                onClick={handleInitiatePayment}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Verifying UPI Transaction...
                  </span>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Approve & Complete UPI Payment (₹{bookingDetails.totalAmountPaid.toLocaleString('en-IN')})</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* CARD TAB */}
          {paymentTab === 'card' && (
            <form onSubmit={handleInitiatePayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cardholder Name</label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  required
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Card Number (Visa / Master / RuPay)</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4532 0000 0000 4242"
                  required
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-hidden focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                    required
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-hidden focus:border-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">CVV / Security Code</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    placeholder="•••"
                    required
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-hidden focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Card data is tokenized per RBI guidelines. 3D Secure OTP verification will trigger.</span>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Connecting to Payment Gateway...
                  </span>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay ₹{bookingDetails.totalAmountPaid.toLocaleString('en-IN')} via Card</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* NETBANKING TAB */}
          {paymentTab === 'netbanking' && (
            <div className="space-y-4">
              <label className="block text-xs font-semibold text-slate-700">Choose Indian Bank</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Bank', 'Punjab National Bank'].map((bank) => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => setSelectedBank(bank)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                      selectedBank === bank
                        ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 shadow-2xs'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    {bank}
                  </button>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={handleInitiatePayment}
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  {isProcessing ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Redirecting to {selectedBank}...
                    </span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Proceed to {selectedBank} (₹{bookingDetails.totalAmountPaid.toLocaleString('en-IN')})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3D SECURE OTP SIMULATOR MODAL */}
      {showOtpModal && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center border border-slate-200/80 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 mx-auto flex items-center justify-center">
              <Smartphone className="w-6 h-6" />
            </div>

            <div>
              <h4 className="font-bold text-base text-slate-900 font-['Outfit']">
                3D Secure Bank Verification
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Enter the 6-digit OTP sent to your registered mobile number ending in <strong className="text-slate-800">4521</strong>
              </p>
            </div>

            <form onSubmit={handleVerifyOtpAndPay} className="space-y-4">
              <input
                type="text"
                maxLength={6}
                value={otpValue}
                onChange={(e) => setOtpValue(e.target.value)}
                placeholder="4 8 2 9 1 0"
                className="w-full text-center text-xl font-bold tracking-widest font-mono bg-slate-50 border border-slate-300 rounded-xl py-3 outline-hidden focus:border-indigo-500"
                autoFocus
              />

              <button
                type="button"
                onClick={() => setOtpValue('739210')}
                className="text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold underline block mx-auto cursor-pointer"
              >
                Auto-fill Demo OTP (739210)
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowOtpModal(false)}
                  className="flex-1 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-md cursor-pointer"
                >
                  {isProcessing ? 'Verifying...' : 'Authorize'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
