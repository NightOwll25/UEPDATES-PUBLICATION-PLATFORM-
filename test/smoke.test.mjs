// Integration smoke test for server.mjs: routes, rendered metadata, caching.
// No dependencies beyond Node's standard library. Run with `npm test`.
//
// It serves the built app from dist/, so run `npm run build` first (or use the
// deployed copy). A stub WordPress answers the REST calls, so no CMS is needed.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer as createNetServer } from "node:net";
import { createServer as createHttpServer } from "node:http";
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const projectRoot = process.cwd();
const distIndex = join(projectRoot, "dist", "index.html");

if (!existsSync(distIndex)) {
  throw new Error("dist/index.html is missing — run `npm run build` before `npm test`.");
}

async function freePort() {
  const probe = createNetServer();
  await new Promise((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const { port } = probe.address();
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

const wpPort = await freePort();
const appPort = await freePort();
const appUrl = `http://127.0.0.1:${appPort}`;

const posts = {
  1: {
    title: { rendered: "Hello &amp; <b>World</b>" },
    excerpt: { rendered: "<p>An <em>excerpt</em> here.</p>" },
    date: "2026-12-05T10:00:00",
    _embedded: {
      "wp:featuredmedia": [
        { source_url: "/wp-content/uploads/hero.jpg", alt_text: "Hero <alt> & more" },
      ],
    },
  },
};

let wpHits = 0;
const wpHttp = createHttpServer((req, res) => {
  wpHits += 1;
  const id = new URL(req.url, "http://stub").pathname.split("/").pop();
  if (posts[id]) {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(posts[id]));
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end('{"code":"rest_post_invalid_id"}');
});
await new Promise((resolve) => wpHttp.listen(wpPort, "127.0.0.1", resolve));

const app = spawn(process.execPath, ["server.mjs"], {
  cwd: projectRoot,
  env: {
    ...process.env,
    NODE_ENV: "production",
    PORT: String(appPort),
    UEPDATES_SITE_URL: appUrl,
    UEPDATES_WP_BASE_URL: `http://127.0.0.1:${wpPort}`,
    UEPDATES_ALLOW_HTTP: "",
  },
  stdio: ["ignore", "pipe", "pipe"],
});

let serverLog = "";
app.stdout.on("data", (chunk) => (serverLog += chunk));
app.stderr.on("data", (chunk) => (serverLog += chunk));

let ready = false;
for (let attempt = 0; attempt < 200 && !ready; attempt += 1) {
  try {
    ready = (await fetch(`${appUrl}/healthz`)).ok;
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

if (!ready) {
  app.kill();
  throw new Error(`server.mjs did not start:\n${serverLog}`);
}

after(() => {
  app.kill();
  wpHttp.close();
});

test("GET /healthz reports ok with security headers", async () => {
  const response = await fetch(`${appUrl}/healthz`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("GET /config.js renders the runtime WordPress URL", async () => {
  const response = await fetch(`${appUrl}/config.js`);

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /application\/javascript/);
  assert.match(
    await response.text(),
    new RegExp(`window\\.UEPDATES_CONFIG = \\{"wpBaseUrl":"http://127\\.0\\.0\\.1:${wpPort}"\\};`),
  );
});

test("GET / serves the built SPA shell", async () => {
  const response = await fetch(`${appUrl}/`);

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.match(await response.text(), /<div id="root">/);
});

test("POST is refused with 405", async () => {
  const response = await fetch(`${appUrl}/`, { method: "POST" });

  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, HEAD");
});

test("GET /article/1 renders post metadata", async () => {
  const response = await fetch(`${appUrl}/article/1`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /<title>Hello &amp; World \| UEPDATES<\/title>/);
  assert.match(html, new RegExp(`property="og:url" content="${appUrl}/article/1"`));
  assert.match(html, new RegExp(`rel="canonical" href="${appUrl}/article/1"`));
  assert.match(
    html,
    new RegExp(`property="og:image" content="http://127\\.0\\.0\\.1:${wpPort}/wp-content/uploads/hero\\.jpg"`),
  );
  assert.match(html, /property="og:image:alt" content="Hero &lt;alt&gt; &amp; more"/);
  assert.match(html, /property="article:published_time" content="2026-12-05T10:00:00"/);
});

test("GET /article/<missing> is 404 and noindex", async () => {
  const response = await fetch(`${appUrl}/article/999`);

  assert.equal(response.status, 404);
  assert.match(await response.text(), /name="robots" content="noindex, follow"/);
});

test("unknown route is 404", async () => {
  const response = await fetch(`${appUrl}/no-such-page`);

  assert.equal(response.status, 404);
  assert.match(await response.text(), /Page not found \| UEPDATES/);
});

test("built assets are served with immutable caching", async () => {
  const assets = join(projectRoot, "dist", "assets");

  if (!existsSync(assets)) return;

  const name = readdirSync(assets).find((file) => file.endsWith(".js"));
  if (!name) return;

  const response = await fetch(`${appUrl}/assets/${name}`);

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "public, max-age=31536000, immutable");
});

test("article metadata is cached between requests", async () => {
  await fetch(`${appUrl}/article/1`);
  const hits = wpHits;

  await fetch(`${appUrl}/article/1`);

  assert.equal(wpHits, hits);
});
