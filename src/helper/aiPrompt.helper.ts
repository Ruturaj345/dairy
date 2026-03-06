// helpers/aiPrompt.helper.ts
export function buildPrompt(input: any): string {
  const className = input.class ?? input.class_name ?? input.standard ?? "";
  const course = input.course ?? input.subject ?? "";
  const board = input.board ?? "";
  const language = input.language ?? input.paper_language ?? "English";

  const questionTypesArray = Array.isArray(input.question_types)
    ? input.question_types
    : null;

  const singleType = input.question_type ?? input.questionType ?? "MCQ";

  const count = questionTypesArray
    ? questionTypesArray.reduce(
        (sum: number, qt: any) => sum + Number(qt.count ?? 0),
        0
      )
    : Number(input.count ?? input.totalQuestions ?? 10);

  const marks = questionTypesArray
    ? null
    : Number(input.marks ?? input.marksPerQuestion ?? 1);

  const userPrompt = input.prompt ?? input.user_prompt ?? "";

  const typesDescription = questionTypesArray
    ? questionTypesArray
        .map(
          (qt: any) =>
            `- Type: "${qt.type}" -> Questions: ${qt.count} , Marks per question: ${qt.marks}`
        )
        .join("\n")
    : `- Question Type: "${singleType}"\n- Questions: ${count}\n- Marks per question: ${marks}`;

  return `You are an exam question paper generator.

Context:
- Class/Standard: "${className}"
- Course/Subject: "${course}"
- Board: "${board}"
- Paper Language: "${language}"

Question Types & Distribution:
${typesDescription}

User instruction (follow strictly):
${userPrompt}

Hard Rules:
- Generate exactly ${count} questions
- All questions MUST be in the language: "${language}"
- Follow the distribution EXACTLY per question type above
- For type "MCQ": each question MUST have exactly 4 options and ONLY ONE option must be correct (is_correct: true)
- For type "Theory" (or any non-MCQ type): do NOT include options
- No explanations, no extra keys, no markdown, no backticks
- Output ONLY valid JSON (no surrounding text)

Return JSON in this exact shape:
{
  "questions": [
    {
      "type": "MCQ | Theory | ...",
      "question_text": "string",
      "options": [
        { "text": "string", "is_correct": false },
        { "text": "string", "is_correct": false },
        { "text": "string", "is_correct": true },
        { "text": "string", "is_correct": false }
      ] // ONLY for type "MCQ"; omit for Theory
    }
  ]
}`;
}
