import QuizzesDao from "./dao";

const normalize = (text) => String(text ?? "").trim().toLowerCase();

// Scores answers ({ [questionId]: answer }) against a quiz's questions.
function gradeQuiz(quiz, answers = {}) {
  const results = {};
  let score = 0;
  let total = 0;
  for (const question of quiz.questions) {
    const answer = answers[question._id];
    let correct = false;
    if (question.type === "MULTIPLE_CHOICE") {
      const choice = question.choices.find((c) => c._id === answer);
      correct = !!choice && choice.correct;
    } else if (question.type === "TRUE_FALSE") {
      correct = answer === question.correct;
    } else if (question.type === "FILL_IN_BLANK") {
      correct = question.answers.some((a) => normalize(a) === normalize(answer));
    }
    results[question._id] = correct;
    total += question.points;
    if (correct) score += question.points;
  }
  return { results, score, total };
}

export default function QuizRoutes(app) {
  const dao = QuizzesDao();

  const isFaculty = (req) => {
    const currentUser = req.session["currentUser"];
    return !!currentUser && (currentUser.role === "FACULTY" || currentUser.role === "ADMIN");
  };

  const findQuizzesForCourse = async (req, res) => {
    const quizzes = await dao.findQuizzesForCourse(req.params.courseId);
    res.json(isFaculty(req) ? quizzes : quizzes.filter((q) => q.published));
  };
  const findQuizById = async (req, res) => {
    const quiz = await dao.findQuizById(req.params.quizId);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    res.json(quiz);
  };
  const createQuizForCourse = async (req, res) => {
    if (!isFaculty(req)) {
      res.sendStatus(403);
      return;
    }
    const created = await dao.createQuiz({ ...req.body, course: req.params.courseId });
    res.json(created);
  };
  const updateQuiz = async (req, res) => {
    if (!isFaculty(req)) {
      res.sendStatus(403);
      return;
    }
    const { _id, __v, ...updates } = req.body;
    await dao.updateQuiz(req.params.quizId, updates);
    res.json(await dao.findQuizById(req.params.quizId));
  };
  const deleteQuiz = async (req, res) => {
    if (!isFaculty(req)) {
      res.sendStatus(403);
      return;
    }
    const status = await dao.deleteQuiz(req.params.quizId);
    res.send(status);
  };

  // Faculty preview: grade without saving anything.
  const gradePreview = async (req, res) => {
    const quiz = await dao.findQuizById(req.params.quizId);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    res.json(gradeQuiz(quiz, req.body.answers));
  };

  const findMyAttempts = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const attempts = await dao.findAttemptsForUser(req.params.quizId, currentUser._id);
    res.json({ count: attempts.length, last: attempts[attempts.length - 1] ?? null });
  };

  const submitAttempt = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const quiz = await dao.findQuizById(req.params.quizId);
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: "Quiz is not available" });
      return;
    }
    if (quiz.accessCode && req.body.accessCode !== quiz.accessCode) {
      res.status(403).json({ message: "Incorrect access code" });
      return;
    }
    const attempts = await dao.findAttemptsForUser(quiz._id, currentUser._id);
    const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
    if (attempts.length >= allowed) {
      res.status(403).json({ message: "No attempts left" });
      return;
    }
    const answers = req.body.answers ?? {};
    const { results, score, total } = gradeQuiz(quiz, answers);
    const attempt = await dao.createAttempt({
      quiz: quiz._id,
      user: currentUser._id,
      attempt: attempts.length + 1,
      answers,
      results,
      score,
      total,
    });
    res.json(attempt);
  };

  const findMyLastAttemptsForCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.json({});
      return;
    }
    res.json(await dao.findLastAttemptsForCourse(req.params.courseId, currentUser._id));
  };

  app.get("/api/courses/:courseId/quizzes/attempts", findMyLastAttemptsForCourse);
  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuizForCourse);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
  app.post("/api/quizzes/:quizId/grade", gradePreview);
  app.get("/api/quizzes/:quizId/attempts", findMyAttempts);
  app.post("/api/quizzes/:quizId/attempts", submitAttempt);
}
