// helpers/questionnaireMapper.helper.ts
export function mapToQuestionPaperPayload(input: any, aiData: any) {
  const questionTypesArray = Array.isArray(input.question_types)
    ? input.question_types
    : null;

  const aiQuestions: any[] = Array.isArray(aiData?.questions) ? aiData.questions : [];

  const normalizeType = (t: any) => String(t ?? "").trim().toUpperCase();

  const makeAnswerKey = (requiresManualReview: boolean) => ({
    match_type: "exact",
    show_feedback: false,
    feedback_for_correct: "",
    feedback_for_incorrect: "",
    requires_manual_review: requiresManualReview,
    answer_id: "",
    correct_option_ids: [],
  });

  // If multi-type is provided, create one section per type.
  const sections = questionTypesArray?.length
    ? questionTypesArray.map((qt: any, sectionIndex: number) => {
        const typeName = String(qt.type ?? "Type").trim() || "Type";
        const typeKey = normalizeType(typeName);
        const typeCount = Number(qt.count ?? 0);
        const typeMarks = Number(qt.marks ?? 1);
        const sectionTotalMarks = typeMarks * typeCount;
        const questionTypeId = qt.question_type_id ?? qt.questionTypeId;

        const typeQuestions = aiQuestions.filter(
          (q) => normalizeType(q.type) === typeKey
        );

        return {
          title: `Type : ${sectionIndex + 1} (${typeName})`,
          description: `Answer All Of The Following [${typeMarks}*${typeCount}= ${sectionTotalMarks}]`,
          section_id: "",
          section_order: sectionIndex + 1,
          questions: typeQuestions.slice(0, typeCount).map((q: any, index: number) => {
            const isMcq = typeKey === "MCQ";

            const baseQuestion: any = {
              question_type_id: questionTypeId,
              question_id: "",
              question_text: q.question_text,
              is_required: false,
              question_order: index + 1,
              points: typeMarks,
              answer_key: makeAnswerKey(!isMcq),
            };

            if (isMcq) {
              baseQuestion.options = (q.options || []).map((opt: any, optIndex: number) => ({
                option_text: opt.text,
                option_id: "",
                is_correct: !!opt.is_correct,
                option_order: optIndex + 1,
              }));
            }

            return baseQuestion;
          }),
        };
      })
    : [
        // Single-type fallback (backwards compatible)
        {
          title: "Type : 1",
          description: `Answer All Of The Following [${Number(
            input.marks ?? input.marksPerQuestion ?? 1
          )}*${aiQuestions.length}= ${Number(input.marks ?? input.marksPerQuestion ?? 1) * aiQuestions.length}]`,
          section_id: "",
          section_order: 1,
          questions: aiQuestions.map((q: any, index: number) => ({
            question_type_id:
              input.question_type_id ??
              input.questionTypeId ??
              "93bf94db-0130-4d42-9b91-4fb6b36df8dd",
            question_id: "",
            question_text: q.question_text,
            is_required: false,
            question_order: index + 1,
            points: Number(input.marks ?? input.marksPerQuestion ?? 1),
            options: (q.options || []).map((opt: any, optIndex: number) => ({
              option_text: opt.text,
              option_id: "",
              is_correct: !!opt.is_correct,
              option_order: optIndex + 1,
            })),
            answer_key: makeAnswerKey(false),
          })),
        },
      ];

  return {
    title: input.title,
    description: input.description,
    client_id: input.client_id,

    sections,

    // Keep the shape exactly like your sample payload (top-level questions exists).
    questions: [
      {
        question_type_id: "7f3be2a0-2c44-4f6d-a8de-9c0c2d9a3e10",
        question_id: "",
        question_text: "Untitled Question",
        is_required: false,
        question_order: 1,
        points: Number(input.marks ?? input.marksPerQuestion ?? 1),
      },
    ],

    settings: {
      confirmation_email: true,
      default_question_point: Number(input.marks ?? input.marksPerQuestion ?? 1),
      edit_after_submit: true,
      show_summary: true,
      quiz_mode: true,
      release_score_immediately: true,
      show_correct_answers: true,
      require_sign_in: true,
      respondent_can_view_answers: true,
      notify_on_new_response: true
    }
  };
}
