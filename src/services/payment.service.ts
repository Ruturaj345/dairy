import { FastifyInstance } from 'fastify';
import { Op } from 'sequelize';
import Collection from '../models/collection.model';
import Payment from '../models/payment.model';

export class PaymentService {
    async generatePayment(farmerCode: number, fromDate: string, toDate: string) {
        // 1. Check if payment already exists for this period? 
        // For simplicity, we assume one payment per request or we can overlap. 
        // Ideally we should check if a payment covers this range.

        // 2. Aggregate collection amount
        // Sum 'amount' from collection where code = farmerCode AND date BETWEEN fromDate AND toDate
        const totalAmount = await Collection.sum('amount', {
            where: {
                code: farmerCode,
                date: {
                    [Op.between]: [fromDate, toDate]
                }
            }
        });

        if (!totalAmount || totalAmount === 0) {
            throw new Error(`No collections found for farmer ${farmerCode} in the specified range.`);
        }

        // 3. Create Payment Record
        const payment = await Payment.create({
            farmer_code: farmerCode,
            amount: totalAmount,
            from_date: fromDate,
            to_date: toDate,
            status: 'pending'
        });

        return payment;
    }

    async getPaymentsByFarmer(farmerCode: number) {
        return Payment.findAll({
            where: { farmer_code: farmerCode },
            order: [['generated_at', 'DESC']]
        });
    }

    async getPaymentById(id: string) {
        return Payment.findByPk(id);
    }
}
