import { FastifyReply, FastifyRequest } from "fastify";
import Role from "../models/role.model";
import {literal, Op, where } from "sequelize";


export async function createRole(request: FastifyRequest, reply: FastifyReply) {
    try {
        const data: any = request.body as any;
        const { client_id } = request.params as { client_id: string };
        const user_id = (request.user as {user_id :string})?.user_id;
        const duplicateRole = await Role.findOne({ where: {client_id, role_name: data.role_name } });
        if (duplicateRole) {
            reply.status(409).send({
                status_code: 409,
                message: 'Role with same name already exist'
            })
        }
        if (!duplicateRole) {
            const role = await Role.create({
                ...data,
                client_id,
                created_by: user_id,
                updated_by: user_id
            });

            reply.status(201).send({
                status_code: 201,
                message: 'Role created successfully',
                role_id: role.id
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
export async function getAllRole(request: FastifyRequest, reply: FastifyReply) {
    try {
        let { role_name, id } = request.query as { role_name?: string, id?: string };
        const whereClause: any = {};
        if (role_name) {
            whereClause[Op.and] = [
                where(
                    literal(`CAST("role_name" AS TEXT)`), 
                    {
                        [Op.iLike]: `${role_name}%`
                    }
                )
            ];
        }
        if (id) {
            whereClause.id = id
        }
        const { rows: role } = await Role.findAndCountAll({
            where: whereClause
        });

        reply.status(200).send({
            status_code: 200,
            message: 'Role retrive successfully',
            data: role
        })
    } catch (error: any) {
        reply.status(500).send({
            status_code: 500,
            message: 'Internal server error',
            error: error.message
        })
    }
}
export async function updateRole(
    request: FastifyRequest,
    reply: FastifyReply
) {
    try {
        const user_id = (request.user as {user_id:string})?.user_id;
        const { id, client_id } = request.params as {
            id: string;
            client_id: string;
        };

        const data: any = request.body;
        const role: any = await Role.findOne({
            where: { id, client_id }
        });

        if (!role) {
            return reply.status(404).send({
                status_code: 404,
                message: "Role not found"
            });
        }

        if (role.role_name === data.role_name) {
            return reply.status(400).send({
                status_code: 400,
                message: "You cannot update with the same role name"
            });
        }

        const duplicateRole: any = await Role.findOne({
            where: {
                client_id,
                role_name: data.role_name
            }
        });

        if (duplicateRole && duplicateRole.id !== id) {
            return reply.status(409).send({
                status_code: 409,
                message: `${data.role_name} role already exists`
            });
        }
        const payload = {
            role_name :data.role_name,
            updated_by: user_id,
            updated_at: Date.now()
        }
        const [updatedCount] = await Role.update(payload, {
            where: { id, client_id }
        });

        if (updatedCount === 0) {
            return reply.status(400).send({
                status_code: 400,
                message: "Failed to update role"
            });
        }

        return reply.status(200).send({
            status_code: 200,
            message: "Role updated successfully"
        });

    } catch (error) {
        return reply.status(500).send({
            status_code: 500,
            message: "Internal server error",
            error: (error as Error).message
        });
    }
}

export async function deleteRole(request: FastifyRequest, reply: FastifyReply) {
    try {
        const { id ,client_id } = request.params as { id: string , client_id:string };
        const deleteCount = await Role.destroy({ where: { id: id ,client_id } });

        if (deleteCount > 0) {
            reply.status(200).send({
                status_code: 200,
                message: 'Role deleted successfully'
            })
        } else {
            reply.status(404).send({
                status_code: 404,
                message: 'Role not found or allready deleted'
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