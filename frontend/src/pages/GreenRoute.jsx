import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ShieldCheck, Activity, Target, Zap, ExternalLink, AlertTriangle, Wind, Info, Cloud, Thermometer, Droplets, Navigation } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { routingService } from '../services/api';
import PageContainer from '../components/PageContainer';
import LoadingIndicator from '../components/LoadingIndicator';

// Fix for default marker icons in Leaflet with Vite
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import markerRetina from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconRetinaUrl: markerRetina,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;

const WeatherIcon = (iconCode) => {
    return L.divIcon({
        html: `<div class="bg-white/90 backdrop-blur-sm p-1.5 rounded-full border-2 border-blue-400/50 shadow-lg flex items-center justify-center overflow-hidden">
                <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" class="w-8 h-8 object-contain" />
              </div>`,
        className: '',
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });
};

const getAqiColor = (aqi) => {
    if (aqi <= 50) return '#10b981'; // Green
    if (aqi <= 100) return '#f59e0b'; // Yellow
    if (aqi <= 150) return '#f97316'; // Orange
    return '#ef4444'; // Red
};

const getRouteColor = (type) => {
    switch (type) {
        case 'Fastest': return '#3b82f6'; // Blue
        case 'Shortest': return '#a855f7'; // Purple
        case 'Green Route': return '#10b981'; // Green
        default: return '#64748b'; // Slate
    }
};

