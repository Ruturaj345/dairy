import { FastifyInstance } from "fastify";
import { generatePayment, getPaymentsByFarmer } from "../controller/payment.controller";

export async function paymentRoutes(fastify: FastifyInstance) {
    fastify.post("/generate", generatePayment);
    fastify.get("/farmer/:farmer_code", getPaymentsByFarmer);
}
