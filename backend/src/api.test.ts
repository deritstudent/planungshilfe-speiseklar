import type { Express } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app";
import { migrate, openDatabase } from "./db";
import type { AllergenCode } from "./domain/allergens";
import { seedIfEmpty } from "./seed";

const WEEK = "2026-11-16";

type RecipeBody = { id: number; title: string; allergens: AllergenCode[] };
type ConflictBody = { weekday: number; slot: string; childLabel: string; allergens: AllergenCode[] };
type EntryBody = { weekday: number; slot: string; recipeId: number };

async function tokenFor(app: Express, username: string): Promise<string> {
  const response = await request(app).post("/api/auth/login").send({ username, password: username });
  expect(response.status).toBe(200);
  return response.body.token as string;
}

describe("HTTP-API", () => {
  let app: Express;

  beforeEach(() => {
    const db = openDatabase(":memory:");
    migrate(db);
    seedIfEmpty(db, WEEK);
    app = createApp({ db, jwtSecret: "test-secret" });
  });

  it("antwortet auf den Gesundheitscheck", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("weist eine falsche Anmeldung ab", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ username: "kueche", password: "falsch" });
    expect(response.status).toBe(401);
  });

  it("verlangt eine Anmeldung für den Plan", async () => {
    const response = await request(app).get(`/api/weeks/${WEEK}`);
    expect(response.status).toBe(401);
  });

  it("zeigt am Montag die Konflikte von Pfannkuchen", async () => {
    const token = await tokenFor(app, "leitung");
    const response = await request(app)
      .get(`/api/weeks/${WEEK}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    const mondayLunch = (response.body.conflicts as ConflictBody[]).filter(
      (conflict) => conflict.weekday === 0 && conflict.slot === "lunch",
    );
    expect(mondayLunch).toEqual([
      expect.objectContaining({ childLabel: "Kind A", allergens: ["milk"] }),
      expect.objectContaining({ childLabel: "Kind C", allergens: ["gluten", "eggs"] }),
    ]);
  });

  it("verbietet der Gruppenleitung das Ändern des Plans", async () => {
    const token = await tokenFor(app, "leitung");
    const response = await request(app)
      .put(`/api/weeks/${WEEK}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ entries: [] });
    expect(response.status).toBe(403);
  });

  it("entfernt den Montagskonflikt, wenn ein Gericht ohne Allergene geplant wird", async () => {
    const token = await tokenFor(app, "kueche");
    const recipes = await request(app).get("/api/recipes").set("Authorization", `Bearer ${token}`);
    const safe = (recipes.body as RecipeBody[]).find((recipe) => recipe.title === "Reis mit Ofengemüse");
    const current = await request(app).get(`/api/weeks/${WEEK}`).set("Authorization", `Bearer ${token}`);
    const entries = (current.body.entries as EntryBody[]).map((entry) => ({
      weekday: entry.weekday,
      slot: entry.slot,
      recipeId: entry.weekday === 0 && entry.slot === "lunch" ? safe?.id : entry.recipeId,
    }));

    const updated = await request(app)
      .put(`/api/weeks/${WEEK}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ entries });

    expect(updated.status).toBe(200);
    const mondayLunch = (updated.body.conflicts as ConflictBody[]).filter(
      (conflict) => conflict.weekday === 0 && conflict.slot === "lunch",
    );
    expect(mondayLunch).toEqual([]);
  });

  it("legt ein Gericht nur für die Küchenleitung an", async () => {
    const kitchen = await tokenFor(app, "kueche");
    const created = await request(app)
      .post("/api/recipes")
      .set("Authorization", `Bearer ${kitchen}`)
      .send({ title: "Grießbrei", description: "Mit Milch.", allergens: ["milk"] });
    expect(created.status).toBe(201);

    const lead = await tokenFor(app, "leitung");
    const denied = await request(app)
      .post("/api/recipes")
      .set("Authorization", `Bearer ${lead}`)
      .send({ title: "Wasser", description: "", allergens: [] });
    expect(denied.status).toBe(403);
  });

  it("weist einen Wochenanfang ab, der kein Montag ist", async () => {
    const token = await tokenFor(app, "kueche");
    const response = await request(app)
      .get("/api/weeks/2026-11-17")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(400);
  });
});
