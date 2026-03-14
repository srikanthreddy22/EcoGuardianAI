import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MapPin, AlertCircle, FileText, Camera, ShieldCheck, ChevronRight, Filter, Info, UploadCloud } from 'lucide-react';
import { reportService } from '../services/api';
import PageContainer from '../components/PageContainer';

const CommunityReports = () => {
    const [reports, setReports] = useState([]);
    const [formData, setFormData] = useState({
        type: '',
        location: '',
        description: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const data = await reportService.getAll();
            setReports(data.reverse());
        } catch (err) {
            console.error('Fetch Reports Error:', err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.type || !formData.location) return;

        setIsSubmitting(true);
        try {
            await reportService.submit({
                ...formData,
                coordinates: { lat: 13.0827, lng: 80.2707 }, // Default to Chennai center
                imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb773b09?q=80&w=200&auto=format&fit=crop'
            });
            setFormData({ type: '', location: '', description: '' });
            fetchReports();
        } catch (err) {
            console.error('Submission Error:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <PageContainer
            title="Community Intelligence"
            subtitle="Autonomous reporting nodes powered by citizen-led environmental auditing."
            actions={
                <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-2 shadow-lg shadow-emerald-500/5">
                    <ShieldCheck size={16} className="text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Network Verified</span>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
                <div className="xl:col-span-4 space-y-8">
                    <form onSubmit={handleSubmit} className="glass-card p-10 space-y-8 relative overflow-hidden">
                        <div className="relative z-10 space-y-8">
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Threat Classification</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-sm text-slate-100 focus:outline-none focus:border-emerald-500/40 transition-all font-semibold appearance-none cursor-pointer"
                                    >
                                        <option value="" className="bg-slate-900">Select Identifier</option>
                                        <option value="Particulate Matter" className="bg-slate-900">Aerosol / Smoke</option>
                                        <option value="Thermal Violation" className="bg-slate-900">Heat Irregularity</option>
                                        <option value="Chemical Ingress" className="bg-slate-900">Hazardous Waste</option>
                                        <option value="Grid Anomaly" className="bg-slate-900">Bio-Hazard</option>
                                    </select>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Geospatial Marker</label>
                                    <div className="relative group">
                                        <input
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            placeholder="Enter precise location..."
                                            className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-12 pr-6 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/40 transition-all font-semibold"
                                        />
                                        <MapPin className="absolute left-4 top-4 text-slate-600 group-focus-within:text-emerald-400 transition-colors" size={20} />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Evidence Summary</label>
                                    <textarea
                                        rows="4"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Synchronize detailed observations..."
                                        className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/40 transition-all font-semibold resize-none"
                                    />
                                </div>

                                <div className="p-10 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 hover:border-emerald-500/20 transition-all cursor-pointer group">
                                    <div className="p-3 bg-white/5 rounded-xl text-slate-500 group-hover:text-emerald-500 transition-colors">
                                        <UploadCloud size={24} />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-black text-white uppercase tracking-tight">Upload Telemetry</p>
                                        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-tight italic">JPG, PNG (Max 10MB)</p>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full py-4.5 bg-white text-black font-black text-sm uppercase tracking-widest rounded-3xl shadow-2xl hover:bg-emerald-400 transform active:scale-95 transition-all flex items-center justify-center gap-3"
                            >
                                {isSubmitting ? <div className="w-5 h-5 border-2 border-slate-900 border-t-emerald-500 rounded-full animate-spin" /> : <Send size={20} />}
                                {isSubmitting ? 'Syncing Report...' : 'Broadcast Findings'}
                            </button>
                        </div>
                    </form>

                    <div className="glass-card p-8 flex items-start gap-5 border-l-4 border-amber-500 bg-amber-500/5">
                        <div className="p-2 text-amber-500">
                            <AlertCircle size={24} />
                        </div>
                        <div>
                            <h4 className="text-white font-black text-sm uppercase tracking-tight mb-1">Audit Protocol</h4>
                            <p className="text-slate-500 text-xs italic">All reports undergo automated spectral analysis before being authenticated by the central grid.</p>
                        </div>
                    </div>
                </div>

                <div className="xl:col-span-8 space-y-8">
                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <div className="flex items-center gap-6">
                            <h3 className="text-xl font-black text-white tracking-tight">Active Audit Log</h3>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] leading-none">Real-time Stream</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button className="p-2 glass-panel rounded-xl text-slate-500 hover:text-white transition-colors border-white/10">
                                <Filter size={18} />
                            </button>
                            <button className="p-2 glass-panel rounded-xl text-slate-500 hover:text-white transition-colors border-white/10">
                                <ChevronRight className="rotate-90" size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        <AnimatePresence>
                            {reports.map((report, index) => (
                                <motion.div
                                    key={report.id}
                                    initial={{ opacity: 0, scale: 0.98, x: 20 }}
                                    animate={{ opacity: 1, scale: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="glass-card p-8 flex flex-col md:flex-row md:items-center gap-8 group relative"
                                >
                                    <div className="p-5 bg-white/5 rounded-2xl text-slate-400 group-hover:text-emerald-400 group-hover:bg-emerald-500/10 transition-all border border-white/5">
                                        <FileText size={28} strokeWidth={1.5} />
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h4 className="text-white font-black text-xl tracking-tight leading-none uppercase">{report.type}</h4>
                                            <span className={`text-[9px] px-2.5 py-1 rounded-md font-black uppercase tracking-widest border border-white/10 ${report.status === 'Escalated' ? 'bg-red-500/20 text-red-400' :
                                                report.status === 'Investigating' ? 'bg-orange-500/20 text-orange-400' : 'bg-white/5 text-slate-400'
                                                }`}>
                                                {report.status || 'Standard'}
                                            </span>
                                            <span className="text-[10px] font-black text-emerald-400/80 uppercase tracking-widest leading-none ml-auto px-3 py-1 bg-emerald-500/5 rounded-full border border-emerald-500/10">Active</span>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs font-bold text-slate-600 uppercase tracking-widest">
                                            <span className="flex items-center gap-1.5"><MapPin size={12} className="text-slate-700" /> {report.location}</span>
                                            <span className="flex items-center gap-1.5"><ChevronRight size={12} className="text-slate-700" /> {new Date(report.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-slate-400 text-sm italic pr-12 line-clamp-2 leading-relaxed">{report.description}</p>
                                    </div>
                                    <motion.button
                                        whileHover={{ x: 5 }}
                                        className="p-4 glass-panel rounded-2xl text-slate-500 hover:text-emerald-400 border-white/5 transition-colors absolute bottom-8 right-8 md:relative md:bottom-auto md:right-auto"
                                    >
                                        <ChevronRight size={24} />
                                    </motion.button>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    <div className="glass-card p-10 flex flex-col items-center justify-center space-y-6 bg-gradient-to-t from-white/5 to-transparent">
                        <div className="w-16 h-[2px] bg-white/10" />
                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">End of Audit Stream</p>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
};

export default CommunityReports;
