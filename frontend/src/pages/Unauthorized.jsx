import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
    const navigate = useNavigate();

    return (
        <div className="h-screen w-screen flex items-center justify-center bg-[#020617] font-sans p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full glass-panel p-10 rounded-[2.5rem] border border-red-500/20 text-center relative overflow-hidden"
            >
                <div className="absolute inset-0 bg-red-500/5 pointer-events-none" />

                <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-red-500/10">
                    <ShieldAlert className="text-red-500" size={40} />
                </div>

                <h1 className="text-3xl font-black text-white mb-2 uppercase tracking-tight">Access Denied</h1>
                <p className="text-slate-400 text-sm font-medium mb-8 leading-relaxed">
                    Terminal authorization failed. Your current biometric profile does not have permission to access this node.
                </p>

                <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center justify-center gap-2 mx-auto px-6 py-3 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 rounded-2xl transition-all font-bold text-sm"
                >
                    <ArrowLeft size={18} />
                    Return to Safe Zone
                </button>
            </motion.div>
        </div>
    );
};

export default Unauthorized;
