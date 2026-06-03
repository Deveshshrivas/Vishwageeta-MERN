"use strict";

const {
  ExamApplication,
  Exam,
  ExamResult,
  ExamAttempt,
} = require("../database/models/index");

/**
 * Calculate score from answers vs questions array.
 * questions: plain objects with { id, type, correct_option_index, marks }
 * answers:   plain objects with { question_id, selected_option_index, answer_text, is_correct }
 */
function calculateScore(answers, questions, passingScore = 0) {
  const qMap = {};
  for (const q of questions) qMap[q.id] = q;

  let total_marks = 0;
  let obtained_marks = 0;

  for (const q of questions) total_marks += parseFloat(q.marks) || 0;

  for (const ans of answers) {
    const q = qMap[ans.question_id];
    if (!q) continue;
    const marks = parseFloat(q.marks) || 0;
    if (q.type === "mcq") {
      if (ans.selected_option_index === q.correct_option_index)
        obtained_marks += marks;
    } else if (q.type === "direct_answer") {
      if (ans.is_correct === true) obtained_marks += marks;
    }
  }

  const percentage =
    total_marks === 0 ? 0 : (obtained_marks / total_marks) * 100;
  return {
    total_marks,
    obtained_marks,
    percentage,
    is_passed: percentage >= passingScore,
  };
}

/**
 * Recompute score for an attempt and update exam_results row.
 * Reads answers from the attempt's JSON field and questions from the exam's JSON field.
 */
async function recomputeScore(attemptId, passingScore = 0) {
  const attempt = await ExamAttempt.findByPk(attemptId, {
    include: [
      {
        model: ExamApplication,
        as: "application",
        include: [{ model: Exam, as: "exam", attributes: ["questions"] }],
      },
    ],
  });

  if (!attempt) throw new Error(`Attempt ${attemptId} not found`);

  const raw = attempt.application?.exam?.questions;
  const questions = Array.isArray(raw)
    ? raw
    : typeof raw === "string"
      ? JSON.parse(raw)
      : [];

  const answersMap = attempt.answers || {};
  const answers = Object.entries(answersMap).map(([question_id, ans]) => ({
    question_id,
    ...ans,
  }));

  const scoreData = calculateScore(answers, questions, passingScore);

  const result = await ExamResult.findOne({ where: { attempt_id: attemptId } });
  if (!result)
    throw new Error(`No exam_results row found for attempt_id ${attemptId}`);
  await result.update(scoreData);
  return result;
}

module.exports = { calculateScore, recomputeScore };
