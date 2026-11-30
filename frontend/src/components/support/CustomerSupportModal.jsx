import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Send,
  Headphones,
  Bot,
  Sparkles,
  HelpCircle,
  Clock,
  PhoneCall,
  ChevronRight,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { settingsService } from '../../services/settingsService';

export const CustomerSupportModal = ({ isOpen, onClose }) => {
  const messagesEndRef = useRef(null);
  const { user } = useAuth();
  const { storeSettings } = useStore();
  const toast = useToast();

  const supportEmail = storeSettings?.supportEmail || storeSettings?.officialEmail || 'laprimoraclothing@gmail.com';
  const supportPhone = storeSettings?.supportPhone;
  const supportHours = storeSettings?.supportHours;
  const supportInfo = storeSettings?.supportInfo;

  const [activeTab, setActiveTab] = useState('chat');
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Welcome to La Primorà Client Concierge. Share your order number or question and our team will create a support ticket and respond by email.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [isTyping, setIsTyping] = useState(false);

  const quickQuestions = [
    { text: 'Track my recent order status' },
    { text: 'How do I exchange a size?' },
    { text: 'Privilege code inquiry' },
    { text: 'Refund status for returns' },
  ];

  const faqs = [
    {
      q: 'How long does express delivery take?',
      a: 'Orders are dispatched within 24 hours. Metro deliveries arrive in 1–2 business days, and other Indian cities in 3–4 business days via BlueDart & Delhivery Express.',
    },
    {
      q: 'What is La Primorà’s 7-Day Return & Exchange Policy?',
      a: 'You may return or exchange any unworn piece with atelier tags intact within 7 days of delivery with complimentary doorstep pickup.',
    },
    {
      q: 'When will I receive my refund for COD / UPI?',
      a: 'UPI and Card refunds are credited within 24–48 hours. COD refunds are transferred directly to your bank account or La Primorà Boutique Credit.',
    },
    {
      q: 'Are all fabrics certified authentic?',
      a: 'Yes, 100% authentic pure cotton, Banarasi silk, Chanderi, and French flax linen sourced directly from master artisans and partner houses.',
    }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, activeTab]);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');

    setIsTyping(true);
    const res = await settingsService.submitSupportMessage({
      name: user?.name || 'Boutique Guest',
      email: user?.email || undefined,
      subject: text.slice(0, 80),
      message: text,
      priority: 'Medium',
    });

    setIsTyping(false);
    if (res.success && res.data) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'agent',
          agentName: 'La Primorà Client Care',
          text: `Support ticket #${res.data.ticketNumber} has been logged. Our concierge team will follow up with you shortly.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } else {
      toast.error(res.message || 'Unable to send support message');
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[99999] overflow-hidden bg-slateText-main/55 backdrop-blur-sm flex justify-end animate-fade-in"
      style={{ margin: 0, padding: 0 }}
    >
      <div className="relative w-full sm:w-[460px] bg-[#FCF9F6] h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-slide-left border-l border-surface-border">
        <div className="p-4 sm:p-5 border-b border-surface-border bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-soft-sm">
                <Headphones className="w-5 h-5" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emeraldGreen-500 rounded-full ring-2 ring-white" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-semibold text-slateText-main">La Primorà Concierge</h3>
                <span className="px-2 py-0.5 rounded-full bg-emeraldGreen-50 text-emeraldGreen-700 text-[9px] font-bold uppercase border border-emeraldGreen-500/20">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-slateText-muted flex items-center gap-1">
                <Clock className="w-3 h-3 text-brand-500" />
                <span>{supportHours || 'Support Ticket Portal'}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-surface-bg hover:bg-surface-muted border border-surface-border text-slateText-main flex items-center justify-center cursor-pointer"
            title="Close Concierge"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-surface-border bg-white px-4 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-3 text-xs font-semibold transition-all border-b-2 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'chat'
                ? 'border-brand-500 text-brand-600 bg-brand-50/40'
                : 'border-transparent text-slateText-muted hover:text-slateText-main'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Live Concierge</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('faqs')}
            className={`flex-1 py-3 text-xs font-semibold transition-all border-b-2 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'faqs'
                ? 'border-brand-500 text-brand-600 bg-brand-50/40'
                : 'border-transparent text-slateText-muted hover:text-slateText-main'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Boutique Policies</span>
          </button>
        </div>

        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="p-3 bg-surface-blush/50 border-b border-surface-border overflow-x-auto flex gap-2 shrink-0 scrollbar-none">
              {quickQuestions.map((q, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSendMessage(q.text)}
                  className="px-3 py-1.5 rounded-full bg-white hover:bg-brand-50 text-slateText-main hover:text-brand-700 border border-surface-border text-[11px] font-medium shrink-0 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-brand-500" />
                  <span>{q.text}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  {m.sender !== 'user' && m.agentName && (
                    <span className="text-[10px] font-semibold text-brand-600 mb-1 px-1 flex items-center gap-1">
                      <Headphones className="w-3 h-3" /> {m.agentName}
                    </span>
                  )}

                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-brand-500 text-white rounded-br-none shadow-soft-sm font-medium'
                        : 'bg-white text-slateText-main border border-surface-border rounded-bl-none shadow-soft-sm'
                    }`}
                  >
                    <p>{m.text}</p>
                    <span
                      className={`block text-[9px] mt-1.5 text-right ${
                        m.sender === 'user' ? 'text-white/75' : 'text-slateText-muted'
                      }`}
                    >
                      {m.time}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 p-3 bg-white rounded-2xl border border-surface-border max-w-[120px]">
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce delay-100" />
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce delay-200" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 sm:p-4 bg-white border-t border-surface-border flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                placeholder="Ask about sizing, delivery, or styling..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-surface-bg border border-surface-border text-xs font-medium outline-none focus:bg-white focus:border-brand-500"
              />
              <button
                type="submit"
                className="w-10 h-10 rounded-xl bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {activeTab === 'faqs' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <div className="p-4 rounded-xl bg-white border border-surface-border space-y-2">
              <h4 className="text-xs font-bold text-slateText-main flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-500" /> Customer Support Details
              </h4>
              <p className="text-xs text-slateText-muted">
                {supportInfo ||
                  (supportHours
                    ? `Available: ${supportHours}`
                    : 'Submit a message via Live Concierge and our team will follow up via email.')}
              </p>
              <div className="flex flex-wrap items-center gap-2 font-semibold text-xs text-brand-600 pt-1">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>
                  {supportPhone ? `${supportPhone} • ` : ''}
                  {supportEmail}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slateText-muted">
                Frequently Asked Questions
              </h4>

              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white border border-surface-border space-y-1.5 hover:border-brand-300 transition-colors"
                >
                  <h5 className="text-xs font-bold text-slateText-main flex items-start justify-between gap-2">
                    <span>{faq.q}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slateText-muted shrink-0 mt-0.5" />
                  </h5>
                  <p className="text-xs text-slateText-muted leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default CustomerSupportModal;
