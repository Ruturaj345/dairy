import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import otpService from '../services/otp.service';
import User from '../models/user.model';



class WhatsAppController {
    async senOtpOnWhatsapp(request: FastifyRequest, reply: FastifyReply) {
        const body = request.body as { phone: string };

        // if (!body.phone || !/^91\d{10}$/.test(body.phone)) {
        //     return reply.status(400).send({ success: false, message: 'Invalid Indian mobile number' });
        // }
        const data = await User.findOne({
            where: { phone: body.phone }
        });
        if (!data) {
            reply.status(404).send({ success: false, message: 'User not found' });
            return
        }

        const success = await otpService.sendOtp(body.phone);

        if (success) {
            return reply.send({ success: true, message: 'OTP sent successfully' });
        } else {
            return reply.status(500).send({ success: false, message: 'Failed to send OTP' });
        }
    };

    async validateOtp(request: FastifyRequest, reply: FastifyReply) {
        const body = request.body as { phone: string; otp: string };

        // if (!body.phone || !/^91\d{10}$/.test(body.phone)) {
        //     return reply.status(400).send({ success: false, message: 'Invalid mobile number.' });
        // }

        // if (!body.otp || !/^\d{4}$/.test(body.otp)) {
        //     return reply.status(400).send({ success: false, message: 'Invalid OTP format. Must be a 4-digit number.' });
        // }

        const isValid = otpService.validateOtp(body.phone, body.otp);
        if (isValid) {
            return reply.send({ success: true, message: 'OTP verified successfully' });
        } else {
            return reply.status(401).send({ success: false, message: 'Invalid or expired OTP' });
        }
    }
}


export default new WhatsAppController();