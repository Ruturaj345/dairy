// controllers/authController.ts
import { FastifyReply, FastifyRequest } from 'fastify';
import AuthService from '../services/auth.service';

interface AuthRequest {
    Body: {
        email: string;
        password: string;
    };
}

export const login = async (request: FastifyRequest<AuthRequest>, reply: FastifyReply) => {
    const { email, password } = request.body as AuthRequest['Body'];

    try {
        if (!email || !password) {
            return reply.status(400).send({
                status: 'Failed',
                errorMessage: 'Email and password are required',
            });
        }

        const user: any = await AuthService.findUserByUsername(email);

        if (!user || !user.password) {
            return reply.status(401).send({
                status: 'Failed',
                errorMessage: 'Invalid credentials',
            });
        }

        const isMatch = await AuthService.validatePassword(password, user.password);
        if (!isMatch) {
            return reply.status(401).send({
                status: 'Failed',
                errorMessage: 'Invalid credentials',
            });
        }
        const token = await AuthService.generateToken(user.id, user.client_id, user.role_id, user.email);
        return reply.status(200).send({
            status_code: 200,
            status: 'Success',
            message: "User logged in successfully",
            email: { email: user.email },
            token,
        });
    } catch (error) {
        console.error('Login error:', error);
        return reply.status(500).send({
            status: 500,
            message: 'Error logging in user',
            error: (error as Error).message
        });
    }
};

