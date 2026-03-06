import { FastifyReply, FastifyRequest } from 'fastify'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import { DecodedToken } from "./decode_token.model";

dotenv.config({ quiet: true });
declare module "fastify" {
  interface FastifyRequest {
    user: { user_id: string; email: string; role: string };
  }
}
dotenv.config({ quiet: true });
export const decodeToken = async (
    request: FastifyRequest,
    reply: FastifyReply
): Promise<DecodedToken | undefined> => {
    const authHeader = request.headers?.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return reply.status(401).send({ message: 'Unauthorized - Invalid token format' });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET as string
        ) as any;

        const user: DecodedToken = {
            user_id: decoded.user_id,
            userType: decoded.user_type,
            role_id: decoded.role_id,
            client_id: decoded.client_id,
            username: decoded.preferred_username,
            realm_access: decoded.realm_access,
            resource_access: decoded.resource_access,
            impersonator: decoded.impersonator
                ? { id: decoded.impersonator.id }
                : undefined,
        };

        request.user = {
            user_id: decoded.user_id,  
            email: decoded.email || "",
            role: decoded.role || ""
        };

        return user;

    } catch (error) {
        return reply.status(401).send({ message: 'Unauthorized - Invalid token' });
    }
};


