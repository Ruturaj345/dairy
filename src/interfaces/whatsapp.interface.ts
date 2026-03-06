export interface MessagePayload {
    to: string;
    body?: string;
    image?: string;
    caption?: string;
    document?: string;
    filename?: string;
    audio?: string;
    video?: string;
    contact?: string;
    address?: string;
    lat?: string;
    lng?: string;
}

export interface WhatsappMessage {
    type: 'chat' | 'image' | 'document' | 'audio' | 'video' | 'contact' | 'location';
    payload: MessagePayload;
}