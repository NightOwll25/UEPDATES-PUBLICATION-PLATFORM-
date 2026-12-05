/*
 * api/htmlText.js
 * Purpose: small helpers for cleaning text that WordPress returns as HTML.
 * Used by: api/extractPdfUrl.js, api/formatPost.js
 */

/*
 * Converts common HTML entities into normal characters.
 * Helps when WordPress returns links containing encoded characters,
 * e.g. "a&amp;b" becomes "a&b".
 */
export function decodeHtmlEntities(value = "") {
  return String(value)
    .replace(/&amp;/gi, "&")
    .replace(/&#038;/gi, "&")
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&hellip;/gi, "…")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&lsquo;|&#8216;/gi, "‘")
    .replace(/&rsquo;|&#8217;/gi, "’")
    .replace(/&ldquo;|&#8220;/gi, "“")
    .replace(/&rdquo;|&#8221;/gi, "”")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

/*
 * Removes HTML tags (and non-breaking spaces) so rich text can be shown
 * as plain text, e.g. in an article excerpt.
 */
export function stripHtmlTags(html = "") {
  return decodeHtmlEntities(
    String(html)
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " "),
  ).trim();
}
