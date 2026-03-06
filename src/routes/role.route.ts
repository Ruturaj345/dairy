import { FastifyInstance } from "fastify";
import { createRole, deleteRole, getAllRole, updateRole } from "../controller/role.controller";
import { decodeToken } from "../middleware/verify_token";

export async function RoleRoute(fastify: FastifyInstance) {
    fastify.get('/client/:client_id', getAllRole);
    fastify.post('/client/:client_id', { preHandler: [decodeToken] }, createRole);
    fastify.put('/client/:client_id/role/:id',{ preHandler: [decodeToken] }, updateRole);
    fastify.delete('/client/:client_id/role/:id', deleteRole);
}