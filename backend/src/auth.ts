import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { Role, SessionUser } from "./domain/types";
import { HttpError } from "./http";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const actual = scryptSync(password, salt, 32);
  const expected = Buffer.from(hash, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function signToken(user: SessionUser, secret: string): string {
  return jwt.sign(
    { username: user.username, displayName: user.displayName, role: user.role },
    secret,
    { subject: String(user.id), expiresIn: "12h" },
  );
}

export function readToken(token: string, secret: string): SessionUser {
  const payload = jwt.verify(token, secret);
  if (typeof payload === "string" || payload.sub == null) {
    throw new HttpError(401, "Anmeldung ungültig");
  }
  const role = payload.role;
  if (role !== "kitchen" && role !== "group_lead") {
    throw new HttpError(401, "Anmeldung ungültig");
  }
  if (typeof payload.username !== "string" || typeof payload.displayName !== "string") {
    throw new HttpError(401, "Anmeldung ungültig");
  }
  return {
    id: Number(payload.sub),
    username: payload.username,
    displayName: payload.displayName,
    role: role as Role,
  };
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.header("authorization") ?? "";
  const match = /^Bearer (.+)$/.exec(header);
  if (!match) {
    next(new HttpError(401, "Anmeldung erforderlich"));
    return;
  }
  try {
    res.locals.user = readToken(match[1], req.app.locals.jwtSecret as string);
    next();
  } catch {
    next(new HttpError(401, "Anmeldung ungültig"));
  }
}

export function requireKitchen(_req: Request, res: Response, next: NextFunction): void {
  const user = res.locals.user as SessionUser | undefined;
  if (!user || user.role !== "kitchen") {
    next(new HttpError(403, "Nur die Küchenleitung darf diese Änderung vornehmen"));
    return;
  }
  next();
}
