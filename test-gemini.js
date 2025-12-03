const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testPro() {
    const key = "AIzaSyATK3bMQgC4ikic0mI84GI2WWsmU10PWeQ";
    console.log("Testing gemini-pro...");

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    try {
        const result = await model.generateContent("Hello?");
        const response = await result.response;
        console.log("Pro Success!", response.text());
    } catch (error) {
        console.error("Pro Error:", error.message);
    }
}

testPro();
