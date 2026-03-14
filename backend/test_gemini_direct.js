import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

async function testGemini() {
    console.log("Testing Gemini API with Key:", API_KEY ? "Found" : "Missing");
    if (!API_KEY) return;

    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        console.log("Sending request to Gemini...");
        const result = await model.generateContent("Say hello!");
        console.log("Response:", result.response.text());
        console.log("✅ Success!");
    } catch (error) {
        console.error("❌ Gemini API Error:");
        console.error("Message:", error.message);
        console.error("Full Error:", JSON.stringify(error, null, 2));
        if (error.stack) console.error("Stack:", error.stack);
    }
}

testGemini();
