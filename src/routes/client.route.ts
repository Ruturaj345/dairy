import { FastifyInstance } from "fastify";
import { createClient, deleteClient, getAllClient, getClientById, updateClient } from "../controller/client.controller";

export async function clientRoutes(fastify: FastifyInstance) {
    fastify.post('/', createClient);
    fastify.get('/getClientById/:client_id', getClientById);
    fastify.get('/', getAllClient);
    fastify.put('/updateClient/:client_id', updateClient);
    fastify.delete('/deleteClient/:client_id', deleteClient)


}