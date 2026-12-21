import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

type SqlValue = string | number | boolean | null | Uint8Array;
type Query = NeonQueryFunction<false, false>;
type Row = Record<string, unknown>;

function toPostgres(sql: string) {
  const ignoreConflict = /^\s*INSERT OR IGNORE INTO/i.test(sql);
  const query = sql.replace(/^\s*INSERT OR IGNORE INTO/i, "INSERT INTO");
  let parameter = 0;
  const parameterized = query.replace(/\?/g, () => `$${++parameter}`);
  if (!ignoreConflict) return parameterized;

  const returningIndex = parameterized.search(/\sRETURNING\b/i);
  return returningIndex === -1
    ? `${parameterized} ON CONFLICT DO NOTHING`
    : `${parameterized.slice(0, returningIndex)} ON CONFLICT DO NOTHING${parameterized.slice(returningIndex)}`;
}

class Statement {
  private values: SqlValue[] = [];

  constructor(
    private readonly query: Query,
    private readonly sql: string,
  ) {}

  bind(...values: SqlValue[]) {
    this.values = values;
    return this;
  }

  async first(): Promise<Row | null> {
    const rows = await this.query.query(toPostgres(this.sql), this.values);
    return rows[0] ?? null;
  }

  async all(): Promise<{ results: Row[] }> {
    return { results: await this.query.query(toPostgres(this.sql), this.values) };
  }

  async run(): Promise<{ results: Row[]; meta: { changes: number } }> {
    const results = await this.query.query(toPostgres(this.sql), this.values);
    return { results, meta: { changes: results.length } };
  }
}

export function createVercelDatabase(connectionString: string) {
  const query = neon(connectionString);
  return {
    prepare(sql: string) {
      return new Statement(query, sql);
    },
    async batch(statements: Statement[]) {
      return Promise.all(statements.map((statement) => statement.run()));
    },
  };
}
