import mongoose from "mongoose";
const attemptSchema = new mongoose.Schema({
  _id: String,
  quiz: { type: String, ref: "QuizModel" },
  user: { type: String, ref: "UserModel" },
  attempt: Number,
  answers: { type: mongoose.Schema.Types.Mixed, default: {} },
  results: { type: mongoose.Schema.Types.Mixed, default: {} },
  score: Number,
  total: Number,
  submittedAt: { type: Date, default: Date.now },
},
{ collection: "quizAttempts", minimize: false });
export default attemptSchema;
