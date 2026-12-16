import { join } from "node:path";
import { createApp } from "./app";
import { migrate, openDatabase } from "./db";
import { mondayOf } from "./domain/weeks";
import { seedIfEmpty } from "./seed";

const port = Number(process.env.PORT ?? 3001);
const filename = process.env.DATABASE_PATH ?? join(process.cwd(), "data", "speiseklar.sqlite");
const secret = process.env.JWT_SECRET ?? "dev-secret-speiseklar";

const db = openDatabase(filename);
migrate(db);
seedIfEmpty(db, mondayOf(new Date()));

createApp({ db, jwtSecret: secret }).listen(port, () => {
  console.log(`Speiseklar-API hört auf http://localhost:${port}`);
});
