import { neon } from '@neondatabase/serverless';
import type { EstimateResult, SavedScenario, WorkloadInput } from './types';

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL environment variable is not set. Add your Neon PostgreSQL connection string to .env.local.'
    );
  }
  return neon(url);
}

let tableInitialized = false;

async function ensureTable() {
  if (tableInitialized) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      input JSONB NOT NULL,
      result JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  tableInitialized = true;
}

export async function listScenarios(): Promise<SavedScenario[]> {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, input, result, created_at
    FROM scenarios
    ORDER BY created_at DESC
    LIMIT 50
  `;
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    input: row.input as WorkloadInput,
    result: row.result as EstimateResult,
    createdAt: new Date(row.created_at as string).toISOString(),
  }));
}

export async function getScenarioById(
  id: string
): Promise<SavedScenario | null> {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, input, result, created_at
    FROM scenarios
    WHERE id = ${id}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    id: String(row.id),
    name: String(row.name),
    input: row.input as WorkloadInput,
    result: row.result as EstimateResult,
    createdAt: new Date(row.created_at as string).toISOString(),
  };
}

export async function saveScenario(
  name: string,
  input: WorkloadInput,
  result: EstimateResult
): Promise<SavedScenario> {
  await ensureTable();
  const sql = getSql();
  const id = crypto.randomUUID().slice(0, 8);
  const cleanName = name.trim() || 'Untitled Scenario';

  const rows = await sql`
    INSERT INTO scenarios (id, name, input, result)
    VALUES (${id}, ${cleanName}, ${JSON.stringify(input)}::jsonb, ${JSON.stringify(result)}::jsonb)
    RETURNING id, name, input, result, created_at
  `;
  const row = rows[0];
  return {
    id: String(row.id),
    name: String(row.name),
    input: row.input as WorkloadInput,
    result: row.result as EstimateResult,
    createdAt: new Date(row.created_at as string).toISOString(),
  };
}
