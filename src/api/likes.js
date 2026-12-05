/*
 * api/likes.js
 * Purpose: article likes, stored by the UEPDATES WordPress plugin.
 * Used by: through api/wordpress.js (the article page does not call these yet)
 */

import { UEPDATES_API } from "./config";

// Browser storage key for the anonymous visitor ID.
const LIKE_VISITOR_KEY = "uepdates_like_visitor_id";

/*
 * Returns an anonymous ID for this browser, creating it on first use.
 * It is saved in localStorage so it survives page refreshes.
 * It is NOT a verified identity, only a way to count one like per browser.
 */
export function getLikeVisitorId() {
  let visitorId = localStorage.getItem(LIKE_VISITOR_KEY);

  if (!visitorId) {
    if (typeof crypto.randomUUID === "function") {
      // Modern browsers.
      visitorId = crypto.randomUUID();
    } else {
      // Fallback for browsers without randomUUID().
      visitorId =
        "uepdates-" +
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).slice(2) +
        Math.random().toString(36).slice(2);
    }

    localStorage.setItem(LIKE_VISITOR_KEY, visitorId);
  }

  return visitorId;
}

// Retrieves the saved like count and whether this visitor already liked.
export async function getArticleLikes(postId) {
  const visitorId = getLikeVisitorId();

  const response = await fetch(
    `${UEPDATES_API}/likes/${encodeURIComponent(
      postId
    )}?visitor_id=${encodeURIComponent(visitorId)}`
  );

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || "Unable to load article likes.");
  }

  return result;
}

// Retrieves visitor like states for a page of articles in one request.
export async function getArticleLikesBatch(postIds) {
  const ids = [...new Set(postIds.map(Number).filter(Boolean))].slice(0, 100);

  if (ids.length === 0) {
    return [];
  }

  const visitorId = getLikeVisitorId();
  const params = new URLSearchParams({
    post_ids: ids.join(","),
    visitor_id: visitorId,
  });
  const response = await fetch(`${UEPDATES_API}/likes?${params}`);
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || "Unable to load article likes.");
  }

  return Array.isArray(result.items) ? result.items : [];
}

// Toggles this visitor's like. WordPress returns the new total and state.
export async function toggleArticleLike(postId) {
  const visitorId = getLikeVisitorId();

  const response = await fetch(
    `${UEPDATES_API}/likes/${encodeURIComponent(postId)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ visitor_id: visitorId }),
    }
  );

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || "Unable to update article likes.");
  }

  return result;
}
