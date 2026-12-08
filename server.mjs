import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const distRoot = path.join(projectRoot, "dist");
const isProduction = process.env.NODE_ENV === "production";
// Escape hatch for a LAN deployment that has no usable certificate authority.
// HTTPS stays required everywhere else; this only relaxes the scheme check.
const allowPlainHttp = /^(1|true|yes|on)$/i.test(
  String(process.env.UEPDATES_ALLOW_HTTP || "").trim(),
);

function isLoopbackHost(hostname) {
  return ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
}

function parseHttpUrl(name, value, { required = false, originOnly = false } = {}) {
  const rawValue = String(value || "").trim();

  if (!rawValue) {
    if (required) {
      throw new Error(`${name} is required when NODE_ENV=production.`);
    }

    return null;
  }

  let url;

  try {
    url = new URL(rawValue);
  } catch {
    throw new Error(`${name} must be an absolute HTTP or HTTPS URL.`);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`${name} must use HTTP or HTTPS.`);
  }

  if (url.username || url.password) {
    throw new Error(`${name} must not contain credentials.`);
  }

  if (url.search || url.hash) {
    throw new Error(`${name} must not contain a query string or fragment.`);
  }

  if (originOnly && url.pathname !== "/") {
    throw new Error(`${name} must be an origin without a path.`);
  }

  if (
    isProduction &&
    url.protocol !== "https:" &&
    !isLoopbackHost(url.hostname) &&
    !allowPlainHttp
  ) {
    throw new Error(
      `${name} must use HTTPS outside local development. Set UEPDATES_ALLOW_HTTP=true to serve a trusted LAN without TLS.`,
    );
  }

  return url;
}

const port = Number(process.env.PORT || 4173);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

const wordpressUrl = parseHttpUrl(
  "UEPDATES_WP_BASE_URL",
  process.env.UEPDATES_WP_BASE_URL ||
    (!isProduction ? process.env.VITE_WP_BASE_URL || "http://uepdates.development" : ""),
  { required: isProduction },
);
const siteUrl = parseHttpUrl("UEPDATES_SITE_URL", process.env.UEPDATES_SITE_URL, {
  required: isProduction,
  originOnly: true,
});
const wpBaseUrl = wordpressUrl ? wordpressUrl.href.replace(/\/+$/, "") : "";
const configuredSiteUrl = siteUrl ? siteUrl.origin : "";
const plainHttpOrigins = [wordpressUrl, siteUrl]
  .filter(
    (url) => url && url.protocol === "http:" && !isLoopbackHost(url.hostname),
  )
  .map((url) => url.origin);

if (isProduction && plainHttpOrigins.length) {
  console.warn(
    `UEPDATES_ALLOW_HTTP is set: serving ${plainHttpOrigins.join(
      ", ",
    )} over plain HTTP. Traffic is unencrypted — use this only on a trusted network.`,
  );
}

const metadataCache = new Map();
const cacheLifetime = 5 * 60 * 1000;
// The cache is a convenience, not state: cap it so a long-lived process cannot
// grow for its whole lifetime. Entries are inserted newest-last, so the oldest
// is evicted first.
const metadataCacheMax = 200;
const frontendRoutes = new Set([
  "/",
  "/welcome",
  "/university",
  "/campus",
  "/colleges",
  "/offices",
  "/newsletter",
  "/announcements",
]);
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

const mimeTypes = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const namedEntities = {
  amp: "&",
  apos: "'",
  hellip: "…",
  ldquo: "“",
  lsquo: "‘",
  lt: "<",
  mdash: "—",
  nbsp: " ",
  ndash: "–",
  quot: '"',
  rdquo: "”",
  rsquo: "’",
  gt: ">",
};

