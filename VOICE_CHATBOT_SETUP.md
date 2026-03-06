# 🎤 Voice Chatbot with Gemini AI - Setup Guide

## 📋 Overview
This is a voice-enabled chatbot that uses Google's Gemini AI to:
- Convert speech to text (Speech-to-Text)
- Answer questions intelligently
- Provide text responses that can be spoken using browser's text-to-speech

## 🚀 Quick Start

### 1. Get Your Gemini API Key
1. Visit: https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. Configure Environment Variables
Create a `.env` file in the root directory and add:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 3. Install Dependencies (Already Done)
The following packages have been installed:
- `@google/generative-ai` - Gemini AI SDK
- `@fastify/multipart` - For file uploads
- `multer` and `@types/multer` - File handling

### 4. Start the Server
```bash
npm run dev
```

The server will start on `http://localhost:8000` (or your configured port)

## 🎯 API Endpoints

### Base URL: `/dairy/api/voice-chatbot`

#### 1. Health Check
```
GET /dairy/api/voice-chatbot/health
```
**Response:**
```json
{
  "success": true,
  "data": {
    "status": "Voice Chatbot API is running",
    "geminiConfigured": true,
    "message": "Gemini API is configured"
  }
}
```

#### 2. Text Chat
Send a text question and get an AI response.

```
POST /dairy/api/voice-chatbot/text-chat
Content-Type: application/json

{
  "question": "What is artificial intelligence?"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "question": "What is artificial intelligence?",
    "answer": "Artificial intelligence (AI) is...",
    "note": "For voice output, use the browser's Web Speech API..."
  }
}
```

#### 3. Voice Chat (Full Flow)
Upload an audio file, get transcription and AI answer.

```
POST /dairy/api/voice-chatbot/voice-chat
Content-Type: multipart/form-data

Form Data:
- audio: [audio file] (wav, mp3, ogg, webm)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transcribedQuestion": "What is the weather today?",
    "answer": "I don't have access to real-time weather data...",
    "note": "For voice output, use the browser's Web Speech API..."
  }
}
```

#### 4. Speech to Text Only
Convert audio to text without getting an AI answer.

```
POST /dairy/api/voice-chatbot/speech-to-text
Content-Type: multipart/form-data

Form Data:
- audio: [audio file]
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transcribedText": "Hello, how are you?"
  }
}
```

## 🎨 Testing with the Demo HTML

1. Open `voice-chatbot-demo.html` in your browser
2. Click "Start Recording" to ask a question via voice
3. Or type a question in the text input
4. The AI will respond with text, and the browser will speak it aloud

**Features:**
- 🎤 Voice input (click to record)
- ⌨️ Text input
- 🔊 Voice output (automatic text-to-speech)
- 💬 Chat history display
- 🎨 Beautiful UI

## 📝 Example Usage with cURL

### Text Chat:
```bash
curl -X POST http://localhost:8000/dairy/api/voice-chatbot/text-chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What is machine learning?"}'
```

### Voice Chat:
```bash
curl -X POST http://localhost:8000/dairy/api/voice-chatbot/voice-chat \
  -F "audio=@path/to/your/audio-file.wav"
```

## 🎯 Supported Audio Formats
- WAV (`.wav`)
- MP3 (`.mp3`)
- OGG (`.ogg`)
- WebM (`.webm`)

## 🔧 Configuration

### File Size Limit
Default: 10MB
To change, edit `src/app.ts`:
```typescript
app.register(multipart, {
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB
  },
});
```

### Gemini Model
Default: `gemini-1.5-flash`
To change, edit `src/services/voice-chatbot.service.ts`:
```typescript
this.model = this.genAI.getGenerativeModel({ 
  model: "gemini-1.5-pro" // or another model
});
```

## 🔊 Text-to-Speech Options

### Option 1: Browser Web Speech API (Current Implementation)
The demo HTML uses the browser's built-in speech synthesis:
```javascript
const utterance = new SpeechSynthesisUtterance(text);
window.speechSynthesis.speak(utterance);
```

### Option 2: Google Cloud Text-to-Speech API
For production use, consider integrating Google Cloud TTS:
1. Install: `npm install @google-cloud/text-to-speech`
2. Get credentials from Google Cloud Console
3. Implement in the service

## 📂 File Structure
```
src/
├── controller/
│   └── voice-chatbot.controller.ts    # API endpoints
├── services/
│   └── voice-chatbot.service.ts       # Gemini AI logic
├── routes/
│   └── voice-chatbot.route.ts         # Route definitions
└── app.ts                             # Main app (multipart config)

voice-chatbot-demo.html                # Demo frontend
.env.example                           # Environment template
```

## ⚠️ Important Notes

1. **API Key Security**: Never commit your `.env` file to Git
2. **Rate Limits**: Gemini AI has rate limits on free tier
3. **Audio Quality**: Better quality audio = better transcription
4. **Browser Compatibility**: Web Speech API works best in Chrome

## 🐛 Troubleshooting

### "GEMINI_API_KEY is not configured"
- Ensure `.env` file exists in root directory
- Check that `GEMINI_API_KEY=your_key` is set
- Restart the server after adding the key

### "Error accessing microphone"
- Grant browser permission to access microphone
- Use HTTPS or localhost (required for microphone access)

### "Failed to transcribe audio"
- Check audio format is supported
- Ensure file size is under 10MB
- Verify Gemini API key is valid

## 🎉 Next Steps

1. **Add Authentication**: Protect endpoints with JWT tokens
2. **Add Rate Limiting**: Prevent API abuse
3. **Implement Actual TTS**: Use Google Cloud TTS for better voice output
4. **Add Conversation History**: Store chat history in database
5. **Multilingual Support**: Detect and respond in multiple languages

## 📚 Resources
- [Gemini API Documentation](https://ai.google.dev/docs)
- [Fastify Documentation](https://fastify.dev/)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)

---
**Created by**: Voice Chatbot Setup Script
**Date**: January 2026
