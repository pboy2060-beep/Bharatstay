import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  MessageSquare, 
  Sparkles, 
  CheckCheck, 
  ExternalLink, 
  Phone, 
  Video, 
  MoreVertical, 
  Mic, 
  Paperclip, 
  Smile, 
  Building2, 
  Utensils, 
  ShieldCheck, 
  IndianRupee, 
  ArrowRight,
  RefreshCw,
  Share2
} from 'lucide-react';
import { WhatsAppMessage, PropertyItem } from '../types';

interface WhatsAppAIChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onBookProperty: (property: PropertyItem) => void;
  initialQuery?: string;
  onClearInitialQuery?: () => void;
}

export const WhatsAppAIChatDrawer: React.FC<WhatsAppAIChatDrawerProps> = ({
  isOpen,
  onClose,
  onBookProperty,
  initialQuery,
  onClearInitialQuery,
}) => {
  const [messages, setMessages] = useState<WhatsAppMessage[]>([
    {
      id: 'msg-welcome-1',
      sender: 'ai',
      text: `*Namaste! Welcome to BharatStay & Dine WhatsApp Support* 🙏🇮🇳\n\nI am your 24/7 AI Hospitality Concierge. I can help you with:\n\n🏰 *Luxury Stays & Heritage Palaces* (Udaipur, Goa, Jaipur, Kerala, Manali)\n🍽️ *Royal Fine Dining & Sunset Shacks* (Delhi, Mumbai, Bengaluru, Goa)\n🔒 *Instant PNR reservations with secure UPI / Card payments*\n\nHow can I help you plan your stay or dining reservation today?`,
      timestamp: '10:00 AM',
      quickReplies: [
        '🌴 Goa Beachfront Resorts',
        '🏰 Udaipur Heritage Palaces',
        '🥘 Delhi Awadhi Dinner',
        '🍺 Bengaluru Craft Breweries',
        '🔒 How are payments secured?'
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  // Handle incoming initial queries from cards or search
  useEffect(() => {
    if (initialQuery && isOpen) {
      handleSendMessage(initialQuery);
      if (onClearInitialQuery) onClearInitialQuery();
    }
  }, [initialQuery, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text) return;

    const userMsgId = `usr-${Date.now()}`;
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newUserMessage: WhatsAppMessage = {
      id: userMsgId,
      sender: 'user',
      text,
      timestamp: currentTime,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    if (!textToSend) setInputMessage('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/whatsapp-ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversationHistory: messages.map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
        }),
      });

      const data = await response.json();
      const aiTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (response.ok && data.reply) {
        const newAIMessage: WhatsAppMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.reply,
          timestamp: aiTime,
          suggestedProperties: data.suggestedProperties || [],
          quickReplies: data.quickReplies || [
            'Book this now',
            'Check other dates',
            'Pure Veg options',
            'Payment options'
          ],
        };
        setMessages((prev) => [...prev, newAIMessage]);
      } else {
        throw new Error(data.error || 'Failed to get AI response');
      }
    } catch (err: any) {
      const aiTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: `Namaste! I encountered a momentary connection hiccup. Here are our top verified luxury stays across India:\n\n• *The Grand Rajputana Lake Palace (Udaipur)* - ₹28,500/night\n• *Azure Palms Beach Resort (Goa)* - ₹12,500/night\n• *Dastaan-e-Awadh (Delhi)* - Table hold ₹300\n\nClick any property below to book with instant WhatsApp PNR!`,
          timestamp: aiTime,
          quickReplies: ['View Udaipur Palace', 'View Goa Resort', 'View Delhi Restaurant'],
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleOpenRealWhatsApp = (customText?: string) => {
    const text = customText || 'Hi BharatStay & Dine! I want to inquire about booking hotels and restaurant tables in India with instant WhatsApp AI support.';
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/919876543210?text=${encoded}`, '_blank');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300">
      <div 
        className="w-full max-w-md bg-slate-900 text-slate-100 h-full shadow-2xl flex flex-col relative animate-in slide-in-from-right duration-300 border-l border-slate-800"
      >
        {/* WhatsApp Official Style Header */}
        <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between shadow-md shrink-0 border-b border-[#004d40]">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-xs">
                <div className="w-full h-full rounded-full bg-[#004b40] flex items-center justify-center text-white font-bold text-sm">
                  🇮🇳
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#075E54] rounded-full" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-bold text-sm leading-tight text-white flex items-center gap-1 font-['Outfit']">
                  BharatStay & Dine AI
                  <span className="inline-flex items-center justify-center w-3.5 h-3.5 bg-emerald-400 text-slate-950 rounded-full text-[9px] font-black">
                    ✓
                  </span>
                </h2>
              </div>
              <p className="text-[11px] text-emerald-100/90 font-medium">
                Official Business Account • Online
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-white">
            <button
              onClick={() => handleOpenRealWhatsApp()}
              title="Open in Real WhatsApp App"
              className="p-1.5 hover:bg-white/10 rounded-full text-emerald-100 hover:text-white transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/10 rounded-full text-emerald-100 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* WhatsApp Sub-header Trust Bar */}
        <div className="bg-[#004d40] px-4 py-1.5 text-[11px] text-emerald-200 flex items-center justify-between border-b border-emerald-900/50">
          <span className="flex items-center gap-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            End-to-End Encrypted AI Booking
          </span>
          <span className="bg-emerald-800/80 text-white text-[10px] px-2 py-0.5 rounded-full font-semibold">
            10-15% Commission Engine
          </span>
        </div>

        {/* Chat Messages Body with WhatsApp pattern background */}
        <div 
          className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0b141a]"
          style={{
            backgroundImage: `radial-gradient(#1f2c34 1px, transparent 1px)`,
            backgroundSize: '20px 20px',
          }}
        >
          {/* Encryption Notice */}
          <div className="flex justify-center">
            <div className="bg-[#182229] text-[#ffd279] text-[11px] px-3 py-1 rounded-lg text-center max-w-xs shadow-xs border border-amber-900/30 font-medium">
              🔒 Messages and reservations are end-to-end verified with instant UPI PNR generation.
            </div>
          </div>

          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-xs text-xs relative leading-relaxed ${
                    isUser
                      ? 'bg-[#005c4b] text-white rounded-tr-none'
                      : 'bg-[#202c33] text-[#e9edef] rounded-tl-none border border-[#2a3942]'
                  }`}
                >
                  {/* Message Text with markdown-like bold parsing */}
                  <div className="whitespace-pre-wrap">
                    {msg.text.split('\n').map((line, idx) => {
                      // Simple bold formatter for *text*
                      const parts = line.split(/(\*[^*]+\*)/g);
                      return (
                        <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>
                          {parts.map((p, i) => {
                            if (p.startsWith('*') && p.endsWith('*')) {
                              return <strong key={i} className="text-amber-200 font-semibold">{p.slice(1, -1)}</strong>;
                            }
                            return p;
                          })}
                        </p>
                      );
                    })}
                  </div>

                  {/* Suggested Properties Cards in WhatsApp Chat */}
                  {msg.suggestedProperties && msg.suggestedProperties.length > 0 && (
                    <div className="mt-3 space-y-2.5 pt-2 border-t border-[#2a3942]">
                      <span className="text-[10px] uppercase font-bold text-amber-300 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Recommended Available Properties:
                      </span>
                      {msg.suggestedProperties.map((prop) => (
                        <div
                          key={prop.id}
                          className="bg-[#111b21] rounded-xl p-2.5 border border-[#2a3942] flex items-center justify-between gap-2.5 hover:border-emerald-500/50 transition-colors"
                        >
                          <img
                            src={prop.heroImage}
                            alt={prop.name}
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-white text-[11px] truncate font-['Outfit']">
                              {prop.name}
                            </h4>
                            <p className="text-[10px] text-slate-400">
                              {prop.city} • ★ {prop.rating}
                            </p>
                            <p className="text-[11px] font-bold text-emerald-400">
                              {prop.type === 'hotel'
                                ? `₹${(prop as any).pricePerNight.toLocaleString('en-IN')}/night`
                                : `Cost for 2: ₹${(prop as any).costForTwo}`}
                            </p>
                          </div>
                          <button
                            onClick={() => onBookProperty(prop)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] shrink-0 flex items-center gap-1 shadow-xs transition-transform active:scale-95"
                          >
                            <span>Reserve</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Timestamp & Double Blue Ticks */}
                  <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-400">
                    <span>{msg.timestamp}</span>
                    {isUser && <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />}
                  </div>
                </div>

                {/* Quick Reply Chips */}
                {!isUser && msg.quickReplies && msg.quickReplies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1 max-w-[90%]">
                    {msg.quickReplies.map((qr, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(qr)}
                        className="bg-[#182229] hover:bg-[#202c33] text-[#00a884] hover:text-[#06cf9c] border border-[#222e35] text-[11px] font-medium px-2.5 py-1 rounded-full transition-colors active:scale-95"
                      >
                        {qr}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-2 bg-[#202c33] text-slate-300 text-xs px-3.5 py-2 rounded-2xl rounded-tl-none w-fit border border-[#2a3942]">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
              <span className="text-[11px] text-slate-400">Bharat AI Concierge is typing...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Real WhatsApp Click-to-Chat CTA Banner */}
        <div className="bg-[#111b21] px-3.5 py-2 border-t border-[#202c33] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-300 text-[11px]">
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>Prefer actual WhatsApp app?</span>
          </div>
          <button
            onClick={() => handleOpenRealWhatsApp(inputMessage || 'Hi, help me book a verified hotel/restaurant in India!')}
            className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 underline underline-offset-2"
          >
            Launch wa.me <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        {/* Input Bar */}
        <div className="bg-[#202c33] p-2.5 flex items-center gap-2 shrink-0">
          <button 
            onClick={() => handleSendMessage('Tell me about romantic honeymoon stays in Udaipur')}
            className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-750"
            title="Quick Suggestion"
          >
            <Sparkles className="w-5 h-5 text-amber-400" />
          </button>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Type WhatsApp message in English/Hindi..."
            className="flex-1 bg-[#2a3942] text-white text-xs rounded-xl px-3.5 py-2.5 outline-hidden placeholder:text-slate-400 border border-transparent focus:border-emerald-500/60"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isTyping}
            className={`p-2.5 rounded-full text-white transition-transform active:scale-90 ${
              inputMessage.trim() && !isTyping
                ? 'bg-[#00a884] hover:bg-[#06cf9c] shadow-xs'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
