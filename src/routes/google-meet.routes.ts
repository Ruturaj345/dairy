import { FastifyInstance } from "fastify";
import MeetingController from "../controller/goole-meet.controller";

export default async function meetings(fastify: FastifyInstance) {
    fastify.post("/generate-link", MeetingController.generateMeetLink);
}
