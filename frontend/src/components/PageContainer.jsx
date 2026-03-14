import React from 'react';
import { motion } from 'framer-motion';

const PageContainer = ({ children, title, subtitle, actions }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-8"
        >
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    {title && <h2 className="text-4xl font-black text-white tracking-tighter mb-2 text-glow">{title}</h2>}
                    {subtitle && <p className="text-slate-500 text-sm font-medium italic">{subtitle}</p>}
                </div>
                {actions && <div className="flex items-center gap-4">{actions}</div>}
            </header>

            <main>
                {children}
            </main>
        </motion.div>
    );
};

export default PageContainer;
