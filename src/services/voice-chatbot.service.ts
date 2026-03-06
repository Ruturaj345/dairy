import { GoogleGenerativeAI } from "@google/generative-ai";
import * as fs from "fs";
import * as path from "path";

class VoiceChatbotService {
    private genAI: GoogleGenerativeAI;
    private model: any;

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not configured in environment variables");
        }
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    }

    /**
     * Convert audio file to text using Gemini AI
     */
    async speechToText(audioFilePath: string): Promise<string> {
        try {
            // Read the audio file
            const audioData = fs.readFileSync(audioFilePath);
            const base64Audio = audioData.toString("base64");

            // Determine MIME type based on file extension
            const ext = path.extname(audioFilePath).toLowerCase();
            let mimeType = "audio/wav";
            if (ext === ".mp3") mimeType = "audio/mp3";
            else if (ext === ".ogg") mimeType = "audio/ogg";
            else if (ext === ".webm") mimeType = "audio/webm";

            // Use Gemini to transcribe audio
            const result = await this.model.generateContent([
                {
                    inlineData: {
                        mimeType: mimeType,
                        data: base64Audio,
                    },
                },
                {
                    text: "Please transcribe this audio to text. Provide only the transcribed text without any additional explanation.",
                },
            ]);

            const response = await result.response;
            const transcribedText = response.text();

            return transcribedText.trim();
        } catch (error: any) {
            console.error("Error in speech to text:", error);
            throw new Error(`Failed to transcribe audio: ${error.message}`);
        }
    }

    /**
     * Get AI response to a text question
     */
    async getAnswer(question: string): Promise<string> {
        try {
            const result = await this.model.generateContent(question);
            const response = await result.response;
            const answer = response.text();

            return answer;
        } catch (error: any) {
            console.error("Error getting AI answer:", error);
            throw new Error(`Failed to get AI answer: ${error.message}`);
        }
    }

    /**
     * Convert text to speech using Gemini AI
     * Note: Gemini doesn't natively support TTS, so we'll return audio instructions
     * For actual TTS, you might want to use Google Cloud Text-to-Speech API
     */
    async textToSpeech(text: string): Promise<{ text: string; audioUrl?: string }> {
        try {
            // Gemini AI doesn't directly support text-to-speech
            // You would need to integrate with Google Cloud Text-to-Speech API
            // For now, we'll return the text and suggest using browser's Web Speech API
            
            return {
                text: text,
                audioUrl: undefined, // Would contain audio URL if using TTS service
            };
        } catch (error: any) {
            console.error("Error in text to speech:", error);
            throw new Error(`Failed to convert text to speech: ${error.message}`);
        }
    }

    /**
     * Complete voice chat flow: audio question -> text answer -> audio response data
     */
    async processVoiceChat(audioFilePath: string): Promise<{
        transcribedQuestion: string;
        answer: string;
        audioData?: string;
    }> {
        try {
            // Step 1: Convert voice to text
            const transcribedQuestion = await this.speechToText(audioFilePath);

            // Step 2: Get AI answer
            const answer = await this.getAnswer(transcribedQuestion);

            // Step 3: Convert answer to speech (text response for now)
            const speechData = await this.textToSpeech(answer);

            return {
                transcribedQuestion,
                answer: speechData.text,
                audioData: speechData.audioUrl,
            };
        } catch (error: any) {
            console.error("Error in voice chat processing:", error);
            throw new Error(`Voice chat processing failed: ${error.message}`);
        } finally {
            // Clean up uploaded audio file
            try {
                if (fs.existsSync(audioFilePath)) {
                    fs.unlinkSync(audioFilePath);
                }
            } catch (cleanupError) {
                console.error("Error cleaning up audio file:", cleanupError);
            }
        }
    }

    /**
     * Simple text chat without voice
     */
    async textChat(question: string): Promise<string> {
        try {
            return await this.getAnswer(question);
        } catch (error: any) {
            throw new Error(`Text chat failed: ${error.message}`);
        }
    }
}

export default new VoiceChatbotService();
