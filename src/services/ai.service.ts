import { buildPrompt } from "../helper/aiPrompt.helper";
import { callAI } from "../helper/aiClient.helper";
import { mapToQuestionPaperPayload } from "../helper/questionnaireMapper.helper";

class GenerateQuestionnaireUsingAiService {

    async generateQuestionnaire(input: any) {
        if (!input) {
            throw new Error("Request body is required");
        }
        if (!input.title) {
            throw new Error("title is required");
        }
        if (!input.description) {
            throw new Error("description is required");
        }
        if (!input.client_id) {
            throw new Error("client_id is required");
        }
        if (!input.prompt) {
            throw new Error("prompt is required");
        }
        if (Array.isArray(input.question_types) && input.question_types.length) {
            for (const qt of input.question_types) {
                if (!qt?.type) throw new Error("question_types[].type is required");
                if (!qt?.question_type_id) throw new Error("question_types[].question_type_id is required");
                if (!qt?.count) throw new Error("question_types[].count is required");
                if (qt?.marks === undefined || qt?.marks === null) {
                    throw new Error("question_types[].marks is required");
                }
            }
        }

        const prompt = buildPrompt(input);
        const aiResponse = await callAI(prompt);

        if (!aiResponse?.questions?.length) {
            throw new Error("AI returned invalid question data");
        }
        const payload = mapToQuestionPaperPayload(input, aiResponse);

        return payload;
    }
}

export default new GenerateQuestionnaireUsingAiService();
