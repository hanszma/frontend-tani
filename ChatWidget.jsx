import React, { useState } from 'react';
import { sendChatMessage } from '../utils/api';

const ChatWidget = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      text: "Halo! Selamat datang di TaniBersama. Silakan pilih topik chat di bawah ini untuk memulai percakapan dengan asisten virtual kami.",
      sender: 'bot',
      timestamp: '14:30'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [isTopicSelected, setIsTopicSelected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [typingText, setTypingText] = useState('');
  
  const topicOptions = [
    { key: 'produk', label: 'Produk' },
    { key: 'layanan', label: 'Layanan' },
    { key: 'cara_pemesanan', label: 'Cara Pemesanan' },
    { key: 'informasi', label: 'Informasi' },
    { key: 'bantuan', label: 'Bantuan' }
  ];

  // Pesan otomatis sesuai topik
  const topicAutoMessages = {
    produk: `Saya adalah asisten virtual produk pertanian. Saya akan membantu menjelaskan produk-produk pertanian yang tersedia di website ini, manfaat, cara penggunaan, dan memberikan rekomendasi produk sesuai kebutuhan Anda.`,
    layanan: `Saya adalah asisten virtual layanan pertanian. Saya akan membantu menjelaskan layanan yang tersedia di website ini, seperti konsultasi, pengiriman, pemasangan alat, dan bantuan teknis.`,
    cara_pemesanan: `Saya adalah asisten virtual pemesanan produk. Saya akan memandu Anda langkah demi langkah dalam melakukan pemesanan produk di website ini, mulai dari memilih produk, pembayaran, hingga pengiriman.`,
    informasi: `Saya adalah asisten virtual informasi pertanian. Saya akan memberikan pengetahuan umum seputar pertanian, tips budidaya, solusi hama/penyakit, dan berita pertanian.`,
    bantuan: `Saya adalah asisten virtual bantuan. Saya akan membantu menjawab pertanyaan umum, memberikan bantuan teknis penggunaan website, dan mengarahkan Anda ke customer service jika diperlukan.`
  };

  // Fungsi untuk memilih topik
  const handleSelectTopic = (topic) => {
    setSelectedTopic(topic);
    setIsTopicSelected(true);
    setChatMessages([
      {
        id: 1,
        text: topicAutoMessages[topic] || 'Topik tidak ditemukan.',
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Fungsi kirim pesan
  const handleSendMessage = async () => {
    if (!isTopicSelected || !selectedTopic || !chatInput.trim()) return;
    
    const newMessage = {
      id: Date.now(),
      text: chatInput,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    
    setChatMessages(prev => [...prev, newMessage]);
    setChatInput('');
    setIsLoading(true);

    try {
      // Siapkan riwayat chat untuk dikirim ke backend
      const messagesForApi = [...chatMessages, newMessage].map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      }));

      console.log('Mengirim pesan ke API:', {
        topic: selectedTopic,
        messages: messagesForApi,
        timestamp: new Date().toISOString()
      });

      // Coba kirim ke backend terlebih dahulu
      const response = await sendChatMessage(selectedTopic, messagesForApi);
      
      console.log('Response dari API:', response);
      
      if (response.success && response.response) {
        // Efek live typing
        showTypingEffect(response.response);
      } else {
        // Tidak ada fallback auto response, hanya tampilkan error di console
        console.error('API tidak memberikan respons yang valid:', {
          response: response,
          expectedFormat: { success: true, response: 'string' },
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error saat mengirim pesan ke API:', {
        error: {
          message: error.message,
          stack: error.stack,
          name: error.name
        },
        requestData: {
          topic: selectedTopic,
          messages: [...chatMessages, newMessage].map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
          }))
        },
        timestamp: new Date().toISOString(),
        fallbackUsed: false
      });
      // Tidak ada fallback auto response
    } finally {
      setIsLoading(false);
    }
  };

  // Fungsi efek mengetik satu per satu
  const showTypingEffect = (fullText) => {
    setTypingText('');
    let i = 0;
    const interval = setInterval(() => {
      setTypingText((prev) => prev + fullText[i]);
      i++;
      if (i >= fullText.length) {
        clearInterval(interval);
        // Setelah selesai mengetik, masukkan ke chatMessages
        setTimeout(() => {
          setChatMessages(prev => [...prev, {
            id: Date.now() + 1,
            text: fullText,
            sender: 'bot',
            timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          }]);
          setTypingText('');
        }, 400); // jeda sebentar setelah selesai
      }
    }, 25); // kecepatan efek (ms per huruf)
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isChatOpen && (
        <div className="bg-white rounded-2xl shadow-2xl w-96 h-[600px] mb-4 flex flex-col overflow-hidden border">
          {/* Chat Header */}
          <div className="bg-[#328E6E] text-white p-5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border-2 border-[#67AE6E]">
                <svg className="w-6 h-6 text-[#328E6E]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-lg">Asisten Virtual</p>
                <p className="text-xs text-[#90C67C]">TaniBersama Chatbot</p>
              </div>
            </div>
            <button 
              onClick={() => setIsChatOpen(false)}
              className="text-white hover:bg-[#67AE6E] rounded-full p-1"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Chat Messages atau Pilihan Topik */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {!isTopicSelected ? (
              <div>
                <p className="mb-4 text-gray-700 text-sm">Silakan pilih topik chat:</p>
                <div className="flex flex-col gap-2">
                  {topicOptions.map(opt => (
                    <button
                      key={opt.key}
                      onClick={() => handleSelectTopic(opt.key)}
                      className="w-full bg-[#E1EEBC] hover:bg-[#90C67C] text-[#328E6E] font-semibold py-2 rounded-lg transition-colors"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {chatMessages.map((message) => (
                  <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-4 py-2 rounded-2xl ${
                      message.sender === 'user' 
                        ? 'bg-[#328E6E] text-white' 
                        : 'bg-[#E1EEBC] text-[#328E6E] border border-[#90C67C]'
                    }`}>
                      <div className="text-sm">
                        {message.text}
                      </div>
                      <p className={`text-xs mt-1 ${
                        message.sender === 'user' ? 'text-[#90C67C]' : 'text-[#67AE6E]'
                      }`}>
                        {message.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
                {/* Efek mengetik */}
                {typingText && (
                  <div className="flex justify-start">
                    <div className="bg-[#E1EEBC] text-[#328E6E] border border-[#90C67C] px-4 py-2 rounded-2xl">
                      <div className="text-sm">{typingText}<span className="animate-pulse">|</span></div>
                      <p className="text-xs mt-1 text-[#67AE6E]">{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                )}
                {isLoading && !typingText && (
                  <div className="flex justify-start">
                    <div className="bg-[#E1EEBC] text-[#328E6E] border border-[#90C67C] px-4 py-2 rounded-2xl">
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

          {/* Chat Input */}
          <div className="p-5 border-t">
            {isTopicSelected && (
              <div className="mb-3 flex justify-end">
                <button
                  onClick={() => {
                    setSelectedTopic(null);
                    setIsTopicSelected(false);
                    setChatMessages([
                      {
                        id: 1,
                        text: "Halo! Selamat datang di TaniBersama. Silakan pilih topik chat di bawah ini untuk memulai percakapan dengan asisten virtual kami.",
                        sender: 'bot',
                        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                      }
                    ]);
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
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                placeholder={isTopicSelected ? "Ketik pesan Anda..." : "Pilih topik terlebih dahulu"}
                className="flex-1 border border-gray-300 rounded-full px-5 py-3 text-base focus:outline-none focus:border-[#328E6E]"
                disabled={!isTopicSelected || isLoading}
              />
              <button
                onClick={handleSendMessage}
                className={`bg-[#328E6E] text-white p-3 rounded-full hover:bg-[#67AE6E] transition-colors ${(!isTopicSelected || isLoading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={!isTopicSelected || isLoading}
              >
                {isLoading ? (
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
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="bg-[#328E6E] text-white w-16 h-16 rounded-full shadow-lg hover:bg-[#67AE6E] transition-all transform hover:scale-110 flex items-center justify-center"
          aria-label="Buka Chatbot"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default ChatWidget; 