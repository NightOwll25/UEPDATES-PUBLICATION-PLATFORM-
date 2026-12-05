/*
 * api/comments.js
 * Purpose: read and submit article comments.
 * Used by: the article page, through api/wordpress.js
 */

import { WP_API, UEPDATES_API } from "./config";

// Retrieves approved comments for one WordPress post.
export async function getComments(postId) {
  const response = await fetch(
    `${WP_API}/comments?post=${encodeURIComponent(
      postId
    )}&status=approve&per_page=100&orderby=date&order=asc`
  );

  if (!response.ok) {
    throw new Error(`Unable to load comments. HTTP status: ${response.status}`);
  }

  return response.json();
}

/*
 * Submits a guest comment through the custom UEPDATES REST endpoint.
 * Public comments include basic bot checks and are held for moderation.
 */
export async function submitComment({
  postId,
  authorName,
  authorEmail,
  content,
  website = "",
  formTimestamp,
}) {
  const response = await fetch(`${UEPDATES_API}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      post: Number(postId),
      author_name: authorName.trim(),
      author_email: authorEmail.trim(),
      content: content.trim(),
      website: website.trim(),
      form_ts: Number(formTimestamp),
    }),
  });

  // WordPress may return a useful error message in its response body.
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message ||
        `Unable to submit your comment. HTTP status: ${response.status}`
    );
  }

  return result;
}
