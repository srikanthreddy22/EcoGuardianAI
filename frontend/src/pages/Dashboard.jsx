import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, Thermometer, Droplets, Activity, Zap, TrendingUp, AlertCircle, AlertTriangle, Sparkles, Loader2, MapPin } from 'lucide-react';
import ChartPanel from '../components/ChartPanel';
import PageContainer from '../components/PageContainer';
import { environmentService } from '../services/api';
import { useSearch } from '../context/SearchContext';
import EnvironmentalStatusCard from '../components/EnvironmentalStatusCard';

const Dashboard = () => {
    const { searchResult, loading: searchLoading, locationLoading, error: searchError, detectLocation } = useSearch();
    const [currentData, setCurrentData] = useState(null);
    const [history, setHistory] = useState([]);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        // Trigger location detection on load (Requirement 11)
        detectLocation();
    }, []); // Only on mount

    // Updated fetchData to handle current state
    useEffect(() => {
        const fetchData = async () => {
            if (locationLoading) return; // Wait for location
            
            setIsRefreshing(true);
            try {
                // Fetch data for the current active city or coordinates
                // Use coordinates if available in searchResult for maximum precision
                const params = searchResult ? 
                    { city: searchResult.city, lat: searchResult.coords?.lat, lon: searchResult.coords?.lng } : 
                    { city: 'Chennai' }; // Fallback

                const data = await environmentService.getCurrentData(params);
                setCurrentData(data);
                
                setHistory(prev => {
                    const newPoint = {
                        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        aqi: data.aqi,
                        temp: data.temperature,
                        humidity: data.humidity
                    };
                    return [...prev.slice(-20), newPoint];
                });

            } catch (err) {
                console.error('Data Sync Error:', err);
            } finally {
                setIsRefreshing(false);
            }
        };

        // Call immediately (Requirement Fix: Don't wait 60s for the first poll)
        fetchData(); 

        const interval = setInterval(fetchData, 60000);
        return () => clearInterval(interval);
    }, [searchResult?.city, locationLoading, searchResult?.coords?.lat]);

    // Combine loading states
    const isLoading = searchLoading || locationLoading || (!searchResult && !currentData);
    const displayData = searchResult || currentData;

    return (
        <PageContainer
            title={displayData?.city ? `Environmental Intelligence — ${displayData.city}${displayData.district ? `, ${displayData.district}` : ''}` : "Eco-Guardian — Dashboard"}
            subtitle={displayData?.city ? `Real-time atmospheric diagnostics for ${displayData.city}${displayData.district ? `, ${displayData.district}` : ''}.` : "Atmospheric monitoring and AI-driven environmental predictive analytics."}
            actions={
                <div className="flex items-center gap-4">
                    {displayData?.timestamp && (
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest hidden sm:block">
                            Last Intel: {new Date(displayData.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </div>
                    )}
                    {locationLoading && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                            <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Detecting your location...</span>
                        </div>
                    )}
                    {isRefreshing && !locationLoading && <div className="text-[10px] font-black text-emerald-500 animate-pulse uppercase tracking-[0.2em]">Syncing Live Matrix...</div>}
                    <button 
                        onClick={() => detectLocation()}
                        className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-all hover:bg-white/10"
                        title="Refresh Location"
                    >
                        <MapPin size={18} />
                    </button>
                </div>
            }
        >

            <div className="space-y-10 relative">
                {/* Premium Intelligence Card */}
                <div className="w-full">
                    <EnvironmentalStatusCard data={searchResult || currentData} loading={isLoading} />
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    <div className="xl:col-span-8">
                        <ChartPanel
                            title="Pollution Trajectory"
                            subtitle="Historical sensor data and atmospheric monitoring trends."
                            data={history}
                            dataKey="aqi"
                            color="#10b981"
                            height={350}
                        />
                    </div>
                    <div className="xl:col-span-4 flex flex-col gap-8">
                        <div className="glass-card p-8 flex-1 flex flex-col justify-between overflow-hidden relative group">
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg group-hover:scale-110 transition-transform">
                                        <AlertCircle size={20} />
                                    </div>
                                    <h4 className="text-white font-black tracking-tight uppercase">Environmental Shield</h4>
                                </div>
                                <p className="text-slate-400 text-sm leading-relaxed mb-6 font-medium">
                                    Detected <span className="text-white font-bold">Atmospheric Stagnation</span> in Sector 12. Air flow is currently 15% below seasonal average.
                                </p>
                            </div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Confidence Score</span>
                                    <span className="text-emerald-400 font-black text-sm">92%</span>
                                </div>
                                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '92%' }}
                                        className="h-full bg-emerald-500 shadow-[0_0_10px_#10b981]"
                                    />
                                </div>
                            </div>
                            <Activity className="absolute -right-10 -bottom-10 text-white/5 rotate-12 group-hover:scale-110 transition-transform" size={200} />
                        </div>

                        <div className="glass-card p-8 flex-1 bg-gradient-to-br from-indigo-500/10 to-transparent border-indigo-500/20">
                            <h4 className="text-white font-black tracking-tight mb-4 uppercase text-sm">Satellite Diagnostics</h4>
                            <div className="space-y-4">
                                {[
                                    { label: 'Cloud Coverage', val: '12%', status: 'Clear' },
                                    { label: 'Wind Velocity', val: (searchResult || currentData) ? `${(searchResult || currentData).windSpeed} km/h` : '8.4 km/h', status: 'Stable' },
                                    { label: 'Solar Index', val: '04 UV', status: 'Moderate' },
                                ].map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</p>
                                            <p className="text-white font-black text-lg tracking-tight">{item.val}</p>
                                        </div>
                                        <span className="text-[10px] px-2 py-0.5 bg-white/5 rounded-md text-emerald-400 font-black uppercase tracking-tighter border border-emerald-500/10">{item.status}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
};

export default Dashboard;
