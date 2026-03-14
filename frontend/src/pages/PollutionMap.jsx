import React, { useState, useEffect } from 'react';
import MapPanel from '../components/MapPanel';
import PageContainer from '../components/PageContainer';
import { Globe } from 'lucide-react';
import { environmentService } from '../services/api';
import LoadingIndicator from '../components/LoadingIndicator';

const locations = [
    { id: '1', name: 'Adyar', lat: 13.0033, lng: 80.2550, aqi: 45, temp: 28, humidity: 65, ecoScore: 88 },
    { id: '2', name: 'Velachery', lat: 12.9815, lng: 80.2184, aqi: 110, temp: 30, humidity: 60, ecoScore: 72 },
    { id: '3', name: 'Tambaram', lat: 12.9249, lng: 80.1000, aqi: 210, temp: 32, humidity: 55, ecoScore: 60 },
    { id: '4', name: 'T Nagar', lat: 13.0418, lng: 80.2341, aqi: 155, temp: 31, humidity: 58, ecoScore: 65 },
];

const PollutionMap = () => {
    const [locations, setLocations] = useState([]);
    const [heatmapEnabled, setHeatmapEnabled] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        environmentService.getCurrentData({ map: true }) // Pass map: true for station data
            .then(data => {
                if (data && Array.isArray(data)) {
                    setLocations(data.map(d => ({
                        id: d._id || Math.random().toString(),
                        name: d.location,
                        lat: d.coordinates?.lat || 0,
                        lng: d.coordinates?.lng || 0,
                        aqi: d.aqi || 0,
                        temp: d.temp || 0,
                        humidity: d.humidity || 0,
                        ecoScore: 85
                    })));
                }
            })
            .catch(err => console.error("Pollution Map Data Error:", err))
            .finally(() => setLoading(false));
    }, []);

    const exportData = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(locations));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "pollution_data.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <LoadingIndicator message="Calibrating Satellite Matrix..." />
            </div>
        );
    }

    return (
        <PageContainer
            title="Satellite Heatmap"
            subtitle="Visualizing real-time atmospheric density and pollution vectors."
            actions={
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setHeatmapEnabled(!heatmapEnabled)}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-sm transition-all uppercase tracking-wider ${heatmapEnabled ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'bg-white/5 text-slate-400 border border-white/10 hover:text-white'}`}
                    >
                        <Globe size={18} />
                        Heatmap: {heatmapEnabled ? 'Active' : 'Disabled'}
                    </button>
                    <button
                        onClick={exportData}
                        className="px-6 py-2.5 bg-white/5 border border-white/10 text-slate-100 font-black text-sm rounded-xl hover:bg-white/10 transition-all uppercase tracking-wider"
                    >
                        Export Grid
                    </button>
                </div>
            }
        >
            <div className="space-y-8">
                <MapPanel locations={locations} heatmapEnabled={heatmapEnabled} />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { label: 'Cloud Density', val: 'Low', sub: 'Optimal Monitoring' },
                        { label: 'Wind Direction', val: 'NE', sub: 'Coastal Breeze' },
                        { label: 'Visibility', val: '12km', sub: 'High Clarity' }
                    ].map((item, idx) => (
                        <div key={idx} className="glass-card p-6 border border-white/5 flex flex-col items-center text-center group hover:border-emerald-500/30 transition-colors">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{item.label}</p>
                            <h4 className="text-2xl font-black text-white tracking-tight leading-none mb-1 group-hover:text-emerald-400 transition-colors">{item.val}</h4>
                            <p className="text-[10px] font-bold text-emerald-400/60 uppercase tracking-widest">{item.sub}</p>
                        </div>
                    ))}
                </div>
            </div>
        </PageContainer>
    );
};

export default PollutionMap;
