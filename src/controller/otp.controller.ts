import { FastifyReply, FastifyRequest } from "fastify";
import otpService from "../services/otp.service";

class OtpController {

    async sendOtpViaEmail(req: FastifyRequest, res: FastifyReply) {
        try {
            const { phone } = req.body as { phone: string };
            if (!phone) {
                return res.status(400).send({ message: 'Phone number is required' });
            }
            const data: any = await otpService.sendOtpViaEmail(phone);
            if (!data.success) {
                return res.status(400).send({ success: false, message: data.message });
            }
            return res.status(200).send({ success: true, message: data.message || 'OTP sent successfully' });
        }
        catch (error: any) {
            return res.status(500).send({ success: false, message: 'Failed to send OTP' });
        }
    }

    async validateOtpViaEmail(req: FastifyRequest, res: FastifyReply) {
        try {
            const { phone, otp } = req.body as { phone: string, otp: string };
            if (!phone || !otp) {
                return res.status(400).send({ success: false, message: 'Phone number and OTP are required' });
            }
            const data: any = await otpService.validateOtpViaEmail(phone, otp);
            if (!data.success) {
                return res.status(400).send({ success: false, message: data.message });
            }
            return res.status(200).send(data);
        }
        catch (error: any) {
            return res.status(500).send({ success: false, message: 'Failed to validate OTP' });
        }
    }
}

export default new OtpController();