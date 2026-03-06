import { FastifyInstance } from 'fastify';
import { decodeToken } from "../middleware/verify_token";
import pdfController from '../controller/pdf.controller';

export default async function GeneratePdfRoutes(fastify: FastifyInstance) {
    fastify.addHook('preHandler', decodeToken);
    fastify.post('/', pdfController.generatePdf);
    
}