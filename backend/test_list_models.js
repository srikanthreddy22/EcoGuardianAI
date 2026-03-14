const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    try {
        // There is no direct "listModels" in the simple generative-ai SDK easily exposed like this
        // but we can try common ones to see what sticks.
        // Actually we can use the fetch API or just try a known one like 'gemini-1.5-flash'
        // which might have failed because of 404 on the endpoint if the key is restricted.
        console.log("Testing gemini-1.5-flash with models/ prefix...");
        const model = genAI.getGenerativeModel({ model: "models/gemini-1.5-flash" });
        const result = await model.generateContent("test");
        console.log("Success with models/gemini-1.5-flash!");
    } catch (error) {
        console.error("List/Test failed:", error.message);
        if (error.status) console.log("Status:", error.status);
    }
}

listModels();
