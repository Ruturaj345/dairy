import { FastifyInstance, FastifyPluginOptions } from "fastify";
import GenerateQuestionnaireUsingAiController from "../controller/ai.controller";

export default async function aiRoutes(
  fastify: FastifyInstance,
) {
  fastify.post(
    "/generate-questionnaire",
    GenerateQuestionnaireUsingAiController.generateQuestionnaire
  );

  fastify.post(
    "/prompt",
    GenerateQuestionnaireUsingAiController.promptOnly
  );
}


