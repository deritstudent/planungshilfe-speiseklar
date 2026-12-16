import { Router } from "express";
import { z } from "zod";
import { requireAuth, signToken, verifyPassword } from "../auth";
import { HttpError, parseBody } from "../http";
import { findUserByUsername } from "../repository";
import type { DatabaseSync } from "node:sqlite";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Der Benutzername fehlt"),
  password: z.string().min(1, "Das Passwort fehlt"),
});

export function authRoutes(): Router {
  const router = Router();

  router.post("/login", (req, res) => {
    const body = parseBody(loginSchema, req.body);
    const db = req.app.locals.db as DatabaseSync;
    const user = findUserByUsername(db, body.username);
    if (!user || !verifyPassword(body.password, user.passwordHash)) {
      throw new HttpError(401, "Benutzername oder Passwort ist falsch");
    }
    const session = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    };
    res.json({
      token: signToken(session, req.app.locals.jwtSecret as string),
      user: session,
    });
  });

  router.get("/me", requireAuth, (_req, res) => {
    res.json({ user: res.locals.user });
  });

  return router;
}
