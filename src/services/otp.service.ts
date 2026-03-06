import axios from 'axios';
import dotenv from 'dotenv';
import logger from '../plugins/logger-plugins';
import User from '../models/user.model';
import emailService from '../services/brevo-email.service';
import AuthService from '../services/auth.service';
import { TEMPLATES } from '../constant/email-notification-template.constant';
import UserMapping from '../models/user-mapping.model';
import Client from '../models/client.model';

dotenv.config({ quiet: true });

type OtpRecord = {
  otp: string;
  expiresAt: number;
};

class OtpService {
  private instanceId: string;
  private token: string;
  private apiUrl: string;

  // In-memory OTP store: phone -> OTP record
  private otpStore: Map<string, OtpRecord> = new Map();

  constructor() {
    this.instanceId = process.env.GREEN_API_ID ?? '7105276326';
    this.token = process.env.GREEN_API_TOKEN ?? '1238020a6a1646629d91174be9d9211b17a46ad375a749d192';

    if (!this.instanceId || !this.token) {
      throw new Error('GREEN_API_ID and GREEN_API_TOKEN must be set in environment variables.');
    }

    this.apiUrl = `https://api.greenapi.com/waInstance${this.instanceId}/sendMessage/${this.token}`;
  }

  // Send OTP and store it
  // async sendOtp(phone: string): Promise<boolean> {
  //   const otp = this.generate6DigitOtp();
  //   const expiresInMs = 5 * 60 * 1000; // 5 minutes
  //   const expiresAt = Date.now() + expiresInMs;

  //   // Store OTP
  //   this.otpStore.set(phone, { otp, expiresAt });
  //   logger.info({ message: 'OTP stored in memory', phone, otp });

  //   const payload = {
  //     chatId: `${phone}@c.us`,
  //     message: `Your OTP code is: ${otp}. It is valid for 5 minutes.`
  //   };

  //   try {
  //     const res = await axios.post(this.apiUrl, payload, {
  //       headers: { 'Content-Type': 'application/json' }
  //     });

  //     if (res.data && res.data.idMessage) {
  //       logger.info({ message: 'OTP sent successfully', phone });
  //       return true;
  //     } else {
  //       logger.error({ message: 'OTP not sent', phone, data: res.data });
  //       return false;
  //     }
  //   } catch (error: any) {
  //     logger.error({
  //       message: 'Green API error',
  //       phone,
  //       error: {
  //         status: error.response?.status,
  //         data: error.response?.data
  //       }
  //     });
  //     return false;
  //   }
  // }


  async sendOtp(phone: string): Promise<boolean> {
    const otp = this.generate6DigitOtp();
    const expiresAt = Date.now() + 5 * 60_000;

    this.otpStore.set(phone, { otp, expiresAt });
    logger.info({ message: 'OTP stored', phone });  // avoid logging OTP in prod

    const clean = phone.replace(/\D/g, '').replace(/^0+/, '');
    if (!/^\d{8,15}$/.test(clean)) {
      logger.error({ message: 'Invalid phone format', phone });
      return false;
    }
    const to = `${clean}@c.us`;

    const payload = new URLSearchParams({
      token: process.env.ULTRAMSG_TOKEN!,
      to,
      body: `Your OTP code is: ${otp}. It expires in 5 minutes.`,
      priority: '0',        // prioritize OTP
      referenceId: `otp_${phone}_${Date.now()}`
    });

    try {
      const res = await axios.post(
        `https://api.ultramsg.com/${process.env.ULTRAMSG_INSTANCE}/messages/chat`,
        payload.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );
      logger.info({ message: 'UltraMsg response', data: res.data });

      if (res.data && res.data.id) {
        logger.info({ message: 'OTP sent', phone });
        return true;
      } else {
        logger.error({ message: 'Failed to send OTP', phone, data: res.data });
        return false;
      }
    } catch (err: any) {
      logger.error({
        message: 'UltraMsg API error',
        phone,
        error: {
          status: err.response?.status,
          data: err.response?.data,
          message: err.message
        }
      });
      return false;
    }
  }

  // Validate OTP
  validateOtp(phone: string, inputOtp: string): boolean {
    const record = this.otpStore.get(phone);
    if (!record) return false;

    const { otp, expiresAt } = record;
    const isExpired = Date.now() > expiresAt;

    if (isExpired) {
      this.otpStore.delete(phone);
      logger.warn({ message: 'OTP expired', phone });
      return false;
    }

    const isValid = otp === inputOtp;
    if (isValid) {
      this.otpStore.delete(phone); // Clean up used OTP
      logger.info({ message: 'OTP validated successfully', phone });
    } else {
      logger.warn({ message: 'Invalid OTP entered', phone, inputOtp });
    }

    return isValid;
  }

  private generate6DigitOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async sendOtpViaEmail(phone: string) {
    try {
      let user = await User.findOne({ where: { phone } });
      if (!user) {
        logger.warn({ message: 'Phone number not registered', phone });
        return false;
      }
      console.log('User found for OTP:', user.email);
      const otp = this.generate6DigitOtp();
      console.log("otp", otp);

      user.update({ otp, otp_expires_at: new Date(Date.now() + 5 * 60_000), updated_at: new Date() });
      logger.info({ message: 'OTP generated and stored in DB', phone, email: user.email });

      const usermapping = await UserMapping.findOne({ where: { user_id: user.id }, include: [{ model: Client, as: 'client' }] });
      const planData = usermapping?.get({ plain: true });
      const message = replaceTemplate(
        TEMPLATES.OTP.template,
        {
          name: user.first_name,
          otp,
          CompanyName: planData?.client?.client_name,
          minutes: "5"
        }
      );
     const notification = await emailService.sendEmailUsingBrevo({
        to: user.email,
        subject: "Your OTP Code",
        htmlContent: message,
        textContent: message.replace(/<[^>]+>/g, '') 
      });

      if (!notification.success) {
        logger.error({ message: 'Failed to send OTP email', phone, email: user.email, notification });
        return {
          success: false,
          message: 'Failed to send OTP via email'
        };
      }

      logger.info({ message: 'OTP email sent successfully', phone, email: user.email });
      return {
        success: true,
        message: 'OTP sent successfully'
      };
    }
    catch (error: any) {
      console.log('Error sending OTP via email:', error.message);
      logger.error({ message: 'Failed to send OTP via email', phone, error });
      return {
        success: false,
        message: error.message ||'Failed to send OTP via email'
      };
    }
  }

  async validateOtpViaEmail(phone: string, otp: string) {
    try {
      const user: any= await User.findOne({
         where: { phone },
         include: [
          {
            model: UserMapping,
            as: 'user_mappings',
            required: true,
            attributes: ['client_id', 'role_id']
          }
         ]
         });
      if (!user) {
        return { success: false, message: "Phone number not registered" };
      }
      if (user.otp !== otp) {
        return { success: false, message: "Invalid OTP" };
      }
      if (!user.otp_expires_at || new Date() > user.otp_expires_at) {
        return { success: false, message: "OTP has expired" };
      }
      user.otp = null;
      user.otp_expires_at = null;
      await user.save();

      const token = await AuthService.generateToken(user.id,  user?.user_mappings?.[0]?.client_id, user?.user_mappings?.[0]?.role_id, user.email);      
      return {
        success: true,
        message: "User logged in successfully",
        email: { email: user.email },
        token,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Error validating OTP"
      };
    }
  }

}

function replaceTemplate(template: string, data: Record<string, string>) {
  return template.replace(/{{(.*?)}}/g, (_, key) => data[key] || "");
}


// console.log(message);
export default new OtpService();
