import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Context
import { AuthProvider } from './context/AuthContext';

// Components
import Sidebar from './components/Sidebar';
import TopNavbar from './components/TopNavbar';
import SplashScreen from './components/SplashScreen';
import ProtectedRoute from './components/ProtectedRoute';
import EnvironmentalChatbot from './components/EnvironmentalChatbot';

// Context
import { SearchProvider } from './context/SearchContext';

// Pages
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import Dashboard from './pages/Dashboard';
import PollutionMap from './pages/PollutionMap';
import CommunityReports from './pages/CommunityReports';
import Leaderboard from './pages/Leaderboard';
import GreenRoute from './pages/GreenRoute';

function AppContent() {
    const [showSplash, setShowSplash] = useState(true);
    const location = useLocation();

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowSplash(false);
        }, 4000);
        return () => clearTimeout(timer);
    }, []);

    if (showSplash) {
        return <SplashScreen />;
    }

    // Check if current path is login or unauthorized to hide sidebar/navbar
    const isAuthPage = location.pathname === '/login' || location.pathname === '/unauthorized';

    return (
        <div className="flex bg-[#0a0f18] h-screen w-screen text-slate-200 overflow-hidden font-sans selection:bg-emerald-500/30">
            {!isAuthPage && <Sidebar />}

            <div className={`flex-1 flex flex-col min-w-0 h-full relative overflow-hidden ${isAuthPage ? 'w-full' : ''}`}>
                {!isAuthPage && <TopNavbar />}

                <main className={`flex-1 overflow-y-auto custom-scrollbar relative ${isAuthPage ? 'h-full' : ''}`}>
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/unauthorized" element={<Unauthorized />} />

                        {/* Protected Routes */}
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />

                        <Route path="/dashboard" element={
                            <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                                <Dashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/pollution-map" element={
                            <ProtectedRoute allowedRoles={['admin', 'analyst', 'user']}>
                                <PollutionMap />
                            </ProtectedRoute>
                        } />


                        <Route path="/green-route" element={
                            <ProtectedRoute allowedRoles={['admin', 'user']}>
                                <GreenRoute />
                            </ProtectedRoute>
                        } />

                        <Route path="/community-reports" element={
                            <ProtectedRoute allowedRoles={['admin', 'user']}>
                                <CommunityReports />
                            </ProtectedRoute>
                        } />

                        <Route path="/eco-leaderboard" element={
                            <ProtectedRoute allowedRoles={['admin', 'analyst']}>
                                <Leaderboard />
                            </ProtectedRoute>
                        } />

                        {/* Fallback */}
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </main>
            </div>

            {!isAuthPage && (
                <>
                    <div className="fixed top-[-10%] left-[20%] w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
                    <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[150px] -z-10 pointer-events-none" />
                    <EnvironmentalChatbot />
                </>
            )}
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <SearchProvider>
                <AppContent />
            </SearchProvider>
        </AuthProvider>
    );
}

export default App;
