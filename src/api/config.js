/*
 * Runtime configuration is loaded from public/config.js before the app.
 * VITE_WP_BASE_URL remains available as a build-time fallback. Development
 * still defaults to the Local site; production requires an explicit URL.
 */

const runtimeBaseUrl = String(window.UEPDATES_CONFIG?.wpBaseUrl || "").trim();

const buildBaseUrl = String(import.meta.env.VITE_WP_BASE_URL || "").trim();

const hasExplicitWordPressUrl = Boolean(runtimeBaseUrl || buildBaseUrl);
const useDevelopmentProxy = import.meta.env.DEV && !hasExplicitWordPressUrl;

const configuredBaseUrl =
  runtimeBaseUrl ||
  buildBaseUrl ||
  (import.meta.env.DEV ? "http://uepdates.development" : "");

export const WP_CONFIG_ERROR = configuredBaseUrl
  ? ""
  : "WordPress is not configured. Set wpBaseUrl in public/config.js before loading the site.";

// Site address without a trailing slash, e.g. "https://cms.example.com".
export const WP_BASE_URL = configuredBaseUrl.replace(/\/+$/, "");

// Built-in WordPress REST API (posts, categories, comments, media).
export const WP_API = useDevelopmentProxy
  ? "/wp-json/wp/v2"
  : `${WP_BASE_URL}/wp-json/wp/v2`;

// Custom UEPDATES plugin endpoints (guest comments, likes).
export const UEPDATES_API = useDevelopmentProxy
  ? "/wp-json/uepdates/v1"
  : `${WP_BASE_URL}/wp-json/uepdates/v1`;

export function resolveWordPressUrl(value) {
  if (!useDevelopmentProxy || typeof value !== "string") {
    return value;
  }

  return (
    value
      .replaceAll(WP_BASE_URL, window.location.origin)
      .replaceAll("//uepdates.development", window.location.origin)
      // WordPress can report a different origin than the one the dev server
      // proxies (a LAN address, a staging host). Those files are reachable
      // through the proxy, so keep upload and asset links same-origin rather
      // than leaving an address that may no longer exist.
      .replace(
        /(?:https?:)?\/\/[^/"'\s]+\/wp-(?:content|includes)\//g,
        (match) =>
          match.replace(
            /^(?:https?:)?\/\/[^/"'\s]+/,
            window.location.origin,
          ),
      )
  );
}
