import { FastifyInstance } from "fastify";
import whatsappController from "../controller/whatsapp.controller";

export default async function whatsappRoutes(fastify: FastifyInstance) {
    fastify.post('/send-otp', whatsappController.senOtpOnWhatsapp);
    fastify.post('/validate-otp', whatsappController.validateOtp);
}