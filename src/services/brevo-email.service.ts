import axios from "axios";

export interface SendEmailPayload {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

class BrevoEmailService {
  private apiKey: string;
  private baseUrl = "https://api.brevo.com/v3";

  constructor() {
    this.apiKey = process.env.BREVO_API_KEY || "";

    if (!this.apiKey) {
      throw new Error("BREVO_API_KEY is missing in environment");
    }
  }

  async sendEmailUsingBrevo(payload: SendEmailPayload) {
    try {
      if (!payload.to || !payload.subject || !payload.htmlContent) {
        throw new Error("Missing required email fields");
      }

      const response = await axios.post(
        `${this.baseUrl}/smtp/email`,
        {
          sender: {
            name: process.env.BREVO_SENDER_NAME || "Your App",
            email: process.env.BREVO_SENDER_EMAIL || "no-reply@yourdomain.com",
          },
          to: [
            {
              email: payload.to,
            },
          ],
          subject: payload.subject,
          htmlContent: payload.htmlContent,
          textContent: payload.textContent || "",
        },
        {
          headers: {
            "api-key": this.apiKey.trim(),
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
        }
      );

      return {
        success: true,
        messageId: response.data?.messageId,
      };

    } catch (error: any) {
      console.error("Brevo Error Response:", error?.response?.data);

      throw new Error(
        error?.response?.data?.message ||
        error?.response?.data?.code ||
        error?.message ||
        "Brevo email send failed"
      );
    }
  }
}

export default new BrevoEmailService();