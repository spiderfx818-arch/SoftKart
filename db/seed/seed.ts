import { loadEnvConfig } from "@next/env";

async function seed() {
  loadEnvConfig(process.cwd());
  const { getDb } = await import("../../lib/db");
  getDb();
  console.log("SoftKart seed data is ready. Sample catalog entries are marked as demo data.");
}

void seed();