// Component to handle map bounds and resizing
const MapController = ({ bounds }) => {
    const map = useMap();
    useEffect(() => {
        if (bounds) {
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [bounds, map]);
    return null;
};

const GreenRoute = () => {
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');
    const [routing, setRouting] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [routeData, setRouteData] = useState(null);
    const [error, setError] = useState(null);
    const [mapBounds, setMapBounds] = useState(null);
    const [startCoords, setStartCoords] = useState(null);
    const [endCoords, setEndCoords] = useState(null);
    const [selectedRouteId, setSelectedRouteId] = useState(null);

    const handleRoute = async (e) => {
        e.preventDefault();
        if (!start || !end) return;
        setRouting(true);
        setError(null);
        setRouteData(null);
        setMapBounds(null);

        try {
            const data = await routingService.findRoute(start, end);
            setRouteData(data);

            if (data.healthiest && data.healthiest.geometry) {
                const coords = data.healthiest.geometry.coordinates.map(c => [c[1], c[0]]);
                setMapBounds(coords);
                setStartCoords(coords[0]);
                setEndCoords(coords[coords.length - 1]);
            }
            setSelectedRouteId(data.healthiest.id);
            setShowResults(true);
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Failed to find route. Access denied or API error.");
        } finally {
            setRouting(false);
        }
    };

    const openGoogleMaps = (route) => {
        const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(start)}&destination=${encodeURIComponent(end)}&travelmode=driving`;
        window.open(url, '_blank');
    };

    return (
        <PageContainer
            title="Route Intelligence"
            subtitle="Smart environmental navigation with weather and pollution synchronization."
            actions={
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-3 px-4 py-1.5 glass-panel rounded-xl border border-white/5">
                        <span className="text-[10px] font-black text-slate-500 uppercase">Exposure Index:</span>
                        {[
                            { c: 'bg-emerald-500', l: 'Good' },
                            { c: 'bg-amber-500', l: 'Fair' },
                            { c: 'bg-orange-500', l: 'Poor' },
                            { c: 'bg-red-500', l: 'Risk' }
                        ].map(i => (
                            <div key={i.l} className="flex items-center gap-1.5">
                                <div className={`w-2 h-2 rounded-full ${i.c}`} />
                                <span className="text-[9px] font-bold text-slate-300 uppercase">{i.l}</span>
                            </div>
                        ))}
                    </div>
                    <div className="px-5 py-2 glass-panel rounded-2xl flex items-center gap-2 border border-emerald-500/20 bg-emerald-500/5">
                        <Activity size={16} className="text-emerald-400" />
                        <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest leading-none">Global Eco-Grid Live</span>
                    </div>
                </div>
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                <div className="space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card p-10 space-y-8 relative overflow-hidden"
                    >
                        <div className="relative z-10 space-y-6">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">Atmospheric Origin</label>
                                <div className="relative group">
                                    <input
                                        type="text"
                                        value={start}
                                        onChange={(e) => setStart(e.target.value)}
                                        placeholder="Enter origin location..."
                                        className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-sm text-slate-100 focus:border-emerald-500/40 transition-all font-semibold outline-none"
                                    />
                                    <MapPin className="absolute left-5 top-4 text-emerald-500/40 group-focus-within:text-emerald-400 transition-colors" size={24} />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em]">Destination Vector</label>
                                <div className="relative group">
                                    <input
                                        type="text"
                                        value={end}
                                        onChange={(e) => setEnd(e.target.value)}
                                        placeholder="Enter target location..."
                                        className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-sm text-slate-100 focus:border-blue-500/40 transition-all font-semibold outline-none"
                                    />
                                    <Target className="absolute left-5 top-4 text-blue-500/40 group-focus-within:text-blue-400 transition-colors" size={24} />
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-xs font-bold animate-in">
                                    <AlertTriangle size={16} />
                                    {error}
                                </div>
                            )}

                            <button
                                onClick={handleRoute}
                                disabled={routing || !start || !end}
                                className="w-full py-4.5 bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 disabled:opacity-50 text-white font-black text-sm uppercase tracking-widest rounded-3xl transition-all shadow-2xl shadow-emerald-500/20 flex items-center justify-center gap-3 active:scale-95"
                            >
                                {routing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Zap size={20} />}
                                {routing ? 'Calculating Eco-Friendly Routes...' : 'Initiate Smart Routing'}
                            </button>
                        </div>
                    </motion.div>

                    <AnimatePresence>
                        {showResults && routeData && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="space-y-6"
                            >
                                {/* Route Comparison Panel */}
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Path Comparison Matrix</label>
                                    <div className="grid grid-cols-1 gap-3">
                                        {routeData.allRoutes.map((route) => (
                                            <button
                                                key={route.id}
                                                onClick={() => {
                                                    setSelectedRouteId(route.id);
                                                    setMapBounds(route.geometry.coordinates.map(c => [c[1], c[0]]));
                                                }}
                                                className={`glass-card p-5 text-left border transition-all hover:scale-[1.01] flex flex-col gap-4 group ${selectedRouteId === route.id
                                                    ? 'border-emerald-500/40 bg-emerald-500/5'
                                                    : 'border-white/5 hover:border-white/10'
                                                    }`}
                                            >
                                                <div className="flex justify-between items-start w-full">
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getRouteColor(route.type) }} />
                                                            <span className="text-[10px] font-black text-white uppercase tracking-wider">{route.type}</span>
                                                        </div>
                                                        <h4 className="text-xl font-black text-white">{route.duration} <span className="text-xs text-slate-500">[{route.distance}]</span></h4>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[8px] font-black text-slate-500 uppercase mb-1">Health Score</p>
                                                        <div className="flex items-center gap-2">
                                                            <Activity size={12} className={route.healthScore < 40 ? 'text-emerald-400' : 'text-amber-400'} />
                                                            <span className={`text-xl font-black ${route.healthScore < 40 ? 'text-emerald-400' : 'text-amber-400'}`}>{route.healthScore}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-4 overflow-x-auto">
                                                    <div className="flex items-center gap-2">
                                                        <Wind size={12} className="text-blue-400" />
                                                        <span className="text-[10px] font-bold text-slate-400">{route.avgAqi} AQI</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Thermometer size={12} className="text-orange-400" />
                                                        <span className="text-[10px] font-bold text-slate-400">{route.avgTemp}°C</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Cloud size={12} className="text-slate-400" />
                                                        <span className="text-[10px] font-bold text-slate-400 truncate capitalize">{route.weatherCondition}</span>
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {selectedRouteId && (
                                    <motion.div
                                        layout
                                        className="glass-card p-10 border-emerald-500/30 bg-emerald-500/5 relative overflow-hidden shadow-[0_0_40px_#10b98108]"
                                    >
                                        {(() => {
                                            const selectedRoute = routeData.allRoutes.find(r => r.id === selectedRouteId) || routeData.healthiest;
                                            return (
                                                <>
                                                    <div className="flex justify-between items-start mb-8">
                                                        <div>
                                                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Active Trajectory Insights</p>
                                                            <h3 className="text-2xl font-black text-white uppercase">{selectedRoute.type} Selection</h3>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Total Distance</p>
                                                            <p className="text-xl font-black text-white">{selectedRoute.distance}</p>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-6">
                                                        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                                                                    <ShieldCheck size={24} />
                                                                </div>
                                                                <div>
                                                                    <p className="text-[10px] font-black text-slate-500 uppercase">Atmospheric Safety</p>
                                                                    <p className="text-sm font-black text-emerald-400 uppercase tracking-tight">Level: {selectedRoute.avgAqi < 50 ? 'Optimal' : 'Moderate'}</p>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-2xl font-black text-white">{selectedRoute.avgAqi}</p>
                                                                <p className="text-[8px] font-black text-slate-600 uppercase">Avg AQI</p>
                                                            </div>
                                                        </div>

                                                        <button
                                                            onClick={() => openGoogleMaps(selectedRoute)}
                                                            className="w-full py-4 bg-white text-black font-black text-sm uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-400 transition-colors shadow-xl"
                                                        >
                                                            Synchronize with Google Maps <ExternalLink size={18} />
                                                        </button>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </motion.div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="lg:sticky lg:top-8 h-[600px] relative">
                    <MapContainer
                        center={[13.0827, 80.2707]}
                        zoom={12}
                        className="w-full h-full rounded-3xl border border-white/5 shadow-2xl bg-slate-900"
                        zoomControl={false}
                    >
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        />
                        <MapController bounds={mapBounds} />

                        {startCoords && (
                            <Marker position={startCoords}>
                                <Popup>
                                    <div className="text-xs font-bold uppercase">Start: {start}</div>
                                </Popup>
                            </Marker>
                        )}
                        {endCoords && (
                            <Marker position={endCoords}>
                                <Popup>
                                    <div className="text-xs font-bold uppercase">End: {end}</div>
                                </Popup>
                            </Marker>
                        )}

                        {/* Render All Routes */}
                        {routeData && routeData.allRoutes && routeData.allRoutes.map((route) => {
                            const isSelected = selectedRouteId === route.id;
                            const color = getRouteColor(route.type);

                            return (
                                <React.Fragment key={route.id}>
                                    <Polyline
                                        positions={route.geometry.coordinates.map(c => [c[1], c[0]])}
                                        color={color}
                                        weight={isSelected ? 6 : 3}
                                        opacity={isSelected ? 0.9 : 0.3}
                                        className={isSelected ? "drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]" : ""}
                                        eventHandlers={{
                                            click: () => setSelectedRouteId(route.id)
                                        }}
                                    >
                                        <Popup>
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase text-slate-500">{route.type} trajectory</p>
                                                <p className="text-sm font-black text-white uppercase">{route.duration} • {route.distance}</p>
                                                <p className="text-[9px] font-bold uppercase" style={{ color: color }}>Click to switch to this path</p>
                                            </div>
                                        </Popup>
                                    </Polyline>

                                    {/* Weather Markers for Selected Route */}
                                    {isSelected && route.weatherPoints && route.weatherPoints.map((wp, idx) => (
                                        <Marker
                                            key={`${route.id}-weather-${idx}`}
                                            position={[wp.lat, wp.lng]}
                                            icon={WeatherIcon(wp.icon)}
                                        >
                                            <Popup className="weather-popup">
                                                <div className="p-3 w-48 space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{wp.label}</span>
                                                        <Cloud size={14} className="text-slate-400" />
                                                    </div>
                                                    <div className="flex items-center gap-4">
                                                        <img src={`https://openweathermap.org/img/wn/${wp.icon}@2x.png`} className="w-12 h-12" alt="Weather" />
                                                        <div>
                                                            <p className="text-2xl font-black text-white leading-none">{Math.round(wp.temp)}°C</p>
                                                            <p className="text-[10px] font-bold text-slate-400 capitalize">{wp.condition}</p>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                                                        <div className="flex flex-col">
                                                            <span className="text-[8px] font-black text-slate-500 uppercase">Humidity</span>
                                                            <span className="text-xs font-black text-white">{wp.humidity}%</span>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-[8px] font-black text-slate-500 uppercase">Wind</span>
                                                            <span className="text-xs font-black text-white">{Math.round(wp.windSpeed)} km/h</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Popup>
                                        </Marker>
                                    ))}
                                </React.Fragment>
                            );
                        })}
                    </MapContainer>

                    {routing && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[1000] rounded-3xl">
                            <LoadingIndicator message="Calculating eco-friendly routes..." />
                        </div>
                    )}

                    <div className="absolute bottom-6 left-6 z-[1000] glass-panel p-4 rounded-xl border border-white/10 space-y-3">
                        <div className="flex items-center gap-2 mb-1">
                            <Info size={14} className="text-emerald-400" />
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Navigation Intelligence</span>
                        </div>
                        {[
                            { color: '#3b82f6', label: 'Fastest Path', desc: 'Minimal time duration' },
                            { color: '#a855f7', label: 'Shortest Path', desc: 'Minimal physical distance' },
                            { color: '#10b981', label: 'Green Route', desc: 'Minimal toxicity exposure' }
                        ].map(item => (
                            <div key={item.label} className="flex items-center gap-3">
                                <div className="w-3 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                                <div>
                                    <p className="text-[9px] font-black text-slate-200 leading-none uppercase">{item.label}</p>
                                    <p className="text-[8px] text-slate-500 italic leading-none">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </PageContainer>
    );
};

export default GreenRoute;
