import { FastifyInstance, FastifyPluginOptions } from "fastify";
import { clientRoutes } from "./client.route";
import UserRoutes from "./user.route";
import { RoleRoute } from "./role.route";
import whatsappRoutes from "./whatsapp.routes";
import { ShiftRoute } from "./shift.route";
import authRoutes from "./auth.route";
import { collectionRoutes } from "./collection.route";
import userDetails from "./user-details.route";
import pdfRoutes from "./pdf.routes";
import meetings from "./google-meet.routes";
import { paymentRoutes } from "./payment.route";
import aiRoutes from "./ai.route";
import voiceChatbotRoutes from "./voice-chatbot.route";
import chatRoutes from "./chat.route";
import OtpRoutes from "./otp.route";



export default async function routes(fastify: FastifyInstance, opts: FastifyPluginOptions) {
  fastify.get("/health", async (request, reply) => {
    return { status: "ok", timestamp: new Date().toISOString() };
  })

  fastify.register(clientRoutes, { prefix: '/client' });
  fastify.register(RoleRoute, { prefix: '/role' });
  fastify.register(UserRoutes, { prefix: '/users' });
  fastify.register(ShiftRoute, { prefix: '/shift' })
  fastify.register(whatsappRoutes, { prefix: '/whatsapp' });
  fastify.register(authRoutes, { prefix: '/auth' });
  fastify.register(userDetails, { prefix: "/user-details" });
  fastify.register(collectionRoutes, { prefix: "/collection" });
  fastify.register(pdfRoutes, { prefix: "/pdf" });
  fastify.register(meetings, { prefix: "/meeting" })
  fastify.register(paymentRoutes, { prefix: "/payment" });
  fastify.register(aiRoutes, { prefix: "/ai" });
  fastify.register(voiceChatbotRoutes, { prefix: "/voice-chatbot" });
  fastify.register(chatRoutes, { prefix: "/chat" });
  fastify.register(OtpRoutes, { prefix: "/otp" });

};

