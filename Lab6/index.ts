import mongoose from "mongoose";
import TodoRoutes from "./todos/routes";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app) {
  const status = (req, res) => {
    const configured = !!process.env.DATABASE_CONNECTION_STRING;
    const connected = mongoose.connection.readyState === 1;
    res.json({
      mongo: connected,
      state: STATES[mongoose.connection.readyState] ?? "unknown",
      database: mongoose.connection.name,
      host: mongoose.connection.host,
      note: configured
        ? "Connected using DATABASE_CONNECTION_STRING"
        : "DATABASE_CONNECTION_STRING is not set; using the local default",
    });
  };
  app.get("/lab6/status", status);
  TodoRoutes(app);
}
