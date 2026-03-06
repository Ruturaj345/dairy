import { FastifyReply, FastifyRequest } from "fastify";
import { Op } from "sequelize";
import Collection from "../models/collection.model";
import { SmsService } from "../services/sms.service";
import UserDetails from "../models/user-details.model";

// Create
export async function createcollection(request: FastifyRequest, reply: FastifyReply) {
    try {
        const data: any = request.body;

        const duplicateEntry = await Collection.findOne({
            where: {
                code: data.code,
                name: data.name,
                shift: data.shift,
                date: data.date,
            },
        });

        if (duplicateEntry) {
            return reply.status(409).send({
                status_code: 409,
                message: "Collection already exists",
            });
        }

        const created = await Collection.create(data);

        // --- SMS NOTIFICATION START ---
        // Fetch farmer details to get phone number
        try {
            const farmer = await UserDetails.findOne({ where: { user_id: data.user_id } });
            if (farmer) {
                const message = `Milk Collected: ${data.date}, Shift: ${data.shift}, Milk: ${data.milk}, Liters: ${data.liter}, Fat: ${data.fat}, Check App for details.`;
                await SmsService.sendSMS(farmer.getDataValue('phone_no'), message);
            } else {
                console.warn(`[SMS] Farmer not found for code: ${data.code}, skipping SMS.`);
            }
        } catch (smsError) {
            console.error("[SMS] Failed to send SMS:", smsError);
            // Don't fail the request if SMS fails
        }
        // --- SMS NOTIFICATION END ---

        reply.status(201).send({
            status_code: 201,
            message: "Milk collection entry created successfully",
            data: created,
        });
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message,
        });
    }
}

// Get All
export async function getAllCollections(
    request: FastifyRequest<{ Querystring: { shift?: "morning" | "evening" | "all"; milk?: string; date?: string } }>,
    reply: FastifyReply
) {
    try {
        const { shift, milk, date } = request.query;

        const where: any = {};
        if (shift && shift !== "all") where.shift = shift;
        if (milk) where.milk = milk;
        if (date) where.date = date;

        const entries = await Collection.findAll({ where });

        if (!entries.length) {
            return reply.status(404).send({
                status_code: 404,
                message: "No milk collection entries found",
                data: [],
            });
        }

        reply.status(200).send({
            status_code: 200,
            message: "Milk collection entries retrieved successfully",
            data: entries,
        });
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message,
        });
    }
}

// Get One
export async function getCollectionById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
        const entry = await Collection.findByPk(request.params.id);

        if (!entry) {
            return reply.status(404).send({
                status_code: 404,
                message: "Milk collection entry not found",
                data: [],
            });
        }

        reply.status(200).send({
            status_code: 200,
            message: "Milk collection entry retrieved successfully",
            data: entry,
        });
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message,
        });
    }
}

// Get Collection By Farmer Code
export async function getCollectionByFarmerCode(
    request: FastifyRequest<{ Params: { code: string }; Querystring: { from_date?: string; to_date?: string } }>,
    reply: FastifyReply
) {
    try {
        const { code } = request.params;
        const { from_date, to_date } = request.query;

        const where: any = { code: code };

        if (from_date && to_date) {
            where.date = {
                [Op.between]: [from_date, to_date]
            };
        } else if (from_date) {
            where.date = {
                [Op.gte]: from_date
            };
        }

        const entries = await Collection.findAll({
            where,
            order: [['date', 'DESC']]
        });

        if (!entries.length) {
            return reply.status(404).send({
                status_code: 404,
                message: "No milk collection entries found for this farmer",
                data: [],
            });
        }

        reply.status(200).send({
            status_code: 200,
            message: "Farmer collection entries retrieved successfully",
            data: entries,
        });
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message,
        });
    }
}

// Update
export async function updateCollection(
    request: FastifyRequest<{ Params: { id: string }; Body: Partial<any> }>,
    reply: FastifyReply
) {
    try {
        const { id } = request.params;

        const entry = await Collection.findByPk(id);
        if (!entry) {
            return reply.status(404).send({
                status_code: 404,
                message: "Milk collection entry not found",
                data: [],
            });
        }

        await entry.update(request.body);

        reply.status(200).send({
            status_code: 200,
            message: "Milk collection entry updated successfully",
            data: entry,
        });
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message,
        });
    }
}

// Delete
export async function deleteCollection(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
        const { id } = request.params;

        const entry = await Collection.findByPk(id);
        if (!entry) {
            return reply.status(404).send({
                status_code: 404,
                message: "Milk collection entry not found",
                data: [],
            });
        }

        await entry.destroy();

        reply.status(200).send({
            status_code: 200,
            message: "Milk collection entry deleted successfully",
        });
    }
    catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message,
        });
    }
}
