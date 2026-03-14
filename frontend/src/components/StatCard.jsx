import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, unit, icon: Icon, color, trend }) => {
    return (
        <motion.div
            whileHover={{ y: -5, scale: 1.02 }}
            className="glass-card p-6 flex flex-col justify-between"
        >
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-${color}-500/20 text-${color}-400`}>
                    <Icon size={24} />
                </div>
                {trend && (
                    <span className={`text-xs px-2 py-1 rounded-full ${trend > 0 ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                        {trend > 0 ? '+' : ''}{trend}%
                    </span>
                )}
            </div>
            <div>
                <p className="text-gray-400 text-sm font-medium">{title}</p>
                <div className="flex items-baseline gap-1 mt-1">
                    <h3 className="text-3xl font-bold text-white">{value}</h3>
                    <span className="text-gray-500 text-sm">{unit}</span>
                </div>
            </div>
        </motion.div>
    );
};

export default StatCard;
