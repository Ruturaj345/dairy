import { FastifyReply, FastifyRequest } from "fastify";
import Shift from "../models/shift.model";
import { literal, Op, where } from "sequelize";
import { createShiftInterfaces } from "../interfaces/shift.interface";

export async function createShift(request: FastifyRequest, reply: FastifyReply) {
    try {
        const data: any = request.body as createShiftInterfaces;
        const {client_id} = request.params as { client_id: string};
        // const user_id = (request.user as { user_id: string }).user_id;
        const duplicate = await Shift.findOne({ where: { shift_name: data.shift_name, client_id: client_id } })
        if (duplicate) {
            reply.code(400).send({
                satus_code: 400,
                message: 'Shift name is already present',
            });
        }
        if (data?.start_time >= data?.end_time) {
            reply.code(400).send({
                satus_code: 400,
                message: 'Shift end_time should greater than start time',
            });
        }
        const newShift = await Shift.create(
            {
                ...data,
                client_id: client_id,
                // created_by: user_id,
                // updated_by: user_id,
            }
        );

        reply.code(201).send({
            satus_code: 201,
            message: 'Shift created successfully',
            id: newShift
        });
    } catch (error: any) {
        console.error('Create Shift Error:', error.message);
        reply.code(500).send({
            status_code: 500,
            message: 'Internal Server Error',
            error: (error as Error).message
        });
    }
}

export async function getAllShift(request: FastifyRequest, reply: FastifyReply) {
    try {
        let { shift_name, id } = request.query as { shift_name?: string, id?: string };
        const { client_id } = request.params as { client_id: string }
        const whereClause: any = { client_id: client_id };
        if (shift_name) {
            whereClause[Op.and] = [
                where(
                    literal(`CAST("shift_name" AS TEXT)`),
                    {
                        [Op.iLike]: `${shift_name}%`
                    }
                )
            ];
        }
        if (id) {
            whereClause.id = id
        }
        const { rows: role } = await Shift.findAndCountAll({
            where: whereClause
        });
        if (role.length > 0) {
            reply.status(200).send({
                status_code: 200,
                message: 'Shift retrive successfully',
                data: role
            })
        } else {
            reply.status(404).send({
                status_code: 404,
                message: 'Shift not found',
                data: []
            })
        }

    } catch (error: any) {
        reply.status(500).send({
            status_code: 500,
            message: 'Internal server error',
            error: error.message
        })
    }
}
export async function updateShift(request: FastifyRequest, reply: FastifyReply) {

    try {
        const { client_id, id } = request.params as { client_id: string, id: string };
        // const user_id = (request.user as {user_id: string}).user_id;
        const data: any = request.body;

        const shift: any = await Shift.findOne({ where: { id: id, client_id: client_id } });

        // const filterRole = role.get({ plain: true });
        if (shift?.shift_name == data?.shift_name) {
            reply.status(200).send({
                status_code: 200,
                message: 'you can not update same Shift '
            });
            return;
        }

        const duplicateShift: any = await Shift.findOne({ where: { shift_name: data.shift_name, client_id: client_id } });
        if (duplicateShift) {
            reply.status(200).send({
                status_code: 200,
                message: `${data.name} Shift is already exist`
            });
            return;
        }

        await duplicateShift.update({
            ...data,
            // updated_by: user_id
        });

        reply.status(200).send({
            status_code: 200,
            message: 'Shift updated successfully'
        })

    } catch (error) {
        reply.status(500).send({
            status_code: 500,
            messgae: "Internal server error",
            error: (error as Error).message
        })
    }


}

export async function deleteShift(request: FastifyRequest, reply: FastifyReply) {
    try {
        const { id } = request.params as { id: string };
        const deleteCount = await Shift.destroy({ where: { id: id } });

        if (deleteCount > 0) {
            reply.status(200).send({
                status_code: 200,
                message: 'Shift deleted successfully'
            })
        } else {
            reply.status(404).send({
                status_code: 404,
                message: 'Shift not found or already deleted'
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