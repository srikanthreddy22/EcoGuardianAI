import React from 'react';
import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';

const LoadingIndicator = ({ message = "Loading data..." }) => {
    return (
        <div className="flex flex-col items-center justify-center gap-6 p-10">
            <div className="relative">
                {/* Outer Glowing Ring */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                    className="w-20 h-20 border-2 border-emerald-500/10 border-t-emerald-500 rounded-full"
                />

                {/* Inner Rotating Leaf */}
                <motion.div
                    animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="absolute inset-0 flex items-center justify-center text-emerald-500"
                >
                    <Leaf size={32} />
                </motion.div>

                {/* Pulse Effect */}
                <motion.div
                    animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0, 0.2] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="absolute inset-0 bg-emerald-500/20 rounded-full blur-xl"
                />
            </div>

            <div className="text-center">
                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-1">{message}</p>
                <div className="flex gap-1 justify-center">
                    {[0, 1, 2].map(i => (
                        <motion.div
                            key={i}
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                            className="w-1 h-1 bg-emerald-500 rounded-full"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LoadingIndicator;
