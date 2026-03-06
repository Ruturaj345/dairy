import { FastifyReply, FastifyRequest } from "fastify";
import Client from "../models/client.model";
import { Op } from "sequelize";

export async function createClient(request: FastifyRequest, reply: FastifyReply) {
    try {
        const data: any = request.body;
        const duplicateClient = await Client.findOne(
            {
                where: {
                    client_name: data.client_name
                }
            }
        );
        if (duplicateClient) {
            reply.status(404).send({
                status_code: 404,
                message: 'Client name already exist'
            })
        }
        if (!duplicateClient) {
            const clientData = await Client.create(data);
            reply.status(201).send({
                status_code: 201,
                message: 'Client created successfully',
                client_id: clientData.id
            })
        }
    } catch (error: any) {
        reply.status(500).send({
            status_code: 500,
            message: 'Internal server error',
            error: error.message
        })
    }

};

export async function getClientById(request: FastifyRequest, reply: FastifyReply) {

    try {
        const { client_id } = request.params as { client_id: string };
        const clientData = await Client.findOne(
            {
                where: {
                    id: client_id
                }
            }
        );
        if (!clientData) {
            reply.status(404).send({
                status_code: 404,
                message: 'Client not found',
                data: []
            })
        }
        reply.status(200).send({
            status_code: 200,
            message: 'Client retrive successfully',
            data: clientData
        })
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: 'Internal server error',
            error: (error as Error).message
        })
    }

};

export async function getAllClient(request: FastifyRequest<{ Querystring: { page: string, limit: string, name: string } }>, reply: FastifyReply) {
    try {
        const query = request.query;
        const { name } = request.query;
        const page = parseInt(query.page ?? '1');
        const limit = parseInt(query.limit ?? '10');
        const offset = (page - 1) * limit;
        const whereCondition: any = { status : 'active', is_deleted: false };
        if (name) {
            whereCondition.name = { [Op.like]: `%${name}%` }
        };
        const { rows: data, count } = await Client.findAndCountAll(
            {
                where: whereCondition,
                limit,
                offset
            }
        );
        if (data) {
            reply.status(200).send({
                status_code: 200,
                message: 'client retrive successfully',
                page: page,
                limit: limit,
                totalCount: count,
                data: data
            })
        }
    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: 'Internal server error',
            error: (error as Error).message
        })
    }
}

export async function updateClient(request: FastifyRequest, reply: FastifyReply) {
    try {
        const updateData = request.body as any;
        const { client_id } = request.params as { client_id: string };
        const data = await Client.update(updateData, { where: { id: client_id } });
        if (!data) {

            reply.status(404).send({
                status_code: 404,
                message: 'Client not found',
            })

        }
        reply.status(200).send({
            status_code: 200,
            message: 'Client updated successfully'

        })

    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: 'Internal server error',
            error: (error as Error).message
        })
    }
}

export async function deleteClient(request: FastifyRequest, reply: FastifyReply) {
    try {
        const { client_id } = request.params as { client_id: string };
        const [affectedCount] = await Client.update(
            { is_deleted: true },
            { where: { id: client_id, is_deleted: false } }
        );

        if (affectedCount === 0) {
            return reply.status(404).send({
                status_code: 404,
                message: 'Client not found or already deleted',
            });
        }

        reply.status(200).send({
            status_code: 200,
            message: 'Client deleted (soft delete) successfully',
        });

    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            message: 'Internal server error',
            error: (error as Error).message
        })
    }
}