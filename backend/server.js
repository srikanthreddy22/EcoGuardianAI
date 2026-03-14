import './config/env.js';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import seedAdmin from './utils/adminSeeder.js';
import { GEMINI_API_KEY } from './config/env.js';

console.log("Gemini API Key Loaded:", GEMINI_API_KEY ? "YES" : "NO");

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to database
connectDB().then(() => {
    // Seed default admin
    seedAdmin();
});

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`📡 [${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Route files
import authRoutes from './routes/auth.js';
import environmentRoutes from './routes/environment.js';
import reportRoutes from './routes/reports.js';
import ecoscoreRoutes from './routes/ecoscore.js';
import routingRoutes from './routes/routing.js';
import chatbotRoutes from './routes/chatbot.js';

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/environment', environmentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/ecoscore', ecoscoreRoutes);
app.use('/api/routing', routingRoutes);
app.use('/api', chatbotRoutes); // chatbot.js has router.post('/chatbot')

// Basic Route
app.get('/', (req, res) => {
    res.send('ECOGUARDIAN AI Backend API is running...');
});

app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
