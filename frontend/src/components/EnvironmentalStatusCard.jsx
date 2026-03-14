import React, { useEffect, useState } from 'react';
import { motion, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { Activity, Thermometer, Droplets, Wind, Cloud, MapPin, Loader2 } from 'lucide-react';

const AQI_LEVELS = [
    { min: 0, max: 50, label: 'Good', color: '#10b981', bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
    { min: 51, max: 100, label: 'Moderate', color: '#f59e0b', bg: 'bg-amber-500/10', text: 'text-amber-400' },
    { min: 101, max: 150, label: 'Unhealthy for Sensitive', color: '#f97316', bg: 'bg-orange-500/10', text: 'text-orange-400' },
    { min: 151, max: 200, label: 'Unhealthy', color: '#ef4444', bg: 'bg-red-500/10', text: 'text-red-400' },
    { min: 201, max: 300, label: 'Very Unhealthy', color: '#8b5cf6', bg: 'bg-purple-500/10', text: 'text-purple-400' },
    { min: 301, max: 500, label: 'Hazardous', color: '#7f1d1d', bg: 'bg-red-900/20', text: 'text-red-600' }
];

const EnvironmentalStatusCard = ({ data, loading }) => {
    const [currentAqi, setCurrentAqi] = useState(0);

    // Get level based on AQI
    const getLevel = (aqi) => {
        return AQI_LEVELS.find(l => aqi <= l.max) || AQI_LEVELS[AQI_LEVELS.length - 1];
    };

    const level = getLevel(data?.aqi || 0);

    // Number counter animation logic
    useEffect(() => {
        if (data?.aqi) {
            setCurrentAqi(data.aqi);
        }
    }, [data?.aqi]);

    const springAqi = useSpring(0, { stiffness: 50, damping: 20 });
    useEffect(() => {
        springAqi.set(data?.aqi || 0);
    }, [data?.aqi, springAqi]);

    const [displayAqi, setDisplayAqi] = useState(0);
    useEffect(() => {
        return springAqi.onChange(v => setDisplayAqi(Math.round(v)));
    }, [springAqi]);

    if (loading && !data) {
        return (
            <div className="w-full h-96 relative overflow-hidden rounded-3xl border border-white/5 bg-slate-900/50 backdrop-blur-3xl p-8 flex flex-col justify-center items-center gap-4">
                <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Loading environmental intelligence...</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/40 backdrop-blur-3xl shadow-2xl"
        >
            {/* Background Gradient Glow */}
            <div 
                className="absolute top-0 right-0 w-1/2 h-1/2 opacity-20 blur-[120px] rounded-full pointer-events-none transition-colors duration-1000"
                style={{ backgroundColor: level.color }}
            />

            <div className="p-8 relative z-10">
                {/* Header */}
                <div className="flex justify-between items-start mb-10">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                            <MapPin size={14} className="text-emerald-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">
                                {data?.timestamp ? `Live Intelligence Asset — ${new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Real-time Environmental Monitoring'}
                            </span>
                        </div>
                        <h2 className="text-2xl font-black text-white tracking-tight">{data?.city || 'Chennai'} Intelligence</h2>
                    </div>
                    <div className={`px-4 py-2 rounded-xl ${level.bg} ${level.text} border border-white/5 backdrop-blur-md`}>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: level.color }} />
                            <span className="text-[10px] font-black uppercase tracking-widest">{level.label}</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left: AQI Panel */}
                    <div className="space-y-8">
                        <div className="relative">
                            <div className="flex items-baseline gap-2">
                                <motion.h1 
                                    className="text-[120px] font-black leading-none tracking-tighter text-white"
                                    layout
                                >
                                    {displayAqi}
                                </motion.h1>
                                <span className="text-slate-400 font-bold uppercase tracking-widest text-sm">AQI</span>
                            </div>
                            
                            {/* AQI Horizontal Scale */}
                            <div className="mt-8 space-y-3">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Scale Indicator</span>
                                    <span className="text-[10px] font-bold text-slate-400 capitalize">{level.label}</span>
                                </div>
                                <div className="h-3 w-full bg-white/5 rounded-full relative overflow-hidden p-[2px]">
                                    <div className="absolute inset-0 flex">
                                        {AQI_LEVELS.map((l, i) => (
                                            <div key={i} className="h-full flex-1 border-r border-black/20 last:border-0" style={{ backgroundColor: l.color, opacity: 0.3 }} />
                                        ))}
                                    </div>
                                    <motion.div 
                                        className="h-full rounded-full relative z-10 shadow-[0_0_15px_rgba(255,255,255,0.3)] bg-white"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min((data?.aqi || 0) / 400 * 100, 100)}%` }}
                                        transition={{ type: 'spring', stiffness: 50, damping: 20 }}
                                    />
                                </div>
                                <div className="flex justify-between text-[8px] font-black text-slate-600 uppercase tracking-tighter">
                                    <span>0</span>
                                    <span>50</span>
                                    <span>100</span>
                                    <span>150</span>
                                    <span>200</span>
                                    <span>300</span>
                                    <span>500</span>
                                </div>
                            </div>
                        </div>

                        {/* Major Pollutants */}
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: 'PM2.5', value: data?.pm25 || 0, unit: 'μg/m³', icon: Activity },
                                { label: 'PM10', value: data?.pm10 || 0, unit: 'μg/m³', icon: Cloud }
                            ].map((item, idx) => (
                                <div key={idx} className="p-5 rounded-2xl bg-white/5 border border-white/5 group hover:border-white/10 transition-colors">
                                    <div className="flex justify-between items-center mb-4">
                                        <item.icon size={16} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</span>
                                    </div>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-2xl font-black text-white">{item.value}</span>
                                        <span className="text-[8px] font-bold text-slate-500 uppercase">{item.unit}</span>
                                    </div>
                                    <div className="mt-3 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div 
                                            className="h-full bg-emerald-500"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${Math.min(item.value / (item.label === 'PM2.5' ? 100 : 200) * 100, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Weather & Metrics */}
                    <div className="flex flex-col justify-between py-4">
                        <div className="grid grid-cols-1 gap-4">
                            {[
                                { label: 'Ambient Temperature', value: data?.temperature || 0, unit: '°C', icon: Thermometer, color: 'text-orange-400', bg: 'bg-orange-500/10' },
                                { label: 'Relative Humidity', value: data?.humidity || 0, unit: '%', icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                                { label: 'Wind Velocity', value: data?.windSpeed || 0, unit: 'km/h', icon: Wind, color: 'text-emerald-400', bg: 'bg-emerald-500/10' }
                            ].map((item, idx) => (
                                <motion.div 
                                    key={idx}
                                    whileHover={{ x: 5 }}
                                    className="flex items-center justify-between p-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/[0.07] transition-all cursor-default"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl ${item.bg} ${item.color}`}>
                                            <item.icon size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{item.label}</p>
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-xl font-black text-white">{item.value}</span>
                                                <span className="text-[10px] font-bold text-slate-400">{item.unit}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="opacity-10">
                                        <item.icon size={48} />
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <div className="mt-8 p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-4 overflow-hidden relative">
                            <Sparkles className="absolute -right-4 -bottom-4 text-emerald-500/10 w-24 h-24 rotate-12" />
                            <div className="p-3 bg-emerald-500 rounded-xl shadow-lg shadow-emerald-500/20">
                                <Activity size={20} className="text-black" />
                            </div>
                            <div className="relative z-10">
                                <p className="text-emerald-400 font-black text-[10px] uppercase tracking-widest mb-1">Environmental Status</p>
                                <p className="text-white font-bold text-sm">Atmospheric conditions are {level.label.toLowerCase() === 'good' ? 'optimal' : 'moderated'} for outdoor activities.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const Sparkles = ({ className, size = 20 }) => (
    <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
        <path d="m5 3 1 1"/><path d="m5 21 1-1"/><path d="m21 3-1 1"/><path d="m21 21-1-1"/>
    </svg>
);

export default EnvironmentalStatusCard;
