/**
 * Test script for Voice Chatbot API
 * Run: ts-node test-voice-chatbot.ts
 */

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_BASE_URL = 'http://localhost:8000/dairy/api/voice-chatbot';

// Test 1: Health Check
async function testHealthCheck() {
    console.log('\n📋 Test 1: Health Check');
    console.log('='.repeat(50));
    
    try {
        const response = await axios.get(`${API_BASE_URL}/health`);
        console.log('✅ Status:', response.data.success ? 'SUCCESS' : 'FAILED');
        console.log('📊 Response:', JSON.stringify(response.data, null, 2));
    } catch (error: any) {
        console.error('❌ Error:', error.message);
    }
}

// Test 2: Text Chat
async function testTextChat() {
    console.log('\n💬 Test 2: Text Chat');
    console.log('='.repeat(50));
    
    const questions = [
        "What is artificial intelligence?",
        "Explain quantum computing in simple terms",
        "What are the benefits of organic dairy farming?"
    ];

    for (const question of questions) {
        console.log(`\n❓ Question: ${question}`);
        
        try {
            const response = await axios.post(`${API_BASE_URL}/text-chat`, {
                question: question
            });
            
            if (response.data.success) {
                console.log('✅ Answer:', response.data.data.answer.substring(0, 150) + '...');
            } else {
                console.log('❌ Failed:', response.data.message);
            }
        } catch (error: any) {
            console.error('❌ Error:', error.message);
        }
    }
}

// Test 3: Voice Chat (if you have an audio file)
async function testVoiceChat(audioFilePath?: string) {
    console.log('\n🎤 Test 3: Voice Chat');
    console.log('='.repeat(50));
    
    if (!audioFilePath) {
        console.log('⚠️  Skipped: No audio file provided');
        console.log('To test voice chat:');
        console.log('1. Record an audio file (WAV, MP3, OGG, or WebM)');
        console.log('2. Run: testVoiceChat("path/to/your/audio.wav")');
        return;
    }

    if (!fs.existsSync(audioFilePath)) {
        console.error('❌ Audio file not found:', audioFilePath);
        return;
    }

    try {
        const FormData = require('form-data');
        const form = new FormData();
        form.append('audio', fs.createReadStream(audioFilePath));

        const response = await axios.post(`${API_BASE_URL}/voice-chat`, form, {
            headers: form.getHeaders()
        });

        if (response.data.success) {
            console.log('✅ Transcribed Question:', response.data.data.transcribedQuestion);
            console.log('✅ AI Answer:', response.data.data.answer.substring(0, 150) + '...');
        } else {
            console.log('❌ Failed:', response.data.message);
        }
    } catch (error: any) {
        console.error('❌ Error:', error.message);
    }
}

// Test 4: Performance Test
async function testPerformance() {
    console.log('\n⚡ Test 4: Performance Test');
    console.log('='.repeat(50));
    
    const iterations = 5;
    const question = "Hello, how are you?";
    const times: number[] = [];

    for (let i = 1; i <= iterations; i++) {
        const startTime = Date.now();
        
        try {
            await axios.post(`${API_BASE_URL}/text-chat`, { question });
            const endTime = Date.now();
            const duration = endTime - startTime;
            times.push(duration);
            console.log(`✅ Request ${i}/${iterations}: ${duration}ms`);
        } catch (error: any) {
            console.error(`❌ Request ${i} failed:`, error.message);
        }
    }

    if (times.length > 0) {
        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        const minTime = Math.min(...times);
        const maxTime = Math.max(...times);
        
        console.log('\n📊 Performance Summary:');
        console.log(`   Average: ${avgTime.toFixed(2)}ms`);
        console.log(`   Min: ${minTime}ms`);
        console.log(`   Max: ${maxTime}ms`);
    }
}

// Test 5: Error Handling
async function testErrorHandling() {
    console.log('\n🔧 Test 5: Error Handling');
    console.log('='.repeat(50));
    
    // Test empty question
    console.log('\n❓ Test: Empty question');
    try {
        const response = await axios.post(`${API_BASE_URL}/text-chat`, {
            question: ""
        });
        console.log('Response:', response.data);
    } catch (error: any) {
        if (error.response) {
            console.log('✅ Correctly handled:', error.response.data.message);
        } else {
            console.error('❌ Error:', error.message);
        }
    }

    // Test missing question field
    console.log('\n❓ Test: Missing question field');
    try {
        const response = await axios.post(`${API_BASE_URL}/text-chat`, {});
        console.log('Response:', response.data);
    } catch (error: any) {
        if (error.response) {
            console.log('✅ Correctly handled:', error.response.data.message);
        } else {
            console.error('❌ Error:', error.message);
        }
    }
}

// Run all tests
async function runAllTests(audioFilePath?: string) {
    console.log('\n🚀 Voice Chatbot API Test Suite');
    console.log('='.repeat(50));
    console.log('Base URL:', API_BASE_URL);
    console.log('Time:', new Date().toISOString());
    
    await testHealthCheck();
    await testTextChat();
    await testVoiceChat(audioFilePath);
    await testPerformance();
    await testErrorHandling();
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ All tests completed!');
    console.log('='.repeat(50) + '\n');
}

// Export for use as module
export {
    testHealthCheck,
    testTextChat,
    testVoiceChat,
    testPerformance,
    testErrorHandling,
    runAllTests
};

// Run if executed directly
if (require.main === module) {
    // Optional: Pass path to audio file as command line argument
    const audioFilePath = process.argv[2];
    runAllTests(audioFilePath);
}
