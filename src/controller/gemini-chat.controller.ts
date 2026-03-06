import { FastifyReply, FastifyRequest } from "fastify";
import ChatService from "../services/chat.service";

class GeminiChatController {
    async startNewSession(req: FastifyRequest, reply: FastifyReply) {
        try {
            const sessionId = await ChatService.startNewSession();
            return reply.status(200).send({
                success: true,
                data: { sessionId, message: "New chat session started" },
            });
        } catch (error: any) {
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to start new session",
            });
        }
    }

    async sendMessage(req: FastifyRequest, reply: FastifyReply) {
        try {
            const body: any = req.body;
            if (!body?.sessionId || !body?.message) {
                return reply.status(400).send({
                    success: false,
                    message: "sessionId and message are required",
                });
            }

            const result = await ChatService.sendMessage(body.sessionId, body.message);
            return reply.status(200).send({
                success: true,
                data: {
                    sessionId: result.sessionId,
                    response: result.assistantMessage.content,
                },
            });
        } catch (error: any) {
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to send message",
            });
        }
    }

    async getChatHistory(req: FastifyRequest, reply: FastifyReply) {
        try {
            const params: any = req.params;
            const history = ChatService.getChatHistory(params.sessionId);
            return reply.status(200).send({
                success: true,
                data: { sessionId: params.sessionId, messages: history },
            });
        } catch (error: any) {
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to get chat history",
            });
        }
    }

    async clearChatHistory(req: FastifyRequest, reply: FastifyReply) {
        try {
            const params: any = req.params;
            await ChatService.clearChatHistory(params.sessionId);
            return reply.status(200).send({
                success: true,
                data: { message: "Chat history cleared" },
            });
        } catch (error: any) {
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to clear chat history",
            });
        }
    }

    async askQuestion(req: FastifyRequest, reply: FastifyReply) {
        try {
            const body: any = req.body;
            if (!body?.question) {
                return reply.status(400).send({
                    success: false,
                    message: "question is required",
                });
            }
            const answer = await ChatService.askQuestion(body.question);
            return reply.status(200).send({
                success: true,
                data: { question: body.question, answer },
            });
        } catch (error: any) {
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to get answer",
            });
        }
    }

    async health(req: FastifyRequest, reply: FastifyReply) {
        return reply.status(200).send({
            success: true,
            data: { status: "Chat API is running", geminiConfigured: !!process.env.GEMINI_API_KEY },
        });
    }
}

export default new GeminiChatController();
