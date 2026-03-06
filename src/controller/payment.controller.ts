import { FastifyReply, FastifyRequest } from "fastify";
import { PaymentService } from "../services/payment.service";

const paymentService = new PaymentService();

export async function generatePayment(
    request: FastifyRequest<{ Body: { farmer_code: number; from_date: string; to_date: string } }>,
    reply: FastifyReply
) {
    try {
        const { farmer_code, from_date, to_date } = request.body;

        if (!farmer_code || !from_date || !to_date) {
            return reply.status(400).send({
                status_code: 400,
                message: "Missing required fields: farmer_code, from_date, to_date",
            });
        }

        const payment = await paymentService.generatePayment(farmer_code, from_date, to_date);

        reply.status(201).send({
            status_code: 201,
            message: "Payment generated successfully",
            data: payment,
        });
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message,
        });
    }
}

export async function getPaymentsByFarmer(
    request: FastifyRequest<{ Params: { farmer_code: string } }>,
    reply: FastifyReply
) {
    try {
        const farmer_code = parseInt(request.params.farmer_code);
        if (isNaN(farmer_code)) {
            return reply.status(400).send({
                status_code: 400,
                message: "Invalid farmer code",
            });
        }

        const payments = await paymentService.getPaymentsByFarmer(farmer_code);

        if (!payments || payments.length === 0) {
            return reply.status(404).send({
                status_code: 404,
                message: "No payments found for this farmer",
                data: [],
            });
        }

        reply.status(200).send({
            status_code: 200,
            message: "Payments retrieved successfully",
            data: payments,
        });
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message,
        });
    }
}
