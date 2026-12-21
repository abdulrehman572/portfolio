import { Buffer } from "node:buffer";
import { get, put } from "@vercel/blob";
import { after } from "next/server";
import { getServerSession } from "next-auth";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { authOptions } from "../../auth";
import { createVercelDatabase } from "../../lib/vercel-database";
import { handle } from "../../worker/api.mjs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type WorkerAssets = {
  admin: string;
  login: string;
  js: string;
  css: string;
};

let workerAssets: Promise<WorkerAssets> | undefined;

function loadWorkerAssets() {
  workerAssets ??= Promise.all([
    readFile(join(process.cwd(), "worker/admin.html"), "utf8"),
    readFile(join(process.cwd(), "worker/login.html"), "utf8"),
    readFile(join(process.cwd(), "worker/studio.js"), "utf8"),
    readFile(join(process.cwd(), "worker/studio.css"), "utf8"),
  ]).then(([admin, login, js, css]) => ({ admin, login, js, css }));
  return workerAssets;
}

function requiredEnvironment(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required Vercel environment variable: ${name}`);
  return value;
}

async function handleRequest(request: Request) {
  const session = await getServerSession(authOptions);
  const headers = new Headers(request.headers);
  headers.delete("oai-authenticated-user-id");
  headers.delete("oai-authenticated-user-email");
  headers.delete("oai-authenticated-user-full-name");
  headers.delete("oai-authenticated-user-full-name-encoding");

  const user = session?.user;
  if (user?.id && user.email) {
    headers.set("oai-authenticated-user-id", user.id);
    headers.set("oai-authenticated-user-email", user.email);
  }
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    headers.set("CF-Connecting-IP", forwardedFor.split(",").at(-1)?.trim() ?? "shared");
  }

  const database = createVercelDatabase(requiredEnvironment("DATABASE_URL"));
  const ownerEmail = requiredEnvironment("PORTFOLIO_OWNER");
  const env = {
    DB: database,
    PORTFOLIO_OWNER: ownerEmail,
    BUCKET: {
      async put(
        key: string,
        body: Uint8Array,
        options: { httpMetadata: { contentType: string } },
      ) {
        await put(key, Buffer.from(body), {
          access: "private",
          addRandomSuffix: false,
          contentType: options.httpMetadata.contentType,
        });
      },
      async get(key: string) {
        const result = await get(key, { access: "private" });
        if (result?.statusCode !== 200) return null;
        return {
          body: result.stream,
          httpMetadata: { contentType: result.blob.contentType },
        };
      },
    },
  };
  const context = {
    waitUntil(promise: Promise<unknown>) {
      after(() => promise.then(() => undefined));
    },
  };

  return handle(
    new Request(request, { headers }),
    env,
    context,
    await loadWorkerAssets(),
  );
}

export const GET = handleRequest;
export const HEAD = handleRequest;
export const POST = handleRequest;
