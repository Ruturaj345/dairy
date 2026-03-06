import { GoogleGenerativeAI } from "@google/generative-ai";

interface ChatMessage {
    role: "user" | "assistant";
    content: string;
    timestamp?: Date;
}

interface ChatHistory {
    sessionId: string;
    messages: ChatMessage[];
}

class ChatService {
    private genAI: GoogleGenerativeAI;
    private model: any;
    private chatSessions: Map<string, any>;
    private chatHistories: Map<string, ChatHistory>;

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not configured in environment variables");
        }
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ 
            model: "gemini-3-flash-preview",
            generationConfig: {
                temperature: 0.9,
                topK: 1,
                topP: 1,
                maxOutputTokens: 2048,
            },
        });
        this.chatSessions = new Map();
        this.chatHistories = new Map();
    }

    /**
     * Generate a unique session ID
     */
    generateSessionId(): string {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Start a new chat session
     */
    async startNewSession(sessionId?: string): Promise<string> {
        const id = sessionId || this.generateSessionId();
        
        const chat = this.model.startChat({
            history: [],
            generationConfig: {
                temperature: 0.9,
                topK: 1,
                topP: 1,
                maxOutputTokens: 2048,
            },
        });

        this.chatSessions.set(id, chat);
        this.chatHistories.set(id, {
            sessionId: id,
            messages: [],
        });

        return id;
    }

    /**
     * Send a message and get response
     */
    async sendMessage(sessionId: string, message: string): Promise<{
        sessionId: string;
        userMessage: ChatMessage;
        assistantMessage: ChatMessage;
        conversationHistory: ChatMessage[];
    }> {
        try {
            // Get or create chat session
            let chat = this.chatSessions.get(sessionId);
            if (!chat) {
                await this.startNewSession(sessionId);
                chat = this.chatSessions.get(sessionId);
            }

            // Get chat history
            let history = this.chatHistories.get(sessionId);
            if (!history) {
                history = {
                    sessionId,
                    messages: [],
                };
                this.chatHistories.set(sessionId, history);
            }

            // Add user message to history
            const userMessage: ChatMessage = {
                role: "user",
                content: message,
                timestamp: new Date(),
            };
            history.messages.push(userMessage);

            // Send message and get response
            const result = await chat.sendMessage(message);
            const response = await result.response;
            const assistantText = response.text();

            // Add assistant message to history
            const assistantMessage: ChatMessage = {
                role: "assistant",
                content: assistantText,
                timestamp: new Date(),
            };
            history.messages.push(assistantMessage);

            return {
                sessionId,
                userMessage,
                assistantMessage,
                conversationHistory: history.messages,
            };
        } catch (error: any) {
            console.error("Error sending message:", error);
            throw new Error(`Failed to send message: ${error.message}`);
        }
    }

    /**
     * Get chat history for a session
     */
    getChatHistory(sessionId: string): ChatMessage[] {
        const history = this.chatHistories.get(sessionId);
        return history ? history.messages : [];
    }

    /**
     * Clear chat history for a session
     */
    async clearChatHistory(sessionId: string): Promise<void> {
        this.chatSessions.delete(sessionId);
        this.chatHistories.delete(sessionId);
        // Create a new session with the same ID
        await this.startNewSession(sessionId);
    }

    /**
     * Delete a chat session
     */
    deleteSession(sessionId: string): void {
        this.chatSessions.delete(sessionId);
        this.chatHistories.delete(sessionId);
    }

    /**
     * Get all active sessions
     */
    getActiveSessions(): string[] {
        return Array.from(this.chatSessions.keys());
    }

    /**
     * Simple one-time question (no session)
     */
    async askQuestion(question: string): Promise<string> {
        try {
            const result = await this.model.generateContent(question);
            const response = await result.response;
            return response.text();
        } catch (error: any) {
            console.error("Error asking question:", error);
            throw new Error(`Failed to get answer: ${error.message}`);
        }
    }
}

export default new ChatService();
