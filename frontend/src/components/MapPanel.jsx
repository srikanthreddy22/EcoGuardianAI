import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.heat';
import { motion } from 'framer-motion';
import { Activity, Wind, Map as MapIcon, Target, Layers, Globe, Cloud, Droplets as DropletsIcon, Thermometer } from 'lucide-react';
import { useSearch } from '../context/SearchContext';

const getAqiColor = (aqi) => {
    if (aqi <= 50) return '#10b981'; // Emerald
    if (aqi <= 100) return '#f59e0b'; // Amber
    if (aqi <= 150) return '#f97316'; // Orange
    if (aqi <= 200) return '#ef4444'; // Red
    return '#8b5cf6'; // Violet
};

const createStationIcon = (aqi, isMajor) => {
    const color = getAqiColor(aqi);
    const size = isMajor ? 16 : 8;
    return L.divIcon({
        className: 'custom-marker',
        html: `
            <div class="relative flex items-center justify-center">
                ${isMajor ? `<div class="absolute w-8 h-8 rounded-full opacity-20 animate-ping" style="background-color: ${color}"></div>` : ''}
                <div class="relative rounded-full border border-white shadow-lg" 
                     style="background-color: ${color}; width: ${size}px; height: ${size}px;"></div>
            </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2]
    });
};

const MapUpdater = ({ coords }) => {
    const map = useMap();
    React.useEffect(() => {
        if (coords) {
            map.flyTo([coords.lat, coords.lng], 12, {
                duration: 2,
                easeLinearity: 0.25
            });
        }
    }, [coords, map]);
    return null;
};

const HeatLayer = ({ points }) => {
    const map = useMap();

    React.useEffect(() => {
        if (!map || !points.length) return;

        const heat = L.heatLayer(points, {
            radius: 35,
            blur: 25,
            maxZoom: 10,
            max: 1.0,
            gradient: {
                0.0: '#10b981', // Green
                0.4: '#F59E0B', // Yellow
                0.6: '#F97316', // Orange
                0.8: '#EF4444', // Red
                1.0: '#8B5CF6'  // Purple
            }
        }).addTo(map);

        return () => {
            map.removeLayer(heat);
        };
    }, [map, points]);

    return null;
};

const MapPanel = ({ locations, heatmapEnabled }) => {
    const { searchResult } = useSearch();
    const center = [22.5937, 78.9629]; // Center of India
    const zoom = 5;

    const heatPoints = React.useMemo(() => {
        const points = locations.map(loc => [
            loc.lat,
            loc.lng,
            Math.min(loc.aqi / 250, 1)
        ]);
        if (searchResult) {
            points.push([searchResult.coords.lat, searchResult.coords.lng, Math.min(searchResult.aqi / 250, 1)]);
        }
        return points;
    }, [locations, searchResult]);

    const majorCityNames = ['Delhi', 'Mumbai', 'Chennai', 'Bangalore', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad'];

    const cityMarkers = React.useMemo(() => {
        const markers = locations.map(loc => ({
            ...loc,
            isMajor: majorCityNames.some(name => loc.name && loc.name.includes(name))
        }));
        return markers;
    }, [locations]);

    return (
        <div className="h-[600px] w-full glass-card overflow-hidden relative group">
            {/* Map UI Overlays */}
            <div className="absolute top-6 left-6 z-[1000] space-y-4 pointer-events-none w-64">
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="glass-panel p-5 rounded-2xl pointer-events-auto border border-white/5"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <Activity size={18} className="text-emerald-400" />
                        <h4 className="text-white font-black text-sm uppercase tracking-tight">Environmental Intelligence</h4>
                    </div>
                    <div className="space-y-2.5">
                        {[
                            { label: 'Good Air', range: '0-50', color: 'bg-emerald-500' },
                            { label: 'Moderate', range: '51-100', color: 'bg-amber-500' },
                            { label: 'Unhealthy', range: '101-200', color: 'bg-orange-500' },
                            { label: 'Hazardous', range: '200+', color: 'bg-violet-500' },
                        ].map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-[10px] font-bold">
                                <span className="text-slate-500 uppercase tracking-widest">{item.label}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-slate-300 font-mono">{item.range}</span>
                                    <div className={`w-2 h-2 rounded-full ${item.color} shadow-[0_0_8px_currentColor]`} />
                                </div>
                            </div>
                        ))}
                    </div>
                    {heatmapEnabled && (
                        <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Heatmap Active</span>
                            <Globe size={12} className="text-emerald-500 animate-spin-slow" />
                        </div>
                    )}
                </motion.div>

                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="glass-panel p-4 rounded-2xl pointer-events-auto bg-emerald-500/10 border-emerald-500/10"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                            <Wind size={16} />
                        </div>
                        <div className="flex-1">
                            <p className="text-[10px] font-black text-emerald-400/60 uppercase tracking-widest">India Coverage</p>
                            <p className="text-white font-black text-base leading-tight">{locations.length} Sensors Online</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="absolute bottom-6 right-6 z-[1000] flex flex-col gap-3">
                <button className="p-3 glass-panel rounded-2xl text-slate-400 hover:text-white transition-colors border border-white/5 pointer-events-auto">
                    <Target size={20} />
                </button>
                <button className="p-3 glass-panel rounded-2xl text-slate-400 hover:text-white transition-colors border border-white/5 pointer-events-auto">
                    <Layers size={20} />
                </button>
            </div>

            <MapContainer
                center={center}
                zoom={zoom}
                style={{ height: '100%', width: '100%', background: '#0f172a' }}
                zoomControl={false}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />
                <MapUpdater coords={searchResult?.coords} />

                {heatmapEnabled && <HeatLayer points={heatPoints} />}

                {searchResult && (
                    <Marker position={[searchResult.coords.lat, searchResult.coords.lng]} icon={createStationIcon(searchResult.aqi, true)}>
                        <Popup className="premium-popup">
                            <div className="p-1 min-w-[200px]">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-2 h-8 rounded-full" style={{ backgroundColor: getAqiColor(searchResult.aqi) }} />
                                    <div>
                                        <h4 className="font-black text-slate-100 text-lg leading-tight">{searchResult.city}</h4>
                                        <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Target Found</p>
                                    </div>
                                </div>
                                <div className="space-y-2 mb-4 bg-white/5 p-3 rounded-xl border border-white/5">
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-1 text-slate-500 font-bold uppercase tracking-wider">
                                            <Wind size={10} /> AQI
                                        </div>
                                        <span className="font-black" style={{ color: getAqiColor(searchResult.aqi) }}>{searchResult.aqi}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-1 text-slate-500 font-bold uppercase tracking-wider">
                                            <Thermometer size={10} /> Temp
                                        </div>
                                        <span className="text-slate-200 font-black">{searchResult.temp}°C</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-1 text-slate-500 font-bold uppercase tracking-wider">
                                            <DropletsIcon size={10} /> Humidity
                                        </div>
                                        <span className="text-blue-400 font-black">{searchResult.humidity}%</span>
                                    </div>
                                </div>
                                <div className="p-2 border-t border-white/5 mt-2 flex items-center justify-between text-[10px] font-black uppercase text-slate-400">
                                    <span>{searchResult.condition}</span>
                                    <Cloud size={14} className="text-slate-500" />
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                )}

                {cityMarkers.map((loc) => (
                    <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={createStationIcon(loc.aqi, loc.isMajor)}>
                        <Popup className="premium-popup">
                            <div className="p-1 min-w-[200px]">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-2 h-8 rounded-full" style={{ backgroundColor: getAqiColor(loc.aqi) }} />
                                    <div>
                                        <h4 className="font-black text-slate-100 text-lg leading-tight">{loc.name}</h4>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Atmospheric Data</p>
                                    </div>
                                </div>
                                <div className="space-y-2 mb-4 bg-white/5 p-3 rounded-xl border border-white/5">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500 font-bold uppercase tracking-wider">AQI Index</span>
                                        <span className="font-black text-sm" style={{ color: getAqiColor(loc.aqi) }}>{loc.aqi} pts</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500 font-bold uppercase tracking-wider">Thermal</span>
                                        <span className="text-slate-200 font-black">{loc.temp}°C</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500 font-bold uppercase tracking-wider">Eco Score</span>
                                        <span className="text-emerald-400 font-black">85%</span>
                                    </div>
                                </div>
                                <button className="w-full py-2.5 bg-emerald-500 text-black font-black rounded-xl text-[10px] uppercase tracking-widest transition-all hover:scale-[1.05] shadow-lg shadow-emerald-500/10">
                                    Analyze Detailed History
                                </button>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* Float Info Card */}
            <div className="absolute top-6 right-6 z-[1000] pointer-events-none">
                <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="glass-panel p-6 rounded-2xl pointer-events-auto border border-white/5 flex gap-4 pr-10"
                >
                    <div className="p-3 bg-white/5 rounded-2xl flex items-center justify-center text-slate-400">
                        <MapIcon size={24} />
                    </div>
                    <div>
                        <h4 className="text-white font-black tracking-tight leading-none mb-1">Geospatial Intelligence</h4>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Mode: {heatmapEnabled ? 'Comprehensive Heatmap' : 'City Analytics'}</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default MapPanel;