function decodeHtmlEntities(value) {
  return String(value).replace(
    /&(#x[\da-f]+|#\d+|[a-z]+);/gi,
    (entity, code) => {
      if (code.startsWith("#x")) {
        return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
      }

      if (code.startsWith("#")) {
        return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
      }

      return namedEntities[code.toLowerCase()] || entity;
    },
  );
}

function htmlToText(value) {
  return decodeHtmlEntities(
    String(value || "")
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function truncateDescription(value) {
  if (value.length <= 220) return value;

  return `${value.slice(0, 217).replace(/\s+\S*$/, "")}…`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function upsertMeta(html, attribute, key, content) {
  const keyPattern = escapeRegExp(key);
  const tagPattern = new RegExp(
    `<meta\\b(?=[^>]*\\b${attribute}\\s*=\\s*["']${keyPattern}["'])[^>]*>`,
    "i",
  );
  const tag = html.match(tagPattern);

  if (!tag) {
    const meta = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;
    return html.replace("</head>", `    ${meta}\n  </head>`);
  }

  const contentPattern = /\scontent\s*=\s*(["']).*?\1/i;
  const updatedTag = contentPattern.test(tag[0])
    ? tag[0].replace(
        contentPattern,
        ` content="${escapeHtml(content)}"`,
      )
    : tag[0].replace(/\s*\/?>$/, ` content="${escapeHtml(content)}" />`);

  return html.replace(tagPattern, () => updatedTag);
}

function upsertCanonical(html, url) {
  const linkPattern = /<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>/i;
  const link = html.match(linkPattern);

  if (!link) {
    return html.replace(
      "</head>",
      `    <link rel="canonical" href="${escapeHtml(url)}" />\n  </head>`,
    );
  }

  const hrefPattern = /\shref\s*=\s*(["']).*?\1/i;
  const updatedLink = hrefPattern.test(link[0])
    ? link[0].replace(hrefPattern, ` href="${escapeHtml(url)}"`)
    : link[0].replace(/\s*\/?>$/, ` href="${escapeHtml(url)}" />`);

  return html.replace(linkPattern, () => updatedLink);
}

function injectMetadata(html, metadata) {
  let result = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(metadata.title)}</title>`,
  );

  result = upsertMeta(result, "name", "description", metadata.description);
  result = upsertMeta(result, "name", "robots", metadata.robots);
  result = upsertMeta(result, "property", "og:type", metadata.type);
  result = upsertMeta(result, "property", "og:title", metadata.title);
  result = upsertMeta(result, "property", "og:description", metadata.description);
  result = upsertMeta(result, "property", "og:url", metadata.url);
  result = upsertMeta(result, "property", "og:image", metadata.image);
  result = upsertMeta(result, "property", "og:image:alt", metadata.imageAlt);
  result = upsertMeta(result, "name", "twitter:title", metadata.title);
  result = upsertMeta(
    result,
    "name",
    "twitter:description",
    metadata.description,
  );
  result = upsertMeta(result, "name", "twitter:image", metadata.image);
  result = upsertMeta(result, "name", "twitter:image:alt", metadata.imageAlt);

  if (metadata.publishedTime) {
    result = upsertMeta(
      result,
      "property",
      "article:published_time",
      metadata.publishedTime,
    );
  }

  return upsertCanonical(result, metadata.url);
}

function requestOrigin(request) {
  if (configuredSiteUrl) {
    return new URL(configuredSiteUrl).origin;
  }

  const forwardedProtocol = String(
    request.headers["x-forwarded-proto"] || "",
  )
    .split(",")[0]
    .trim();
  const protocol =
    forwardedProtocol || (request.socket.encrypted ? "https" : "http");

  return new URL(`${protocol}://${request.headers.host}`).origin;
}

async function fetchArticle(postId, origin) {
  const cacheKey = `${origin}:${postId}`;
  const cached = metadataCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < cacheLifetime) {
    return cached.article;
  }

  const response = await fetch(
    `${wpBaseUrl}/wp-json/wp/v2/posts/${postId}?_embed`,
    {
      headers: {
        Accept: "application/json",
        "User-Agent": "UEPDATES-LinkPreview/1.0",
      },
      signal: AbortSignal.timeout(5000),
    },
  );

  if (!response.ok) {
    return null;
  }

  const post = await response.json();
  const title = htmlToText(post.title?.rendered) || "Untitled article";
  const description =
    truncateDescription(htmlToText(post.excerpt?.rendered)) ||
    "Read the latest publication from the University of Eastern Philippines.";
  const featuredImage = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  const image = featuredImage
    ? new URL(featuredImage, wpBaseUrl).href
    : `${origin}/og-image.png`;
  // Alt text is plain text, not markup: stripping tags would eat a literal
  // "Hero <alt>". Decode entities and normalise whitespace only.
  const imageAlt = decodeHtmlEntities(
    post._embedded?.["wp:featuredmedia"]?.[0]?.alt_text || "",
  )
    .replace(/\s+/g, " ")
    .trim();

  const article = {
    title: `${title} | UEPDATES`,
    description,
    image,
    imageAlt: imageAlt || title,
    publishedTime: post.date || "",
  };

  metadataCache.delete(cacheKey);
  metadataCache.set(cacheKey, { article, timestamp: Date.now() });

  while (metadataCache.size > metadataCacheMax) {
    metadataCache.delete(metadataCache.keys().next().value);
  }

  return article;
}

function send(response, statusCode, body, contentType, extraHeaders = {}) {
  response.writeHead(statusCode, {
    ...securityHeaders,
    "Content-Type": contentType,
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  response.end(body);
}

async function serveFile(response, filePath, cacheControl) {
  try {
    const fileStat = await stat(filePath);

    if (!fileStat.isFile()) {
      return false;
    }

    const body = await readFile(filePath);
    const contentType =
      mimeTypes[path.extname(filePath).toLowerCase()] ||
      "application/octet-stream";

    send(response, 200, body, contentType, { "Cache-Control": cacheControl });
    return true;
  } catch {
    return false;
  }
}

const server = createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url, requestOrigin(request));
    const pathname = decodeURIComponent(requestUrl.pathname);
    const routePath =
      pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const origin = requestOrigin(request);

    if (request.method !== "GET" && request.method !== "HEAD") {
      send(response, 405, "Method not allowed", "text/plain; charset=utf-8", {
        Allow: "GET, HEAD",
      });
      return;
    }

    if (routePath === "/healthz") {
      send(
        response,
        200,
        JSON.stringify({ status: "ok" }),
        "application/json; charset=utf-8",
        { "Cache-Control": "no-store" },
      );
      return;
    }

    if (routePath === "/config.js") {
      send(
        response,
        200,
        `window.UEPDATES_CONFIG = ${JSON.stringify({ wpBaseUrl })};\n`,
        "application/javascript; charset=utf-8",
        { "Cache-Control": "no-cache" },
      );
      return;
    }

    const requestedFile = path.resolve(distRoot, `.${routePath}`);

    if (
      requestedFile.startsWith(`${distRoot}${path.sep}`) &&
      path.extname(routePath)
    ) {
      const served = await serveFile(
        response,
        requestedFile,
        routePath.startsWith("/assets/")
          ? "public, max-age=31536000, immutable"
          : "public, max-age=3600",
      );

      if (served) return;

      send(response, 404, "Not found", "text/plain; charset=utf-8");
      return;
    }

    const indexHtml = await readFile(path.join(distRoot, "index.html"), "utf8");
    const articleMatch = routePath.match(/^\/article\/(\d+)$/);

    if (articleMatch) {
      const articleUrl = `${origin}/article/${articleMatch[1]}`;
      let article = null;

      try {
        article = await fetchArticle(articleMatch[1], origin);
      } catch {
        article = null;
      }

      const metadata = article
        ? { ...article, url: articleUrl, robots: "index, follow", type: "article" }
        : {
            title: "Article not found | UEPDATES",
            description:
              "The requested publication could not be found on UEPDATES.",
            image: `${origin}/og-image.png`,
            imageAlt: "UEPDATES",
            url: articleUrl,
            robots: "noindex, follow",
            type: "website",
          };

      send(
        response,
        article ? 200 : 404,
        injectMetadata(indexHtml, metadata),
        "text/html; charset=utf-8",
        { "Cache-Control": "no-cache" },
      );
      return;
    }

    if (!frontendRoutes.has(routePath)) {
      send(
        response,
        404,
        injectMetadata(indexHtml, {
          title: "Page not found | UEPDATES",
          description: "The page you requested could not be found on UEPDATES.",
          image: `${origin}/og-image.png`,
          imageAlt: "UEPDATES",
          url: `${origin}${routePath}`,
          robots: "noindex, follow",
          type: "website",
        }),
        "text/html; charset=utf-8",
        { "Cache-Control": "no-cache" },
      );
      return;
    }

    send(response, 200, indexHtml, "text/html; charset=utf-8", {
      "Cache-Control": "no-cache",
    });
  } catch {
    send(
      response,
      500,
      "Unable to serve UEPDATES.",
      "text/plain; charset=utf-8",
    );
  }
});

server.listen(port, () => {
  console.log(
    `UEPDATES is available at ${configuredSiteUrl || `http://localhost:${port}`}`,
  );
});
