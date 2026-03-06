import { FastifyInstance } from "fastify";
import GeminiChatController from "../controller/gemini-chat.controller";

export default async function chatRoutes(fastify: FastifyInstance) {
    // Health check
    fastify.get("/health", GeminiChatController.health);

    // Start new chat session
    fastify.post("/session/new", GeminiChatController.startNewSession);

    // Send message in a session
    fastify.post("/message", GeminiChatController.sendMessage);

    // Get chat history
    fastify.get("/history/:sessionId", GeminiChatController.getChatHistory);

    // Clear chat history (restart conversation)
    fastify.delete("/history/:sessionId", GeminiChatController.clearChatHistory);

    // Quick question (no session)
    fastify.post("/ask", GeminiChatController.askQuestion);
}
