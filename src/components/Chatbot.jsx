import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";

const TOPICS = [
  { value: 'produk', label: 'Produk' },
  { value: 'layanan', label: 'Layanan' },
  { value: 'cara_pemesanan', label: 'Cara Pemesanan' },
  { value: 'informasi', label: 'Informasi' },
  { value: 'bantuan', label: 'Bantuan' }
];

const topicAutoMessages = {
  produk: `Halo! Saya adalah asisten virtual produk. Saya siap membantu Anda menemukan informasi tentang produk pertanian, manfaat, cara penggunaan, serta memberikan rekomendasi sesuai kebutuhan Anda.`,
  layanan: `Halo! Saya adalah asisten virtual layanan. Saya di sini untuk membantu Anda menemukan informasi seputar cara berbelanja, akun pengguna, pengiriman, pembayaran, pengembalian barang, hingga panduan produk dan artikel edukatif.`,
  cara_pemesanan: `Halo! Saya adalah asisten virtual layanan pemesanan. Saya akan memandu Anda langkah demi langkah dalam melakukan pemesanan produk, mulai dari memilih produk, proses pembayaran, hingga pengiriman ke alamat Anda.`,
  informasi: `Halo! Saya adalah asisten virtual informasi. Saya siap memberikan pengetahuan seputar pertanian, tips budidaya, solusi hama dan penyakit, serta berita terbaru di dunia pertanian.`,
  bantuan: `Halo! Saya adalah asisten virtual bantuan. Saya siap membantu menjawab pertanyaan umum, memberikan bantuan teknis penggunaan website, dan mengarahkan Anda ke customer service jika diperlukan.`
};

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (open && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !topic) return;
    const userMsg = { from: "user", text: input, timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) };
    setMessages((msgs) => [...msgs, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await axios.post(`${BACKEND_URL}/api/chat`, {
        topic,
        messages: [
          {
            role: "user",
            content: input,
          },
        ],
      });
      if (res.data?.response) {
        setMessages((msgs) => [
          ...msgs,
          { from: "bot", text: res.data.response, timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) },
        ]);
      } else {
        setMessages((msgs) => [
          ...msgs,
          { from: "bot", text: "Maaf, terjadi kesalahan. Silakan coba lagi.", timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) },
        ]);
      }
    } catch {
      setMessages((msgs) => [
        ...msgs,
        { from: "bot", text: "Maaf, server sedang bermasalah. Silakan coba lagi nanti.", timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTopic = (val) => {
    setTopic(val);
    const label = TOPICS.find((t) => t.value === val)?.label || val;
    const autoMsg = topicAutoMessages[val] || '';
    setMessages([
      { from: "bot", text: `**Topik dipilih: ${label}.**\n\n${autoMsg}`, timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) },
    ]);
  };

  // Reset saat tutup
  const handleClose = () => {
    setOpen(false);
    setTopic("");
    setMessages([]);
    setInput("");
    setLoading(false);
  };

  return (
    <div className={open ? "fixed bottom-0 right-6 z-50" : "fixed bottom-6 right-6 z-50"}>
      {/* Tombol buka chat */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="bg-[#328E6E] text-white w-16 h-16 rounded-full shadow-lg hover:bg-[#67AE6E] transition-all transform hover:scale-110 flex items-center justify-center focus:outline-none"
          aria-label="Buka Chatbot"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </button>
      )}
      {/* Jendela chat */}
      {open && (
        <div className="bg-white rounded-2xl shadow-2xl w-96 h-[600px] flex flex-col overflow-hidden border">
          {/* Header */}
          <div className="bg-[#328E6E] text-white p-5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border-2 border-[#67AE6E]">
                <svg className="w-6 h-6 text-[#328E6E]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-lg">Asisten Virtual</p>
                <p className="text-xs text-[#67AE6E]">TaniBersama Chatbot</p>
              </div>
            </div>
            <button 
              onClick={handleClose}
              className="text-white hover:bg-[#67AE6E] rounded-full p-1"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {/* Area pesan/topik */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {!topic ? (
              <div>
                <p className="mb-4 text-gray-700 text-sm">Silakan pilih topik chat:</p>
                <div className="flex flex-col gap-2">
                  {TOPICS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleSelectTopic(opt.value)}
                      className="w-full bg-[#E1EEBC] hover:bg-[#67AE6E] text-[#328E6E] font-semibold py-2 rounded-lg transition-colors"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((message, idx) => (
                  <div key={idx} className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-4 py-2 rounded-2xl ${
                      message.from === 'user' 
                        ? 'bg-[#328E6E] text-white' 
                        : 'bg-[#E1EEBC] text-[#328E6E] border border-[#67AE6E]'
                    }`}>
                      <div className="text-sm">
                        {message.from === 'bot' ? (
                          <ReactMarkdown>{message.text}</ReactMarkdown>
                        ) : (
                          message.text
                        )}
                      </div>
                      <p className={`text-xs mt-1 ${
                        message.from === 'user' ? 'text-[#67AE6E]' : 'text-[#328E6E]'
                      }`}>
                        {message.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-[#E1EEBC] text-[#328E6E] border border-[#67AE6E] px-4 py-2 rounded-2xl">
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#328E6E]"></div>
                        <span className="text-sm">Mengetik...</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          {/* Input chat */}
          <div className="p-5 border-t">
            {topic && (
              <div className="mb-3 flex justify-end">
                <button
                  onClick={() => {
                    setTopic("");
                    setMessages([]);
                  }}
                  className="text-[#328E6E] border border-[#67AE6E] px-4 py-1 rounded-full text-sm font-semibold hover:bg-[#E1EEBC] transition-colors"
                >
                  Ganti Topik
                </button>
              </div>
            )}
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !loading && handleSend(e)}
                placeholder={topic ? "Ketik pesan Anda..." : "Pilih topik terlebih dahulu"}
                className="flex-1 border border-gray-300 rounded-full px-5 py-3 text-base focus:outline-none focus:border-[#328E6E]"
                disabled={!topic || loading}
              />
              <button
                onClick={handleSend}
                className={`bg-[#328E6E] text-white p-3 rounded-full hover:bg-[#67AE6E] transition-colors ${(!topic || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={!topic || loading}
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 