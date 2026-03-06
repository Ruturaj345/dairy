import { FastifyInstance } from "fastify";
import userController from "../controller/user.controller";

export default async function UserRoutes(fastify: FastifyInstance) {
    fastify.post('/client/:client_id', userController.createUser);
    fastify.get('/client/:client_id',userController.getAllUser)
    fastify.put('/client/:client_id/:id', userController.updateUser);
    fastify.get('/client/:client_id/:id', userController.getUserById);
    fastify.delete('/client/:client_id/:id', userController.deleteUser);
    fastify.get('/search', userController.searchUsers);
    fastify.post('/', userController.bulkCreateUsers);

    // user invitation
    fastify.post('/client/:client_id/generate-invite-link', userController.generateUserInviteLink);
    fastify.get('/token/:token/invitation', userController.getUserInvitationByToken);
}