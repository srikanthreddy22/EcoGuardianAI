import React from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const MetricCard = ({ title, value, unit, icon: Icon, color, trend, sparkData }) => {
    const isPositive = trend > 0;

    return (
        <motion.div
            whileHover={{ y: -5, scale: 1.02 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 flex flex-col relative overflow-hidden group"
        >
            {/* Background Icon Glow */}
            <div className={`absolute -right-4 -bottom-4 opacity-5 text-${color}-500 transform rotate-12 group-hover:scale-110 transition-transform duration-700`}>
                <Icon size={120} />
            </div>

            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className={`p-3 rounded-2xl bg-${color}-500/10 text-${color}-400 border border-${color}-500/20 shadow-lg shadow-${color}-500/5`}>
                    <Icon size={24} />
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold ${isPositive ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                        {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>

            <div className="relative z-10">
                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">{title}</p>
                <div className="flex items-baseline gap-2">
                    <h3 className="text-4xl font-black text-white tracking-tighter">{value}</h3>
                    <span className="text-slate-400 text-sm font-medium">{unit}</span>
                </div>
            </div>

            {sparkData && (
                <div className="h-16 mt-4 -mx-6 -mb-6 opacity-30 group-hover:opacity-60 transition-opacity duration-500">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sparkData}>
                            <defs>
                                <linearGradient id={`color-${color}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={color === 'emerald' ? '#10b981' : '#f59e0b'} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={color === 'emerald' ? '#10b981' : '#f59e0b'} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area
                                type="monotone"
                                dataKey="val"
                                stroke={color === 'emerald' ? '#10b981' : '#f59e0b'}
                                fillOpacity={1}
                                fill={`url(#color-${color})`}
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </motion.div>
    );
};

export default MetricCard;
