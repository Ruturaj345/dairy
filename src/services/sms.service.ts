/**
 * Mock SMS Service
 * Currently logs messages to the console.
 * Can be extended to use providers like Twilio, AWS SNS, etc.
 */
export class SmsService {
    /**
     * Sends an SMS to the specified phone number.
     * @param phoneNumber The recipient's phone number
     * @param message The message content
     */
    static async sendSMS(phoneNumber: string, message: string): Promise<void> {
        console.log(`[Mock SMS] ---------------------------------------------------`);
        console.log(`[Mock SMS] To: ${phoneNumber}`);
        console.log(`[Mock SMS] Message: ${message}`);
        console.log(`[Mock SMS] ---------------------------------------------------`);

        // Simulate API delay
        // await new Promise(resolve => setTimeout(resolve, 100));

        return Promise.resolve();
    }
}
