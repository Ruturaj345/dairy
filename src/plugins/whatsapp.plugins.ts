import axios from 'axios';
import { config } from '../config/env.config';
import { WhatsappMessage, MessagePayload } from '../interfaces/whatsapp.interface';
import logger from '../plugins/logger-plugins';

export class WhatsappService {
  private apiBaseUrl: string;
  private idInstance: string;
  private apiTokenInstance: string;

  constructor() {
    if (!config.group1.idInstance) {
      throw new Error('idInstance is not defined in config.group1');
    }
    this.idInstance = config.group1.idInstance;
    if (!config.group1.apiTokenInstance) {
      throw new Error('apiTokenInstance is not defined in config.group1');
    }
    this.apiTokenInstance = config.group1.apiTokenInstance;
    this.apiBaseUrl = `https://api.green-api.com/waInstance${this.idInstance}`;
    
    logger.debug({ apiBaseUrl: this.apiBaseUrl }, 'Green API WhatsApp service initialized');
  }

  private maskPhone(phone: string): string {
    return phone.replace(/(\d{2})\d{5}(\d{2})/, '$1*****$2');
  }

  private async post(endpoint: string, data: object) {
    return axios.post(`${this.apiBaseUrl}/${endpoint}/${this.apiTokenInstance}`, data, {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  async sendSms(phoneNumber: string, message: string): Promise<boolean> {
    logger.info({ phone: this.maskPhone(phoneNumber) }, 'Sending SMS via Green API');

    const data = {
      chatId: `${phoneNumber}@c.us`,
      message
    };

    try {
      await this.post('sendMessage', data);
      logger.info({ phone: this.maskPhone(phoneNumber) }, 'SMS sent successfully via Green API');
      return true;
    } catch (error) {
      logger.error({ phone: this.maskPhone(phoneNumber), error }, 'Error sending SMS via Green API');
      return false;
    }
  }

  async sendMessage(
    toNumber: string,
    messageType: string,
    otp?: string,
    body?: string,
    image?: string,
    video?: string,
    contact?: string,
    address?: string,
    lat?: string,
    lng?: string,
    filename?: string,
    document?: string,
    caption?: string
  ): Promise<string> {
    const chatId = `${toNumber}@c.us`;
    logger.info({ phone: this.maskPhone(toNumber), messageType }, 'Sending Green API WhatsApp message');

    try {
      switch (messageType) {
        case 'message':
        case 'otp':
          const text = messageType === 'otp'
            ? `Your verification code is: ${otp}. This OTP is valid for ${process.env.OTP_EXPIRY || 5} minutes.`
            : body;
          await this.post('sendMessage', { chatId, message: text });
          break;

        case 'image':
          await this.post('sendFileByUrl', {
            chatId,
            urlFile: image,
            fileName: caption || 'image.jpg',
            caption
          });
          break;

        case 'video':
          await this.post('sendFileByUrl', {
            chatId,
            urlFile: video,
            fileName: caption || 'video.mp4',
            caption
          });
          break;

        case 'document':
          await this.post('sendFileByUrl', {
            chatId,
            urlFile: document,
            fileName: filename || 'document.pdf',
            caption
          });
          break;

        case 'location':
          await this.post('sendLocation', {
            chatId,
            latitude: lat,
            longitude: lng,
            nameLocation: address || 'Location'
          });
          break;

        default:
          await this.post('sendMessage', { chatId, message: 'Unsupported message type' });
          break;
      }

      logger.info({ phone: this.maskPhone(toNumber), messageType }, 'Green API message sent');
      return 'OK';
    } catch (error) {
      logger.error({ phone: this.maskPhone(toNumber), messageType, error }, 'Green API error');
      throw error;
    }
  }

  async sendNotification(phoneNumber: string, message: string): Promise<string> {
    const chatId = `${phoneNumber}@c.us`;
    logger.info({ phone: this.maskPhone(phoneNumber), messageLength: message.length }, 'Sending Green API notification');

    try {
      const res = await this.post('sendMessage', { chatId, message });
      logger.info({ phone: this.maskPhone(phoneNumber) }, 'Green API notification sent');
      return JSON.stringify(res.data);
    } catch (error) {
      logger.error({ phone: this.maskPhone(phoneNumber), error }, 'Green API error sending notification');
      throw error;
    }
  }

  async sendMultipleMessages(
    messages: WhatsappMessage[],
    priority = 10,
    sendDelay = 10
  ): Promise<void> {
    logger.info({ messageCount: messages.length }, 'Sending multiple Green API messages');

    for (const message of messages) {
      await this.sendSingleMessage(message.type, message.payload);
      await new Promise(resolve => setTimeout(resolve, sendDelay * 1000));
    }

    logger.info({ messageCount: messages.length }, 'All Green API messages sent');
  }

  private async sendSingleMessage(type: string, payload: MessagePayload): Promise<void> {
    const chatId = `${payload.to}@c.us`;
    logger.debug({ type, recipient: this.maskPhone(payload.to) }, 'Sending single Green API message');

    switch (type) {
      case 'message':
        await this.post('sendMessage', { chatId, message: payload.body });
        break;

      case 'image':
        await this.post('sendFileByUrl', {
          chatId,
          urlFile: payload.image,
          fileName: payload.caption || 'image.jpg',
          caption: payload.caption
        });
        break;

      case 'document':
        await this.post('sendFileByUrl', {
          chatId,
          urlFile: payload.document,
          fileName: payload.filename || 'document.pdf',
          caption: payload.caption
        });
        break;

      case 'location':
        await this.post('sendLocation', {
          chatId,
          latitude: payload.lat,
          longitude: payload.lng,
          nameLocation: payload.address
        });
        break;

      default:
        await this.post('sendMessage', { chatId, message: 'Unknown message type' });
        break;
    }
  }
}

export const whatsappService = new WhatsappService();
