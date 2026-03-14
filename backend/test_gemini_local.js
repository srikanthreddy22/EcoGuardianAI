const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function testModel(modelName) {
    console.log(`Testing ${modelName}...`);
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello?");
        console.log(`✅ ${modelName} successful!`);
        return true;
    } catch (error) {
        console.log(`❌ ${modelName} failed: ${error.message} (Status: ${error.status})`);
        return false;
    }
}

async function runTests() {
    const models = [
        "gemini-1.5-flash",
        "models/gemini-1.5-flash",
        "gemini-2.0-flash",
        "models/gemini-2.0-flash",
        "gemini-pro"
    ];
    for (const m of models) {
        await testModel(m);
    }
}

runTests();
