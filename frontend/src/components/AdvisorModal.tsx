import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, RefreshCw, CheckCheck, Headset } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { api, ApiChatMessage } from '../services/api';

const QUICK_PROMPTS = [
  'Cara menunaikan zakat melalui LAZNAS Amaliah?',
  'Bagaimana konfirmasi bukti transfer donasi?',
  'Program prioritas apa yang sedang berjalan?',
];

export default function AdvisorModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { currentUser } = useAppContext();

  const [sessionId] = useState<string>(() => {
    if (currentUser?.email) return `user-${currentUser.email.replace(/[@.]/g, '_')}`;
    const saved = localStorage.getItem('amaliah_chat_session_id');
    if (saved) return saved;
    const newId = `guest-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    localStorage.setItem('amaliah_chat_session_id', newId);
    return newId;
  });

  const [liveMessages, setLiveMessages] = useState<ApiChatMessage[]>([]);
  const [liveInput, setLiveInput] = useState('');
  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [isSendingLive, setIsSendingLive] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadLiveMessages = async (isSilent = false) => {
    if (!isSilent) setIsLoadingLive(true);
    try {
      const data = await api.chats.getMessages(sessionId, 'USER');
      setLiveMessages(data);
      if (!isSilent) {
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    } catch (err) {
      console.error('Gagal mengambil pesan:', err);
    } finally {
      if (!isSilent) setIsLoadingLive(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    loadLiveMessages();
    const interval = setInterval(() => {
      loadLiveMessages(true);
    }, 3500);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearInterval(interval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, sessionId, onClose]);

  const sendMessageText = async (text: string) => {
    const clean = text.trim();
    if (!clean || isSendingLive) return;

    setLiveInput('');
    setIsSendingLive(true);

    try {
      const donorName = currentUser?.name || 'Muzakki / Donatur';
      const donorEmail = currentUser?.email || 'donatur@amaliah.id';

      const sent = await api.chats.sendMessage(sessionId, {
        senderName: donorName,
        senderEmail: donorEmail,
        senderRole: 'USER',
        content: clean,
      });

      setLiveMessages((prev) => [...prev, sent]);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch (err) {
      console.error('Gagal mengirim pesan:', err);
    } finally {
      setIsSendingLive(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessageText(liveInput);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-sm touch-none"
          />

          {/* Centered Modal with Ant Design-style Origin Zoom from Chat Icon */}
          <motion.div
            initial={{ opacity: 0, scale: 0.28, x: 160, y: 180 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.28, x: 160, y: 180 }}
            transition={{ type: 'tween', duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full sm:max-w-3xl h-[76dvh] sm:h-[480px] bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl shadow-slate-900/10 flex flex-col overflow-hidden origin-bottom-right will-change-transform"
          >
            {/* Clean Minimalist Header */}
            <div className="px-5 py-3.5 bg-white border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center shrink-0">
                  <Headset className="w-4.5 h-4.5 text-white" />
                </div>
                <h2 className="text-sm font-semibold text-slate-800 leading-tight truncate">
                  Layanan Donatur Amaliah
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup chat"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto scrollbar-hide p-4 space-y-3 bg-slate-50/50">
              {isLoadingLive ? (
                <div className="flex justify-center items-center h-full">
                  <RefreshCw className="w-5 h-5 text-emerald-600 animate-spin" />
                </div>
              ) : liveMessages.length === 0 ? (
                <div className="flex flex-col justify-center items-center text-center h-full px-3 space-y-4">
                  <div className="space-y-1.5">
                    <div className="w-11 h-11 mx-auto rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-sm">
                      LA
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Assalamu&apos;alaikum, ada yang bisa kami bantu?
                    </h3>
                    <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                      Tanyakan seputar zakat, program infak, atau konfirmasi transfer donasi Anda.
                    </p>
                  </div>

                  <div className="w-full space-y-1.5 pt-1">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessageText(prompt)}
                        className="w-full text-left px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50/60 border border-slate-200/90 hover:border-emerald-300 text-xs text-slate-700 transition-colors cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                liveMessages.map((msg) => {
                  const isUser = msg.senderRole === 'USER';
                  const timeFormatted = msg.timestamp
                    ? new Date(msg.timestamp).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '';

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-emerald-600 text-white rounded-br-xs'
                            : 'bg-white text-slate-800 rounded-bl-xs border border-slate-200/80'
                        }`}
                      >
                        {!isUser && (
                          <div className="text-[10px] font-semibold text-emerald-700 mb-0.5">
                            {msg.senderName || 'Pengurus Amaliah'}
                          </div>
                        )}
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                        <div
                          className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                            isUser ? 'text-emerald-100' : 'text-slate-400'
                          }`}
                        >
                          <span>{timeFormatted}</span>
                          {isUser && <CheckCheck className="w-3 h-3 text-emerald-100" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                placeholder="Ketik pesan Anda..."
                value={liveInput}
                onChange={(e) => setLiveInput(e.target.value)}
                className="flex-1 bg-slate-50 focus:bg-white px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 outline-none border border-slate-200 focus:border-emerald-600 transition-colors"
              />
              <button
                type="submit"
                disabled={!liveInput.trim() || isSendingLive}
                aria-label="Kirim pesan"
                className="w-10 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
