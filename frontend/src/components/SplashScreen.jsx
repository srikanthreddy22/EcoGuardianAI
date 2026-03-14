import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion } from 'framer-motion';
import EarthGlobe from './EarthGlobe';

const SplashScreen = () => {
    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className="fixed inset-0 z-[9999] bg-[#020617] flex flex-col items-center justify-center overflow-hidden"
        >
            {/* Background Space Depth */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#064e3b]/10 via-[#020617] to-[#010409]" />

            {/* 3D Scene */}
            <div className="w-full h-[65vh] relative z-10">
                <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
                    <EarthGlobe />
                </Canvas>
            </div>

            {/* Text Overlay */}
            <div className="relative z-20 text-center space-y-4 -mt-16">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 1.2, ease: "easeOut" }}
                >
                    <h1 className="text-6xl md:text-7xl font-black tracking-[0.2em] uppercase mb-2 bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(45,212,191,0.2)]">
                        ECOGUARDIAN <span className="text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">AI</span>
                    </h1>
                    <p className="text-emerald-400/80 font-black tracking-[0.4em] text-[10px] md:text-xs uppercase px-4 max-w-lg mx-auto leading-relaxed">
                        Intelligent Environmental Monitoring System
                    </p>
                </motion.div>

                {/* Ambient Loading Indicator */}
                <div className="relative pt-8">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '280px' }}
                        transition={{ delay: 0.8, duration: 2.8, ease: "easeInOut" }}
                        className="h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent mx-auto relative overflow-hidden"
                    >
                        <motion.div
                            animate={{ x: ['-100%', '100%'] }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                            className="absolute inset-0 w-1/3 h-full bg-gradient-to-r from-transparent via-white to-transparent"
                        />
                    </motion.div>
                </div>
            </div>

            {/* Cinematic Vignette */}
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_200px_rgba(0,0,0,0.95)]" />
        </motion.div>
    );
};

export default SplashScreen;
