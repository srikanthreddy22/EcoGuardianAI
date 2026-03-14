# 🌍 ECOGUARDIAN AI
### *The Future of Smart-City Environmental Intelligence*

[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/srikanthreddy22/EcoGuardianAI)

![EcoGuardian Mockup](https://raw.githubusercontent.com/srikanth-05/Eco-Guardian/main/mockup.png) <!-- Placeholder for landing image -->

**ECOGUARDIAN AI** is a premium, full-stack environmental monitoring and pollution prediction platform. It empowers citizens and city planners with real-time air quality insights, AI-driven forecasting, and health-optimized navigation.

---

## ✨ Features

### 🧠 AI-Powered Forecasting
- **Pollution Prediction**: Utilizes **Facebook Prophet** time-series models to forecast AQI levels for 1h, 3h, and 6h intervals with high precision.
- **Dynamic Data Ingestion**: Seamlessly integrates with OpenWeather and WAQI APIs for real-time environmental telemetry.

### 🗺️ Intelligent Mapping & Routing
- **Interactive Heatmap**: High-performance station-based pollution visualization using **Leaflet.js**.
- **Green Route Finder**: Route optimization algorithm that calculates the safest paths to minimize exposure to high-pollution zones.

### 🏙️ Community & Engagement
- **Citizen reporting**: A robust reporting system for environmental violations with photo uploads and status tracking.
- **EcoScore Leaderboard**: Gamified system where users earn points for reports and "green" actions, fostering community involvement.
- **EcoBot (Hybrid AI Chatbot)**: Integrated Gemini AI for natural language queries about local air quality and health tips.

### 🎨 Premium Experience
- **Glassmorphism UI**: Stunning, modern dashboard design with translucent surfaces and vibrant accents.
- **Micro-animations**: Fluid interactions powered by **Framer Motion** for a high-end feel.
- **Responsive Layout**: Optimized for both high-resolution desktops and mobile devices.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React (Vite), TailwindCSS, Framer Motion, Leaflet.js, Recharts |
| **Backend** | Node.js, Express.js, MongoDB (Mongoose) |
| **AI/ML** | Python, FastAPI, Facebook Prophet, Pandas, Scikit-learn |
| **Integrations** | Gemini AI, WAQI API, OpenWeather API |

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client
        A[React Frontend]
    end
    
    subgraph Server
        B[Node.js / Express API]
        C[MongoDB Database]
    end
    
    subgraph AI_Layer
        D[FastAPI AI Service]
        E[Prophet Model]
    end

    A <-->|REST / JSON| B
    B <--> C
    B <-->|Internal API| D
    D --> E
    B -->|External| F[WAQI / OpenWeather API]
    B -->|External| G[Google Gemini AI]
```

---

## 🚀 Local Setup Guide

### 📋 Prerequisites
- Node.js (v18+)
- Python (3.9+)
- MongoDB (Running locally on `127.0.0.1:27017`)

### 1️⃣ Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
JWT_SECRET=your_jwt_secret
MONGO_URI=mongodb://127.0.0.1:27017/ecoguardian
AQI_API_KEY=your_waqi_api_key
OPENWEATHER_API_KEY=your_openweather_api_key
GEMINI_API_KEY=your_gemini_api_key
```
Run the server:
```bash
npm start
```

### 2️⃣ AI Service Setup
```bash
cd ai-service
pip install -r requirements.txt
python train_model.py # Initial model training
python prediction_api.py # Starts FastAPI on port 8000
```

### 3️⃣ Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The app will be live at `http://localhost:5173`.

---

## 📊 Roadmap
- [ ] Real-time push notifications for hazardous AQI levels.
- [ ] Satellite data integration for remote sensing.
- [ ] Mobile application (React Native).
- [ ] Blockchain-based environmental credit system.

## 📄 License
This project is licensed under the MIT License. Built with ❤️ for a greener planet.
