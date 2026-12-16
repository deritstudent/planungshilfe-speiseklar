import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodType } from "zod";
import { DomainError } from "./domain/errors";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message ?? "Ungültige Eingabe");
  }
  return result.data;
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof HttpError || error instanceof DomainError) {
    const status = error instanceof HttpError ? error.status : 400;
    res.status(status).json({ error: error.message });
    return;
  }
  if (error instanceof ZodError) {
    res.status(400).json({ error: error.issues[0]?.message ?? "Ungültige Eingabe" });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Interner Fehler" });
}
