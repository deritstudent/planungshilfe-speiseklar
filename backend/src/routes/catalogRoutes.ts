import type { DatabaseSync } from "node:sqlite";
import { Router } from "express";
import { z } from "zod";
import { ALLERGEN_CODES, ALLERGENS } from "../domain/allergens";
import { requireAuth, requireKitchen } from "../auth";
import { parseBody } from "../http";
import {
  deleteChild,
  deleteRecipe,
  insertChild,
  insertRecipe,
  listGroups,
  listRecipes,
  updateRecipe,
} from "../repository";

const allergenSchema = z.array(
  z.enum(ALLERGEN_CODES, { message: "Ein Allergen ist unbekannt" }),
);

const recipeSchema = z.object({
  title: z.string().trim().min(1, "Der Name des Gerichts fehlt").max(80),
  description: z.string().trim().max(280),
  allergens: allergenSchema,
});

const childSchema = z.object({
  groupId: z.number().int().positive("Die Gruppe fehlt"),
  label: z.string().trim().min(1, "Die Bezeichnung des Kindes fehlt").max(40),
  allergens: allergenSchema,
});

export function catalogRoutes(): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/allergens", (_req, res) => {
    res.json(ALLERGENS);
  });

  router.get("/groups", (req, res) => {
    res.json(listGroups(req.app.locals.db as DatabaseSync));
  });

  router.post("/children", requireKitchen, (req, res) => {
    const body = parseBody(childSchema, req.body);
    const child = insertChild(req.app.locals.db as DatabaseSync, body);
    res.status(201).json(child);
  });

  router.delete("/children/:id", requireKitchen, (req, res) => {
    const id = Number(req.params.id);
    const removed = deleteChild(req.app.locals.db as DatabaseSync, id);
    if (!removed) {
      res.status(404).json({ error: "Das Kind gibt es nicht" });
      return;
    }
    res.status(204).send();
  });

  router.get("/recipes", (req, res) => {
    res.json(listRecipes(req.app.locals.db as DatabaseSync));
  });

  router.post("/recipes", requireKitchen, (req, res) => {
    const body = parseBody(recipeSchema, req.body);
    res.status(201).json(insertRecipe(req.app.locals.db as DatabaseSync, body));
  });

  router.put("/recipes/:id", requireKitchen, (req, res) => {
    const body = parseBody(recipeSchema, req.body);
    res.json(updateRecipe(req.app.locals.db as DatabaseSync, Number(req.params.id), body));
  });

  router.delete("/recipes/:id", requireKitchen, (req, res) => {
    deleteRecipe(req.app.locals.db as DatabaseSync, Number(req.params.id));
    res.status(204).send();
  });

  return router;
}
