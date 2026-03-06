import { FastifyInstance } from "fastify";
import { createShift, deleteShift, getAllShift, updateShift } from "../controller/shift.controller";

export async function ShiftRoute(fastify:FastifyInstance){
    fastify.get('/client/:client_id',getAllShift),
    fastify.post('/client/:client_id',createShift),
    fastify.delete('/:id',deleteShift);
    fastify.put('/client/:client_id/shift/:id',updateShift)

}