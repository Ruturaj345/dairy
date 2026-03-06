import { FastifyInstance } from "fastify";
import VoiceChatbotController from "../controller/voice-chatbot.controller";

export default async function voiceChatbotRoutes(
    fastify: FastifyInstance
) {
    // Health check
    fastify.get(
        "/health",
        VoiceChatbotController.health
    );

    // Voice chat - upload audio, get transcription and answer
    fastify.post(
        "/voice-chat",
        VoiceChatbotController.voiceChat
    );

    // Text chat - send question, get answer
    fastify.post(
        "/text-chat",
        VoiceChatbotController.textChat
    );

    // Speech to text only
    fastify.post(
        "/speech-to-text",
        VoiceChatbotController.speechToText
    );
}
