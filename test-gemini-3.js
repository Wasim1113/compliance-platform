const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testGemini3() {
    const key = process.env.GEMINI_API_KEY;
    console.log("Testing gemini-3-pro-preview...");

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-3-pro-preview" });

    try {
        const result = await model.generateContent("Hello, are you Gemini 3?");
        const response = await result.response;
        console.log("Gemini 3 Success!", response.text());
    } catch (error) {
        console.error("Gemini 3 Error:", error.message);
    }
}

testGemini3();
