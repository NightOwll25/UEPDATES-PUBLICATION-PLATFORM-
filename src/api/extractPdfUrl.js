/*
 * api/extractPdfUrl.js
 * Purpose: find the PDF download link inside a newsletter post's HTML.
 * Used by: api/formatPost.js
 *
 * Important: this can only find a link that is written in the post
 * content itself. It cannot see a PDF stored in a custom WordPress field
 * that the API request did not ask for.
 */

import { decodeHtmlEntities } from "./htmlText";

// Reads the href="..." value out of one <a ...>...</a> tag.
function getHref(anchor) {
  const href = anchor.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] || "";
  return decodeHtmlEntities(href).trim();
}

/*
 * Returns the PDF URL, or "" when no reliable one is found.
 * Checks, in order:
 *   1. a link whose URL ends in .pdf
 *   2. a link labelled "Download" / "PDF"
 *   3. a plain PDF URL typed into the content
 */
export function extractPdfUrl(content = "") {
  const html = String(content);

  // All <a> elements in the rendered post content.
  const anchorTags = html.match(/<a\b[^>]*>[\s\S]*?<\/a>/gi) || [];

  // 1. Prefer a link whose URL explicitly points to a PDF.
  for (const anchor of anchorTags) {
    const href = getHref(anchor);

    if (/\.pdf(?:$|[?#])/i.test(href)) {
      return href;
    }
  }

  // 2. Otherwise use a clearly labelled "Download PDF" style link.
  for (const anchor of anchorTags) {
    const href = getHref(anchor);
    const linkText = anchor
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .trim()
      .toLowerCase();

    if (
      href &&
      /download|pdf/i.test(linkText) &&
      !/^(javascript:|mailto:|#)/i.test(href)
    ) {
      return href;
    }
  }

  // 3. Some posts contain a plain URL instead of an anchor.
  const plainPdfLink = html.match(
    /https?:\/\/[^\s"'<>]+\.pdf(?:\?[^\s"'<>]*)?(?:#[^\s"'<>]*)?/i
  );

  if (plainPdfLink) {
    return decodeHtmlEntities(plainPdfLink[0]);
  }

  // No reliable PDF URL was found.
  return "";
}
