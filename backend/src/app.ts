import cors from "cors";
import express from "express";
import type { DatabaseSync } from "node:sqlite";
import { errorHandler } from "./http";
import { authRoutes } from "./routes/authRoutes";
import { catalogRoutes } from "./routes/catalogRoutes";
import { weekRoutes } from "./routes/weekRoutes";

export function createApp(options: { db: DatabaseSync; jwtSecret: string }) {
  const app = express();
  app.locals.db = options.db;
  app.locals.jwtSecret = options.jwtSecret;
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/auth", authRoutes());
  app.use("/api", catalogRoutes());
  app.use("/api", weekRoutes());
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Nicht gefunden" });
  });
  app.use(errorHandler);
  return app;
}
