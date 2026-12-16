import type { DatabaseSync } from "node:sqlite";
import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireKitchen } from "../auth";
import { DomainError } from "../domain/errors";
import { mondayOf, shiftWeek } from "../domain/weeks";
import type { WeekPlan } from "../domain/types";
import { HttpError, parseBody } from "../http";
import { listConflicts, listEntries, replacePlan } from "../repository";

const planSchema = z.object({
  entries: z
    .array(
      z.object({
        weekday: z.number().int().min(0).max(4),
        slot: z.enum(["lunch", "snack"]),
        recipeId: z.number().int().positive(),
      }),
    )
    .length(10, "Der Plan braucht fünf Tage mit Mittagessen und Zwischenmahlzeit"),
});

function weekPlan(db: DatabaseSync, weekStart: string): WeekPlan {
  return {
    weekStart,
    previousWeek: shiftWeek(weekStart, -1),
    nextWeek: shiftWeek(weekStart, 1),
    entries: listEntries(db, weekStart),
    conflicts: listConflicts(db, weekStart),
  };
}

export function weekRoutes(): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/weeks/current", (_req, res) => {
    res.json({ weekStart: mondayOf(new Date()) });
  });

  router.get("/weeks/:weekStart", (req, res) => {
    const weekStart = readWeek(req.params.weekStart);
    res.json(weekPlan(req.app.locals.db as DatabaseSync, weekStart));
  });

  router.put("/weeks/:weekStart", requireKitchen, (req, res) => {
    const weekStart = readWeek(req.params.weekStart);
    const body = parseBody(planSchema, req.body);
    const db = req.app.locals.db as DatabaseSync;
    replacePlan(db, weekStart, body.entries);
    res.json(weekPlan(db, weekStart));
  });

  return router;
}

function readWeek(value: string | string[]): string {
  const weekStart = Array.isArray(value) ? value[0] : value;
  try {
    shiftWeek(weekStart, 0);
  } catch (error) {
    if (error instanceof DomainError) throw new HttpError(400, error.message);
    throw error;
  }
  return weekStart;
}
