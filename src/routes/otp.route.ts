import { FastifyInstance } from 'fastify';
import { decodeToken } from "../middleware/verify_token";
import otpController from '../controller/otp.controller';

export default async function OtpRoutes(fastify: FastifyInstance) {
    fastify.post('/request-otp', otpController.sendOtpViaEmail);
    fastify.post('/validate-otp', otpController.validateOtpViaEmail);
}