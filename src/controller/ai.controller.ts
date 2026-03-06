// controller/GenerateQuestionnaireUsingAiController.ts
import { FastifyReply, FastifyRequest } from "fastify";
import GenerateQuestionnaireUsingAiService from "../services/ai.service";
import { callAI } from "../helper/aiClient.helper";

class GenerateQuestionnaireUsingAiController {
    async generateQuestionnaire(
        req: FastifyRequest,
        reply: FastifyReply
    ) {
        try {
            const result =
                await GenerateQuestionnaireUsingAiService.generateQuestionnaire(
                    req.body
                );

            return reply.status(200).send({
                success: true,
                data: result
            });

        } catch (error: any) {
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to generate questionnaire"
            });
        }
    }

    async promptOnly(req: FastifyRequest, reply: FastifyReply) {
        try {
            const body: any = req.body;
            if (!body?.prompt) {
                return reply.status(400).send({
                    success: false,
                    message: "prompt is required"
                });
            }

            const result = await callAI(body.prompt);

            return reply.status(200).send({
                success: true,
                data: result
            });
        } catch (error: any) {
            return reply.status(500).send({
                success: false,
                message: error.message || "Failed to process prompt"
            });
        }
    }
}

export default new GenerateQuestionnaireUsingAiController();
