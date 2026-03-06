import { FastifyReply, FastifyRequest } from "fastify";
import VoiceChatbotService from "../services/voice-chatbot.service";
import * as fs from "fs";
import * as path from "path";
import { pipeline } from "stream";
import { promisify } from "util";

const pump = promisify(pipeline);

class VoiceChatbotController {
    /**
     * Handle voice chat - upload audio file, get transcription and AI answer
     * POST /voice-chatbot/voice-chat
     * Body: multipart/form-data with 'audio' file field
     */
    async voiceChat(req: FastifyRequest, reply: FastifyReply) {
        try {
            const data: any = await req.file();

            if (!data) {
                return reply.status(400).send({
                    success: false,
                    message: "No audio file provided. Please upload an audio file.",
                });
            }

            // Create uploads directory if it doesn't exist
            const uploadsDir = path.join(process.cwd(), "uploads", "voice");
            if (!fs.existsSync(uploadsDir)) {
                fs.mkdirSync(uploadsDir, { recursive: true });
            }

            // Generate unique filename
            const filename = `voice_${Date.now()}_${data.filename}`;
            const filepath = path.join(uploadsDir, filename);

            // Save the uploaded file
            await pump(data.file, fs.createWriteStream(filepath));

            // Process voice chat
            const result = await VoiceChatbotService.processVoiceChat(filepath);

            return reply.status(200).send({
                success: true,
                data: {
                    transcribedQuestion: result.transcribedQuestion,
                    answer: result.answer,
                    note: "For voice output, use the browser's Web Speech API (window.speechSynthesis) or integrate Google Cloud Text-to-Speech API",
                },
            });
        } catch (error: any) {
            console.error("Voice chat error:", error);
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to process voice chat",
            });
        }
    }

    /**
     * Handle text chat - send text question, get AI answer
     * POST /voice-chatbot/text-chat
     * Body: { "question": "Your question here" }
     */
    async textChat(req: FastifyRequest, reply: FastifyReply) {
        try {
            const body: any = req.body;

            if (!body?.question) {
                return reply.status(400).send({
                    success: false,
                    message: "Question is required",
                });
            }

            const answer = await VoiceChatbotService.textChat(body.question);

            return reply.status(200).send({
                success: true,
                data: {
                    question: body.question,
                    answer: answer,
                    note: "For voice output, use the browser's Web Speech API (window.speechSynthesis) or integrate Google Cloud Text-to-Speech API",
                },
            });
        } catch (error: any) {
            console.error("Text chat error:", error);
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to process text chat",
            });
        }
    }

    /**
     * Speech to text only
     * POST /voice-chatbot/speech-to-text
     * Body: multipart/form-data with 'audio' file field
     */
    async speechToText(req: FastifyRequest, reply: FastifyReply) {
        try {
            const data: any = await req.file();

            if (!data) {
                return reply.status(400).send({
                    success: false,
                    message: "No audio file provided",
                });
            }

            // Create uploads directory if it doesn't exist
            const uploadsDir = path.join(process.cwd(), "uploads", "voice");
            if (!fs.existsSync(uploadsDir)) {
                fs.mkdirSync(uploadsDir, { recursive: true });
            }

            // Generate unique filename
            const filename = `stt_${Date.now()}_${data.filename}`;
            const filepath = path.join(uploadsDir, filename);

            // Save the uploaded file
            await pump(data.file, fs.createWriteStream(filepath));

            // Transcribe audio
            const transcribedText = await VoiceChatbotService.speechToText(filepath);

            // Clean up file
            if (fs.existsSync(filepath)) {
                fs.unlinkSync(filepath);
            }

            return reply.status(200).send({
                success: true,
                data: {
                    transcribedText: transcribedText,
                },
            });
        } catch (error: any) {
            console.error("Speech to text error:", error);
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to transcribe audio",
            });
        }
    }

    /**
     * Health check endpoint
     * GET /voice-chatbot/health
     */
    async health(req: FastifyRequest, reply: FastifyReply) {
        try {
            const hasApiKey = !!process.env.GEMINI_API_KEY;

            return reply.status(200).send({
                success: true,
                data: {
                    status: "Voice Chatbot API is running",
                    geminiConfigured: hasApiKey,
                    message: hasApiKey
                        ? "Gemini API is configured"
                        : "Please set GEMINI_API_KEY in environment variables",
                },
            });
        } catch (error: any) {
            return reply.status(500).send({
                success: false,
                message: error.message || "Health check failed",
            });
        }
    }
}

export default new VoiceChatbotController();
