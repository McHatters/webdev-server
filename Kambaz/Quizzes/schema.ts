import mongoose from "mongoose";

const choiceSchema = new mongoose.Schema({
  _id: String,
  text: String,
  correct: { type: Boolean, default: false },
});

const questionSchema = new mongoose.Schema({
  _id: String,
  type: {
    type: String,
    enum: ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_BLANK"],
    default: "MULTIPLE_CHOICE",
  },
  title: { type: String, default: "New Question" },
  points: { type: Number, default: 1 },
  question: { type: String, default: "" },
  choices: [choiceSchema],
  correct: { type: Boolean, default: true },
  answers: [String],
});

const schema = new mongoose.Schema({
  _id: String,
  course: String,
  title: { type: String, default: "Unnamed Quiz" },
  description: { type: String, default: "" },
  published: { type: Boolean, default: false },
  quizType: {
    type: String,
    enum: ["GRADED_QUIZ", "PRACTICE_QUIZ", "GRADED_SURVEY", "UNGRADED_SURVEY"],
    default: "GRADED_QUIZ",
  },
  assignmentGroup: {
    type: String,
    enum: ["QUIZZES", "EXAMS", "ASSIGNMENTS", "PROJECT"],
    default: "QUIZZES",
  },
  shuffleAnswers: { type: Boolean, default: true },
  timeLimit: { type: Number, default: 20 },
  multipleAttempts: { type: Boolean, default: false },
  howManyAttempts: { type: Number, default: 1 },
  showCorrectAnswers: { type: String, default: "IMMEDIATELY" },
  accessCode: { type: String, default: "" },
  oneQuestionAtATime: { type: Boolean, default: true },
  webcamRequired: { type: Boolean, default: false },
  lockQuestionsAfterAnswering: { type: Boolean, default: false },
  due: String,
  available: String,
  until: String,
  questions: [questionSchema],
},
{ collection: "quizzes" });
export default schema;
