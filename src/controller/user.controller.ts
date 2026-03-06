import { FastifyReply, FastifyRequest } from "fastify";
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from "uuid";
import User from "../models/user.model";
import UserMapping from "../models/user-mapping.model";
import { col, fn, Op, Sequelize, where } from "sequelize";
import { getSequelize } from "../plugins/sequelize-plugin";
import { CreateUserInterface } from "../interfaces/user.interface";
import { esClient } from "../search/esclient";
import AuthService from "../services/auth.service";
import UserInvitation from "../models/user-invitation.model";
import emailService from '../services/brevo-email.service';
import { replaceTemplate } from "../utility/replace-template.utility";
import { TEMPLATES } from "../constant/email-notification-template.constant";
import Client from "../models/client.model";
import Role from "../models/role.model";
import Shift from "../models/shift.model";


export class UserController {

    async createUser(req: FastifyRequest, reply: FastifyReply) {
        const trx = await getSequelize().transaction();
        try {
            const data: any = req.body as CreateUserInterface;
            const { client_id } = req.params as ({ client_id: string });

            const requiredFields = ['role_id', 'shift_id', 'joining_date', 'password'];
            for (const field of requiredFields) {
                if (!data[field]) {
                    await trx.rollback();
                    return reply.code(400).send({ message: `${field} is required` });
                }
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (data.email && !emailRegex.test(data.email)) {
                await trx.rollback();
                return reply.code(400).send({ message: 'Invalid email format' });
            }

            const phoneRegex = /^[6-9]\d{9}$/;
            if (data.phone && !phoneRegex.test(data.phone)) {
                await trx.rollback();
                return reply.code(400).send({ message: 'Invalid phone number format' });
            }

            const orConditions = [];
            if (data.email) {
                orConditions.push(where(fn('LOWER', col('email')), data.email.toLowerCase()));
            }
            if (data.phone) {
                orConditions.push({ phone: data.phone });
            }

            const existingUser = await User.findOne({
                where: {
                    [Op.or]: orConditions
                },
                transaction: trx
            });

            if (existingUser) {
                await trx.rollback();
                return reply.code(409).send({ message: 'User with this email or phone already exists' });
            }

            const hashedPassword = await bcrypt.hash(data.password, 10);

            const user: any = await User.create({
                first_name: data.first_name,
                middle_name: data.middle_name || null,
                last_name: data.last_name,
                phone: data.phone,
                email: data.email,
                password: hashedPassword,
                gender: data.gender,
                birth_date: data.birth_date,
                address: data.address,
                status: data.status || 'active'
            }, { transaction: trx });

            const mapping: any = await UserMapping.create({
                user_id: user.id,
                client_id: client_id,
                role_id: data.role_id,
                shift_id: data.shift_id,
                joining_date: data.joining_date,
                ending_date: data.ending_date || null,
                status: 'active',
                is_deleted: false
            }, { transaction: trx });

            await trx.commit();

            const token = await AuthService.generateToken(user.id, mapping.client_id, mapping.role_id, user.email);
            //    const search = await esClient.index({
            //         index: "users",
            //         id: user.id,
            //         document: user
            //     });

            //     console.log('Elasticsearch indexing result:', search);

            return reply.code(201).send({
                status_code: 201,
                id: user.id,
                message: 'User created successfully',
            });
        } catch (error) {
            await trx.rollback();
            console.error('Error creating user:', error);
            return reply.code(500).send({
                status_code: 500,
                message: 'Internal server error',
                error: (error as Error).message
            });
        }
    }
    async getAllUser(req: FastifyRequest, reply: FastifyReply) {
        try {
            const { client_id } = req.params as { client_id: string };
            const { k, page, limit } = req.query as { k?: string; page?: string; limit?: string };

            const pages = parseInt(page ?? '1');
            const limits = parseInt(limit ?? '10');
            const offset = (pages - 1) * limits;

            // ✅ Initialize properly
            let userWhere: any = {};

            if (k && k.trim()) {
                userWhere[Op.and] = [
                    Sequelize.where(
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('first_name'),
                            ' ',
                            Sequelize.fn('coalesce', Sequelize.col('middle_name'), ''),
                            ' ',
                            Sequelize.col('last_name')
                        ),
                        {
                            [Op.iLike]: `%${k.trim()}%`
                        }
                    )
                ];
            }

            const { rows: users, count } = await User.findAndCountAll({
                where: userWhere,
                attributes: [
                    'id',
                    'first_name',
                    'middle_name',
                    'last_name',
                    'phone',
                    'email',
                    'gender',
                    'status',
                    'birth_date',
                    'address'
                ],
                include: [
                    {
                        model: UserMapping,
                        as: 'user_mappings',
                        where: {
                            is_deleted: false,
                            client_id
                        },
                        attributes: [
                            'role_id',
                            'shift_id',
                            'joining_date',
                            'ending_date',
                            'status'
                        ]
                    }
                ],
                offset,
                limit: limits,
                distinct: true
            });

            const totalPages = Math.ceil(count / limits);

            return reply.status(200).send({
                status_code: 200,
                message: 'Users fetched successfully',
                data: users,
                pagination: {
                    page: pages,
                    limit: limits,
                    totalRecords: count,
                    totalPages
                }
            });
        } catch (error: any) {
            console.error('Error fetching users:', error);
            reply.status(500).send({
                status_code: 500,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
    async updateUser(req: FastifyRequest, reply: FastifyReply) {
        const trx = await getSequelize().transaction();

        try {
            const { id, client_id } = req.params as { id: string, client_id: string };
            const data: any = req.body;

            const user: any = await User.findByPk(id, { transaction: trx });
            if (!user) {
                await trx.rollback();
                return reply.code(404).send({ message: 'User not found' });
            }

            // update user
            await user.update({
                first_name: data.first_name ?? user.first_name,
                middle_name: data.middle_name ?? user.middle_name,
                last_name: data.last_name ?? user.last_name,
                phone: data.phone ?? user.phone,
                email: data.email ?? user.email,
                gender: data.gender ?? user.gender,
                birth_date: data.birth_date ?? user.birth_date,
                address: data.address ?? user.address,
                status: data.status ?? user.status,
            }, { trx });

            if (data.client_id || data.role_id || data.shift_id || data.joining_date || data.ending_date) {
                const mapping: any = await UserMapping.findOne({
                    where: { user_id: user.id },
                    transaction: trx
                });

                if (mapping) {
                    await mapping.update({
                        client_id: data.client_id ?? client_id,
                        role_id: data.role_id ?? mapping.role_id,
                        shift_id: data.shift_id ?? mapping.shift_id,
                        joining_date: data.joining_date ?? mapping.joining_date,
                        ending_date: data.ending_date ?? mapping.ending_date,
                        status: data.status ?? mapping.status,
                    }, { trx });
                }
            }

            await trx.commit();

            return reply.code(200).send({
                status_code: 200,
                message: 'User updated successfully',
                id: user.id
            });

        } catch (error) {
            await trx.rollback();
            console.error('Error updating user:', error);
            return reply.code(500).send({
                message: 'Internal server error',
                error: (error as Error).message
            });
        }
    }
    async getUserById(req: FastifyRequest, reply: FastifyReply) {
        try {
            const { id, client_id } = req.params as { id: string, client_id: string };

            const mapping: any = await User.findOne({
                where: { id: id, },
                include: [
                    {
                        model: UserMapping,
                        as: 'user_mappings',
                        where: { is_deleted: false, client_id },
                        include: [
                            {
                                model: Role,
                                as: 'role',
                                attributes:['id','role_name']
                            },
                            {
                                model: Shift,
                                as: 'shift',
                                attributes:['id','shift_name']
                            },
                            {
                                model : Client,
                                as : 'client',
                                attributes: ["id", "client_name"]
                            }
                        ]
                    },
                ],
            });

            if (!mapping) {
                return reply.code(404).send({ message: 'User mapping not found for this client' });
            }

            return reply.code(200).send({
                status_code: 200,
                message: 'User retrieved successfully',
                data: mapping
            });

        }
        catch (error) {
            console.error('Error fetching user by ID:', error);
            return reply.code(500).send({
                message: 'Internal server error',
                error: (error as Error).message
            });
        }
    }
    async deleteUser(req: FastifyRequest, reply: FastifyReply) {
        try {
            const { id, client_id } = req.params as { id: string; client_id: string };

            if (!id || !client_id) {
                return reply.code(400).send({
                    status_code: 400,
                    message: 'User ID and Client ID are required'
                });
            }

            if (!id || !client_id) {
                return reply.code(400).send({
                    status_code: 400,
                    message: 'Invalid ID format. Must be UUID.'
                });
            }

            const user = await User.findOne({ where: { id } });
            if (!user) {
                return reply.code(404).send({
                    status_code: 404,
                    message: 'User not found'
                });
            }

            const userMapping = await UserMapping.findOne({
                where: { user_id: id, client_id, is_deleted: false }
            });

            if (!userMapping) {
                return reply.code(404).send({
                    status_code: 404,
                    message: 'User mapping not found for this client'
                });
            }

            await User.destroy({ where: { id } });

            await UserMapping.update(
                { is_deleted: true },
                { where: { user_id: id, client_id } }
            );

            reply.code(200).send({
                status_code: 200,
                id: user.id,
                message: 'User deleted successfully and mapping marked as deleted'
            });
        } catch (error) {
            console.error('Error deleting user:', error);
            reply.code(500).send({
                status_code: 500,
                message: 'Internal server error',
                error: (error as Error).message
            });
        }
    }
    async searchUsers(req: FastifyRequest, reply: FastifyReply) {
        const { keyword } = req.query as { keyword?: string };

        const query =
            keyword && keyword.trim() !== ""
                ? {
                    multi_match: {
                        query: keyword,
                        fields: [
                            "first_name",
                            "middle_name",
                            "last_name",
                            "email",
                            "phone",
                            "address"
                        ]
                    }
                }
                : {
                    match_all: {}
                };

        const data = await esClient.search({
            index: "users",
            query,
            size: 1000
        });

        reply.code(200).send({
            status_code: 200,
            message: 'Search completed successfully',
            data: data.hits.hits.map((hit: any) => hit._source)
        });
    }

    async bulkCreateUsers(req: FastifyRequest, reply: FastifyReply) {
        const { users } = req.body as { users: any[] };

        if (!users || !Array.isArray(users) || users.length === 0) {
            return reply.code(400).send({
                status_code: 400,
                message: "Users array is required"
            });
        }

        const body = users.flatMap(user => {
            const userWithId = {
                ...user,
                created_at: new Date(),
                updated_at: new Date()
            };

            return [
                { index: { _index: "users", _id: userWithId.id } },
                userWithId
            ];
        });

        const result = await esClient.bulk({ body });

        if (result.errors) {
            const failed = result.items.filter((item: any) =>
                item.index && item.index.error
            );

            return reply.code(207).send({
                status_code: 207,
                message: "Some records failed",
                failed
            });
        }

        reply.code(201).send({
            status_code: 201,
            message: "Users created successfully",
            count: users.length
        });
    }

    async generateUserInviteLink(req: FastifyRequest, reply: FastifyReply) {
        try {
            const { email, phone ,name } = req.body as { email: string; phone: string ,name :string };
            const { client_id } = req.params as { client_id: string };

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            const phoneRegex = /^[0-9]{10}$/;

            if (!email || !emailRegex.test(email)) {
                return reply.status(400).send({
                    success: false,
                    message: "Invalid email address"
                });
            }

            if (phone && !phoneRegex.test(phone)) {
                return reply.status(400).send({
                    success: false,
                    message: "Invalid phone number. Must be 10 digits"
                });
            }

            if (!client_id) {
                return reply.code(400).send({
                    status_code: 400,
                    message: "Client ID is required"
                });
            }

            const client = await Client.findByPk(client_id);
            if (!client) {
                return reply.code(404).send({
                    status_code: 404,
                    message: "Client not found"
                });
            }

            const existingInvite = await UserInvitation.findOne({
                where: {
                    email,
                    phone,
                    client_id
                }
            });

            if (existingInvite && existingInvite.expires_at > new Date()) {
                return reply.code(400).send({
                    status_code: 400,
                    message: "User already has a valid invite link"
                });
            }

            const token = uuidv4();
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 24);
            await UserInvitation.create({
                email,
                user_name : name,
                phone,
                client_id,
                token,
                expires_at: expiresAt,
                is_used: false
            });
            const localUrl = process.env.DEVELOPMENT_URL || 'http://localhost:8000/';
            const baseUrl = `${localUrl}/dairy/api/users`; 

            const inviteLink = `${baseUrl}/token/${token}/invitation`;

            if (email) {
                (async () => {
                    const message = replaceTemplate(
                        TEMPLATES.USER_INVITATION.template,
                        {
                            email,
                            name,
                            invite_link: inviteLink,
                            expires_at: expiresAt.toLocaleString(),
                            client_name: client.client_name,
                            year: new Date().getFullYear().toString()
                        }
                    );
                    const notification = await emailService.sendEmailUsingBrevo({
                        to: email,
                        subject: "User Invitation Link",
                        htmlContent: message,
                        textContent: message.replace(/<[^>]+>/g, '')
                    });
                })();
            }

            return reply.code(200).send({
                status_code: 200,
                message: "Invite link generated and sent successfully",
                data: {
                    name,
                    email,
                    invite_link: inviteLink,
                    expires_at: expiresAt
                }
            });

        } catch (error: any) {
            console.error("Error generating user invite link:", error);

            return reply.code(500).send({
                status_code: 500,
                message: "Internal server error",
                error: error.message
            });
        }
    }

    async getUserInvitationByToken(req: FastifyRequest, reply: FastifyReply) {
        try {
            const { token } = req.params as { token: string };
            if (!token) {
                return reply.code(400).send({
                    status_code: 400,
                    message: "Token is required"
                });
            }
            const invite = await UserInvitation.findOne({
                where: { token, is_used: false }
            });

            if (!invite) {
                return reply.code(404).type("text/html").send(`
                <h2>Invalid Invite Link</h2>
            `);
            }

            if (new Date() > invite.expires_at) {
                return reply.code(400).type("text/html").send(`
                <h2>Invite Link Expired</h2>
            `);
            }
            return reply.sendFile("user-invitation.html");

        } catch (error: any) {
            console.warn("Error fetching user invitation by token:", error);

            return reply.code(500).send({
                status_code: 500,
                message: "Internal server error",
                error: error.message
            });
        }
    }

}

export default new UserController();