import { GoogleGenerativeAI } from "@google/generative-ai";
import { GEMINI_API_KEY } from "../config/env.js";

console.log(`[ChatbotService] Initializing with API Key: ${GEMINI_API_KEY ? 'Present (length ' + GEMINI_API_KEY.length + ')' : 'MISSING'}`);
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

/**
 * Get intelligent response from Gemini AI or fallback to data summary
 */
export async function generateChatbotReply(message) {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        console.log(`[ChatbotService] Generating content for: "${message.substring(0, 50)}..."`);

        const prompt = `
You are EcoBot, an AI assistant for the EcoGuardian environmental monitoring system.

You help users understand:
- Air Quality Index (AQI)
- Weather conditions
- Pollution levels
- Environmental safety

User question:
${message}

Respond clearly, helpfully, and concisely.
`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        console.log("Gemini response:", responseText);
        return responseText;
    } catch (error) {
        console.error("Chatbot error:", error);

        // Context-aware fallback if AI fails
        if (message.includes("Context: Data for")) {
            try {
                const dataPart = message.split("Context: Data for ")[1].split(")")[0];
                const [city, dataJson] = dataPart.split(": ");
                const data = JSON.parse(dataJson);

                let summary = `I'm currently having a bit of trouble with my AI, but here's the live data for ${city}: `;
                if (data.aqi) summary += `The AQI is ${data.aqi.value} (${data.aqi.status}). `;
                if (data.weather) summary += `The weather is ${data.weather.description} with a temperature of ${data.weather.temp}°C. `;
                return summary;
            } catch (fallbackErr) {
                console.error("Fallback parsing failed:", fallbackErr.message);
            }
        }

        return "Hello! I'm EcoBot. I can help you understand air quality, weather conditions, and environmental safety. Please ask me anything about the environment!";
    }
}
