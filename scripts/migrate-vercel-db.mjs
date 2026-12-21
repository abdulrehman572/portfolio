import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set DATABASE_URL before applying the Vercel database schema.");
}

const sql = neon(connectionString);
const schema = await readFile(new URL("../db/vercel-schema.sql", import.meta.url), "utf8");

for (const statement of schema.split(";").map((part) => part.trim()).filter(Boolean)) {
  await sql.query(statement);
}

console.info("Vercel database schema is ready.");
