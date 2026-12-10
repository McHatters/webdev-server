import model, { attemptModel } from "./model";
import { v4 as uuidv4 } from "uuid";

export default function QuizzesDao() {
  function findQuizzesForCourse(courseId) {
    return model.find({ course: courseId });
  }
  function findQuizById(quizId) {
    return model.findById(quizId);
  }
  function createQuiz(quiz) {
    const newQuiz = { ...quiz, _id: uuidv4() };
    return model.create(newQuiz);
  }
  function updateQuiz(quizId, quizUpdates) {
    return model.updateOne({ _id: quizId }, { $set: quizUpdates });
  }
  async function deleteQuiz(quizId) {
    await attemptModel.deleteMany({ quiz: quizId });
    return model.deleteOne({ _id: quizId });
  }

  function findAttemptsForUser(quizId, userId) {
    return attemptModel.find({ quiz: quizId, user: userId }).sort({ attempt: 1 });
  }
  function createAttempt(attempt) {
    return attemptModel.create({ ...attempt, _id: uuidv4() });
  }
  async function findLastAttemptsForCourse(courseId, userId) {
    const quizzes = await model.find({ course: courseId }, { _id: 1 });
    const attempts = await attemptModel
      .find({ user: userId, quiz: { $in: quizzes.map((q) => q._id) } })
      .sort({ attempt: 1 });
    const last = {};
    for (const attempt of attempts) {
      last[attempt.quiz] = attempt;
    }
    return last;
  }

  return {
    findQuizzesForCourse, findQuizById, createQuiz, updateQuiz, deleteQuiz,
    findAttemptsForUser, createAttempt, findLastAttemptsForCourse,
  };
}
