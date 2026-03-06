import { FastifyInstance } from "fastify";
import { login } from "../controller/auth.controller";


export default async function authRoutes(fastify: FastifyInstance) {
    fastify.post('/login-user', login);
}
