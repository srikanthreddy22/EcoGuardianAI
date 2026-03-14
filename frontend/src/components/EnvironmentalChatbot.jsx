import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';
import { chatbotService } from '../services/api';
import { useSearch } from '../context/SearchContext';

const EnvironmentalChatbot = () => {
    const { searchResult } = useSearch();
    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, type: 'bot', text: "Hello! I'm EcoBot 🌍. I can help you understand air quality, weather conditions, and environmental safety. How can I help you today?" }
    ]);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const quickSuggestions = [
        { label: "Check AQI", prompt: "What is the current AQI and air quality status?" },
        { label: "Health advice", prompt: "What health precautions should I take based on the current air quality?" },
        { label: "Weather info", prompt: "Give me a brief weather report and its environmental impact." },
        { label: "Green travel", prompt: "How can I travel more sustainably in the current conditions?" }
    ];

    const handleSend = async (text = null) => {
        const messageText = text || inputValue;
        if (!messageText.trim()) return;

        const userMsg = { id: Date.now(), type: 'user', text: messageText };
        setMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsTyping(true);

        try {
            // Pass real-time city data from SearchContext to AI
            const response = await chatbotService.sendMessage(messageText, searchResult);

            // Artificial delay for realism
            setTimeout(() => {
                const botMsg = { id: Date.now() + 1, type: 'bot', text: response.reply };
                setMessages(prev => [...prev, botMsg]);
                setIsTyping(false);
            }, 800);
        } catch (error) {
            console.error("Chatbot Request Error:", error);
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    type: 'bot',
                    text: "EcoBot is currently unavailable. Please try again later!"
                }]);
                setIsTyping(false);
            }, 500);
        }
    };

    return (
        <div className="fixed bottom-8 right-8 z-[1000]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="mb-4 w-96 h-[550px] glass-panel border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl bg-slate-900/90"
                    >
                        {/* Header */}
                        <div className="p-5 border-b border-white/5 bg-emerald-500/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-emerald-500 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.4)]">
                                    <Bot size={20} className="text-white" />
                                </div>
                                <div>
                                    <h4 className="text-white font-black text-sm uppercase tracking-tight leading-none">Eco Bot</h4>
                                    <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mt-1 flex items-center gap-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Interfacing Online
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div
                            ref={scrollRef}
                            className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar"
                        >
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${msg.type === 'user'
                                        ? 'bg-emerald-500 text-black font-semibold rounded-tr-none shadow-lg shadow-emerald-500/10'
                                        : 'bg-white/5 text-slate-200 border border-white/5 rounded-tl-none'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white/5 text-slate-400 border border-white/5 rounded-2xl rounded-tl-none p-4 flex items-center gap-2">
                                        <div className="flex gap-1">
                                            <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce" />
                                            <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce [animation-delay:0.2s]" />
                                            <div className="w-1.5 h-1.5 bg-emerald-500/50 rounded-full animate-bounce [animation-delay:0.4s]" />
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Eco Bot is thinking...</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Quick Suggestions */}
                        <div className="px-5 py-2 flex gap-2 overflow-x-auto no-scrollbar">
                            {quickSuggestions.map((suggestion, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSend(suggestion.prompt)}
                                    className="whitespace-nowrap px-3 py-1.5 bg-white/5 border border-white/5 rounded-full text-[10px] font-bold text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all"
                                >
                                    {suggestion.label}
                                </button>
                            ))}
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-white/5 bg-black/20">
                            <div className="relative flex items-center gap-2">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Ask about air quality..."
                                    className="w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-4 pr-12 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-600"
                                />
                                <button
                                    onClick={() => handleSend()}
                                    className="absolute right-2 p-2 bg-emerald-500 text-black rounded-xl hover:scale-105 transition-transform shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:hover:scale-100"
                                    disabled={!inputValue.trim() || isTyping}
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 ${isOpen
                    ? 'bg-slate-800 text-slate-400 border border-white/10 rotate-90'
                    : 'bg-green-500 hover:bg-green-600 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                    }`}
            >
                {isOpen ? <X size={28} /> : <Bot size={28} />}
            </motion.button>
        </div>
    );
};

export default EnvironmentalChatbot;
