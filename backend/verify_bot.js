import axios from 'axios';

async function verifyChatbot() {
    try {
        console.log("🚀 Testing EcoBot Endpoint: http://localhost:5000/api/chatbot");
        const response = await axios.post('http://localhost:5000/api/chatbot', {
            message: "What's the weather like in Delhi?",
            cityData: { city: "Delhi" }
        });

        console.log("✅ Response Received:");
        console.log(JSON.stringify(response.data, null, 2));

        if (response.data.reply && !response.data.reply.includes("experiencing technical difficulties")) {
            console.log("\n✨ Chatbot is fully functional!");
        } else {
            console.error("\n❌ Chatbot returned an error or fallback message.");
        }
    } catch (error) {
        console.error("\n❌ Request Failed!");
        console.error("Error Message:", error.message);
        if (error.response) {
            console.error("Response Status:", error.response.status);
            console.error("Response Data:", error.response.data);
        }
    }
}

verifyChatbot();
