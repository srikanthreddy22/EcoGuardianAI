import dotenv from 'dotenv';
dotenv.config();

export const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
export const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
export const AQI_API_KEY = process.env.AQI_API_KEY;
export const JWT_SECRET = process.env.JWT_SECRET || 'ecoguardian_secret';
export const MONGO_URI = process.env.MONGO_URI;
export const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
export const PORT = process.env.PORT || 5000;
export const NODE_ENV = process.env.NODE_ENV || 'development';
