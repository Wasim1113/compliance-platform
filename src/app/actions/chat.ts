"use server";

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/app/actions/settings";
import { searchDocuments, formatSearchResultsForRAG, SearchResult } from "@/lib/search-documents";

// Initialize the API client with validation
const apiKey = process.env.GEMINI_API_KEY || "";

if (!apiKey && process.env.NODE_ENV === "production") {
    console.error("⚠️  GEMINI_API_KEY is not set in environment variables");
}

const genAI = new GoogleGenerativeAI(apiKey);

const MAX_RETRIES = 3;
const INITIAL_DELAY = 1000; // 1 second

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function chatWithGemini(
    message: string,
    history: { role: string; parts: string }[],
    sessionId?: string
) {
    // Validate API key
    if (!apiKey) {
        console.error("❌ Gemini API key not configured");
        return {
            success: false,
            text: "AI Assistant is not configured. Please ensure GEMINI_API_KEY is set in your environment variables.",
        };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    let currentSessionId = sessionId;

    // 1. Persist User Message (if authenticated)
    if (user) {
        try {
            if (!currentSessionId) {
                // Create new session if none exists
                const { data: session, error } = await supabase
                    .from("chat_sessions")
                    .insert({
                        user_id: user.id,
                        title: message.slice(0, 50) + "...",
                    })
                    .select()
                    .single();

                if (!error && session) {
                    currentSessionId = session.id;
                    console.log("✅ Created chat session:", currentSessionId);
                } else {
                    console.error("⚠️  Failed to create chat session:", error);
                }
            }

            if (currentSessionId) {
                await supabase.from("chat_messages").insert({
                    session_id: currentSessionId,
                    role: "user",
                    content: message,
                });
                console.log("✅ Persisted user message");
            }
        } catch (dbError) {
            console.error("❌ Database error (User Message):", dbError);
            // Continue to AI response even if DB fails
        }
    }

    // 2. RAG: Search User Documents
    let documentContext = "";
    let referencedDocuments: SearchResult[] = [];

    if (user) {
        try {
            console.log("🔍 Searching documents for message length:", message.length);
            const searchResults = await searchDocuments(message, 3);

            if (searchResults.length > 0) {
                documentContext = formatSearchResultsForRAG(searchResults);
                referencedDocuments = searchResults;

                // Limit context length to prevent overwhelming the model
                const MAX_CONTEXT_LENGTH = 2000; // characters
                if (documentContext.length > MAX_CONTEXT_LENGTH) {
                    console.log(`⚠️  Context too long (${documentContext.length} chars), truncating to ${MAX_CONTEXT_LENGTH}`);
                    documentContext = documentContext.substring(0, MAX_CONTEXT_LENGTH) + "\n\n[Context truncated due to length...]";
                }

                console.log(`✅ Found ${searchResults.length} relevant document chunks (${documentContext.length} chars)`);
            } else {
                console.log("ℹ️  No relevant documents found");
            }
        } catch (searchError) {
            console.error("⚠️  Document search error:", searchError);
            // Continue without document context
        }
    }

    let attempt = 0;

    while (attempt < MAX_RETRIES) {
        try {
            console.log(`🤖 Gemini API call attempt ${attempt + 1}/${MAX_RETRIES}`);

            // Use Gemini 1.5 Pro for better reasoning and legal analysis
            // Fetch user settings
            const settings = await getSettings();
            const temperature = settings?.model_temperature ?? 0.7;
            const customInstructions = settings?.custom_instructions ?? "";

            // Initialize the model
            const model = genAI.getGenerativeModel({
                model: "gemini-3-pro-preview",
                // @ts-expect-error - The SDK types might be missing googleSearch, but the API requires it.
                tools: [{ googleSearch: {} }],
                generationConfig: {
                    temperature: temperature,
                },
                safetySettings: [
                    {
                        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
                        threshold: HarmBlockThreshold.BLOCK_NONE,
                    },
                    {
                        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                        threshold: HarmBlockThreshold.BLOCK_NONE,
                    },
                    {
                        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
                        threshold: HarmBlockThreshold.BLOCK_NONE,
                    },
                    {
                        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
                        threshold: HarmBlockThreshold.BLOCK_NONE,
                    },
                ],
                systemInstruction: `You are a regulatory compliance assistant. Help users understand regulations, controls, and compliance requirements. You have access to Google Search to find real-time information, news, and updates. Use it when asked about current events, recent regulatory changes, or specific facts. Provide clear, professional guidance.
                
                ${customInstructions ? `\nUSER CUSTOM INSTRUCTIONS:\n${customInstructions}` : ""}`,
            });

            // Optimize context: only send the last 10 messages
            const recentHistory = history.slice(-10);

            const chat = model.startChat({
                history: recentHistory.map(msg => ({
                    role: msg.role === "assistant" ? "model" : "user",
                    parts: [{ text: msg.parts }],
                })),
                generationConfig: {
                    maxOutputTokens: 2048,
                    temperature: 0.7,
                    topP: 0.95,
                    topK: 40,
                },
            });

            // Prepare message with document context if available
            let fullMessage = message;
            if (documentContext) {
                fullMessage = `Context from user's documents:\n\n${documentContext}\n\n---\n\nUser question: ${message}\n\nPlease answer the user's question using the provided document context when relevant. If the documents don't contain relevant information, use your general knowledge but mention that you're not referencing their specific documents.`;
            }

            const result = await chat.sendMessage(fullMessage);
            const response = await result.response;

            // Check if response was blocked
            if (!response.text || response.text().trim() === "") {
                console.error("⚠️  Empty response from Gemini API");
                console.error("📊 Response object:", JSON.stringify({
                    candidates: response.candidates,
                    promptFeedback: response.promptFeedback,
                }));

                throw new Error("Model returned empty output. This may be due to safety filters or content issues.");
            }

            const text = response.text();

            console.log("✅ Gemini API response received (length):", text.length);

            // 2. Persist Assistant Message (if authenticated)
            if (user && currentSessionId) {
                try {
                    await supabase.from("chat_messages").insert({
                        session_id: currentSessionId,
                        role: "assistant",
                        content: text,
                    });
                    console.log("✅ Persisted assistant message");
                } catch (dbError) {
                    console.error("❌ Database error (Assistant Message):", dbError);
                }
            }

            return {
                success: true,
                text,
                sessionId: currentSessionId,
                referencedDocuments: referencedDocuments.map(doc => ({
                    documentId: doc.documentId,
                    filename: doc.filename,
                    category: doc.category,
                }))
            };
        } catch (error: any) {
            attempt++;
            console.error(`❌ Attempt ${attempt} failed:`, error.message || error);

            // Categorize error types
            const errorMessage = error.message?.toLowerCase() || "";
            const errorStatus = error.status;

            const isRateLimit = errorStatus === 429 || errorMessage.includes("429") || errorMessage.includes("quota") || errorMessage.includes("rate limit");
            const isServerOverloaded = errorStatus === 503 || errorMessage.includes("503") || errorMessage.includes("overloaded");
            const isAuthError = errorStatus === 401 || errorStatus === 403 || errorMessage.includes("api key");
            const isModelError = errorStatus === 404 || errorMessage.includes("model not found");

            // Log detailed error info
            console.error("📊 Error Details:", {
                status: errorStatus,
                message: errorMessage,
                isRateLimit,
                isAuthError,
                isModelError,
                isServerOverloaded,
            });

            // Handle authentication errors immediately
            if (isAuthError) {
                return {
                    success: false,
                    text: "API authentication failed. Please verify your GEMINI_API_KEY is valid and active.",
                };
            }

            // Handle model errors immediately
            if (isModelError) {
                return {
                    success: false,
                    text: "The AI model is not available. The API configuration may need to be updated.",
                };
            }

            // Retry for rate limits and server overload
            if ((isRateLimit || isServerOverloaded) && attempt < MAX_RETRIES) {
                const waitTime = INITIAL_DELAY * Math.pow(2, attempt - 1);
                console.log(`⏳ Retrying in ${waitTime}ms...`);
                await delay(waitTime);
                continue;
            }

            // If it's not retryable or we ran out of retries
            if (attempt === MAX_RETRIES) {
                if (isRateLimit) {
                    return {
                        success: false,
                        text: "I'm currently experiencing high demand and have reached the API quota limit. Please try again in a few moments. If this persists, consider upgrading your Gemini API tier.",
                    };
                } else if (isServerOverloaded) {
                    return {
                        success: false,
                        text: "The AI service is temporarily overloaded. Please try again in a moment.",
                    };
                } else {
                    return {
                        success: false,
                        text: `I encountered an error: ${error.message || "Unknown error"}. Please try again or check the server logs for details.`,
                    };
                }
            }
        }
    }

    // Final fallback if all retries exhausted
    return {
        success: false,
        text: "An unexpected error occurred after multiple retry attempts.",
    };
}
