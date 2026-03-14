import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Map as MapIcon,
    ShieldAlert,
    Navigation,
    FileText,
    BarChart3,
    Settings,
    ChevronLeft,
    ChevronRight,
    LogOut,
    HelpCircle
} from 'lucide-react';

import logo from '../assets/logos/ecoguardian-logo.svg';

const Sidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', roles: ['admin', 'analyst'] },
        { id: 'map', icon: MapIcon, label: 'Pollution Map', path: '/pollution-map', roles: ['admin', 'analyst', 'user'] },
        { id: 'route', icon: Navigation, label: 'Green Route Finder', path: '/green-route', roles: ['admin', 'user'] },
        { id: 'reports', icon: FileText, label: 'Community Reports', path: '/community-reports', roles: ['admin', 'user'] },
        { id: 'analytics', icon: BarChart3, label: 'Eco Leaderboard', path: '/eco-leaderboard', roles: ['admin', 'analyst'] },
    ];

    // Filter menu items based on user role
    const filteredItems = menuItems.filter(item =>
        user && item.roles.includes(user.role)
    );

    const bottomItems = [
    ];

    return (
        <motion.div
            animate={{ width: isCollapsed ? 88 : 280 }}
            className="h-full bg-[#0a0f18] border-r border-white/5 flex flex-col transition-all duration-500 ease-in-out flex-shrink-0 z-50 relative"
        >
            <div className="p-6 flex items-center justify-between">
                <AnimatePresence mode="wait">
                    {!isCollapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex items-center gap-3 px-4 py-3"
                        >
                            <img src={logo} className="w-10 h-10" alt="Logo" />
                            <span className="text-lg font-bold text-green-400">
                                EcoGuardian
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors"
                >
                    {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                {filteredItems.map((item) => (
                    <NavLink
                        key={item.id}
                        to={item.path}
                        className={({ isActive }) => `w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 relative group ${isActive
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg shadow-emerald-500/5'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                            }`}
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                                <AnimatePresence>
                                    {!isCollapsed && (
                                        <motion.span
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -10 }}
                                            className="font-semibold text-[15px] whitespace-nowrap"
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute left-0 w-1 h-6 bg-emerald-500 rounded-full"
                                    />
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-white/5 space-y-2">
                {bottomItems.map((item) => (
                    <NavLink
                        key={item.id}
                        to={item.path}
                        className="w-full flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-slate-100 transition-colors"
                    >
                        <item.icon size={20} />
                        {!isCollapsed && <span className="font-medium text-sm">{item.label}</span>}
                    </NavLink>
                ))}
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-4 px-4 py-3 text-red-400/80 hover:text-red-400 transition-colors"
                >
                    <LogOut size={20} />
                    {!isCollapsed && <span className="font-medium text-sm">Sign Out</span>}
                </button>
            </div>
        </motion.div>
    );
};

export default Sidebar;
