import TodosDao from "./dao";

export default function TodoRoutes(app) {
  const dao = TodosDao();
  const findTodos = async (req, res) => {
    const { completed } = req.query;
    if (completed !== undefined) {
      res.json(await dao.findTodos(completed === "true"));
      return;
    }
    res.json(await dao.findTodos(undefined));
  };
  const findTodoById = async (req, res) => {
    const todo = await dao.findTodoById(req.params.id);
    if (!todo) {
      res.status(404).json({ message: `Unable to find Todo with ID ${req.params.id}` });
      return;
    }
    res.json(todo);
  };
  const createTodo = async (req, res) => {
    const created = await dao.createTodo({
      title: "New Todo",
      completed: false,
      ...req.body,
    });
    res.json(created);
  };
  const updateTodo = async (req, res) => {
    const { _id, id, ...updates } = req.body;
    const status = await dao.updateTodo(req.params.id, updates);
    if (status.matchedCount === 0) {
      res.status(404).json({ message: `Unable to update Todo with ID ${req.params.id}` });
      return;
    }
    res.json(await dao.findTodoById(req.params.id));
  };
  const deleteTodo = async (req, res) => {
    const status = await dao.deleteTodo(req.params.id);
    if (status.deletedCount === 0) {
      res.status(404).json({ message: `Unable to delete Todo with ID ${req.params.id}` });
      return;
    }
    res.sendStatus(200);
  };
  app.get("/lab6/todos", findTodos);
  app.post("/lab6/todos", createTodo);
  app.get("/lab6/todos/:id", findTodoById);
  app.put("/lab6/todos/:id", updateTodo);
  app.delete("/lab6/todos/:id", deleteTodo);
}
