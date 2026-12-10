import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function TodosDao() {
  function findTodos(completed) {
    if (completed === undefined) {
      return model.find();
    }
    return model.find({ completed });
  }
  function findTodoById(todoId) {
    return model.findById(todoId);
  }
  function createTodo(todo) {
    const newTodo = { ...todo, _id: uuidv4() };
    return model.create(newTodo);
  }
  function updateTodo(todoId, todoUpdates) {
    return model.updateOne({ _id: todoId }, { $set: todoUpdates });
  }
  function deleteTodo(todoId) {
    return model.deleteOne({ _id: todoId });
  }
  return {
    findTodos, findTodoById, createTodo,
    updateTodo, deleteTodo,
  };
}
