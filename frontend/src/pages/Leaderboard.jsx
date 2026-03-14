import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Leaf, Search, Info, Signal, AlertCircle } from 'lucide-react';
import PageContainer from '../components/PageContainer';
import { weatherService } from '../services/api';
import LoadingIndicator from '../components/LoadingIndicator';
import { indianCities } from '../data/indianCities';

const Leaderboard = () => {
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const getAQIStatus = (aqi) => {
        if (aqi <= 50) return { label: "Good", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
        if (aqi <= 100) return { label: "Moderate", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" };
        if (aqi <= 150) return { label: "Unhealthy for Sensitive", color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" };
        if (aqi <= 200) return { label: "Unhealthy", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" };
        if (aqi <= 300) return { label: "Very Unhealthy", color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" };
        return { label: "Hazardous", color: "text-red-600", bg: "bg-red-900/20", border: "border-red-900/30" };
    };

    const fetchLeaderboardData = useCallback(async () => {
        try {
            const data = await Promise.all(
                indianCities.map(async (city) => {
                    const aqiValue = await weatherService.getAQIByCity(city);
                    return {
                        name: city,
                        aqi: aqiValue || 0,
                        status: getAQIStatus(aqiValue || 0)
                    };
                })
            );

            const sorted = data
                .filter(city => city.aqi > 0)
                .sort((a, b) => b.aqi - a.aqi)
                .slice(0, 10);

            setCities(sorted);
            setLoading(false);
        } catch (error) {
            console.error("Leaderboard Fetch Error:", error);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLeaderboardData();
        const interval = setInterval(fetchLeaderboardData, 60000);
        return () => clearInterval(interval);
    }, [fetchLeaderboardData]);

    const filteredCities = cities.filter(city => 
        city.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && cities.length === 0) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <LoadingIndicator message="Fetching real-time atmospheric intelligence..." />
            </div>
        );
    }

    return (
        <PageContainer
            title="Top Pollution Hotspots in India"
            subtitle="Real-time ranking of Indian cities based on multidimensional AQI telemetry."
            actions={
                <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-2 shadow-lg shadow-emerald-500/5">
                    <Signal size={16} className="text-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Live API Sync Active</span>
                </div>
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="relative w-72 group">
                            <Search className="absolute left-4 top-2.5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search city..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-xl py-2 pl-12 pr-4 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/30 transition-all font-semibold"
                            />
                        </div>
                    </div>

                    <div className="glass-card overflow-hidden border-white/5">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/5 bg-white/2 overflow-hidden">
                                    <th className="px-8 py-5 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em]">Rank</th>
                                    <th className="px-8 py-5 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em]">City</th>
                                    <th className="px-8 py-5 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em]">AQI Value</th>
                                    <th className="px-8 py-5 text-slate-500 font-black uppercase text-[10px] tracking-[0.2em]">Pollution Level</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCities.map((city, index) => (
                                    <motion.tr
                                        key={city.name}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="border-b border-white/5 hover:bg-white/[0.03] transition-colors cursor-default group"
                                    >
                                        <td className="px-8 py-6">
                                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black border group-hover:scale-105 transition-transform ${index === 0 ? 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.15)]' :
                                                index === 1 ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                                                    index === 2 ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                                                        'bg-white/5 text-slate-600 border-white/5'
                                                }`}>
                                                #{index + 1}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div>
                                                <p className="text-white font-black text-lg tracking-tight group-hover:text-emerald-400 transition-colors uppercase">{city.name}</p>
                                                <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mt-0.5">Atmospheric Station: IN_{city.name.substring(0,3).toUpperCase()}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                                                    <div className="h-full bg-red-500 shadow-[0_0_10px_#ef4444]" style={{ width: `${Math.min((city.aqi / 400) * 100, 100)}%` }} />
                                                </div>
                                                <span className="text-white font-black text-base tracking-tighter">{city.aqi}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 font-black text-[9px] uppercase tracking-[0.2em]">
                                            <span className={`px-3 py-1.5 rounded-lg ${city.status.bg} border ${city.status.border} ${city.status.color} shadow-lg shadow-black/20`}>
                                                {city.status.label}
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    <div className="glass-card p-10 border-t-4 border-red-500 relative overflow-hidden group">
                        <Trophy className="absolute -top-6 -right-6 text-white/5 -rotate-12 group-hover:text-white/10 transition-colors" size={200} />
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-3 bg-red-500/10 text-red-500 rounded-2xl border border-red-500/20 shadow-lg shadow-red-500/5">
                                    <AlertCircle size={24} />
                                </div>
                                <h4 className="text-white font-black text-sm uppercase tracking-widest">Highest Contamination</h4>
                            </div>
                            <div className="space-y-1 mb-8">
                                <p className="text-5xl font-black text-white tracking-tighter uppercase leading-none">{cities[0]?.name || 'N/A'}</p>
                                <p className="text-red-500 font-bold text-lg tracking-tight italic">Current AQI: {cities[0]?.aqi || 0}</p>
                            </div>
                            <p className="text-slate-500 text-sm leading-relaxed mb-10 italic">
                                Critical atmospheric density detected. Respiratory safeguards are highly recommended for all residents in this area.
                            </p>
                            <div className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Auto-Refresh in</span>
                                <span className="text-emerald-400 font-black text-xs tabular-nums">60s</span>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-10 bg-black/40 border-white/5">
                        <div className="flex items-center gap-3 mb-8">
                            <Info className="text-emerald-400" size={20} />
                            <h4 className="text-white font-black text-sm uppercase tracking-tight">Pollution Classification</h4>
                        </div>
                        <div className="space-y-4">
                            {[
                                { label: 'Good', range: '0 - 50', color: 'bg-emerald-500' },
                                { label: 'Moderate', range: '51 - 100', color: 'bg-amber-500' },
                                { label: 'Unhealthy*', range: '101 - 200', color: 'bg-orange-500' },
                                { label: 'Very Unhealthy', range: '201 - 300', color: 'bg-purple-500' },
                                { label: 'Hazardous', range: '301+', color: 'bg-red-600' },
                            ].map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center pb-2 border-b border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${item.color}`} />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{item.label}</p>
                                    </div>
                                    <span className="text-[10px] font-bold text-white uppercase tracking-widest leading-none">{item.range}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 flex items-center gap-3 p-4 bg-red-500/5 border border-red-500/10 rounded-2xl">
                            <AlertCircle size={16} className="text-red-500/50" />
                            <p className="text-[10px] text-slate-500 italic leading-tight">Data provided by WAQI network. Last updated: <span className="text-white font-bold">{new Date().toLocaleTimeString()}</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
};

export default Leaderboard;
