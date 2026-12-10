import mongoose from "mongoose";
import schema from "./schema";
import attemptSchema from "./attemptSchema";
const model = mongoose.model("QuizModel", schema);
export const attemptModel = mongoose.model("QuizAttemptModel", attemptSchema);
export default model;
