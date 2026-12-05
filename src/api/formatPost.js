
/*
 * api/formatPost.js
 * Purpose: convert a raw WordPress post into the simple object the React
 *          pages use. Every page receives posts in this shape.
 * Used by: api/posts.js
 */

import { getPostCategories } from "./categories";
import { resolveWordPressUrl } from "./config";
import { extractPdfUrl } from "./extractPdfUrl";
import { stripHtmlTags } from "./htmlText";

export function formatPost(post) {
  const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
  const categories = getPostCategories(post);
  const content = resolveWordPressUrl(post.content?.rendered || "");
  const meta = post.meta || {};

  return {
    id: post.id,
    sticky: Boolean(post.sticky),

    // Rendered WordPress title.
    title: post.title?.rendered || "Untitled article",

    // Excerpt as plain text (HTML tags removed).
    excerpt: stripHtmlTags(post.excerpt?.rendered || ""),

    // Full article HTML, for pages that show the whole article.
    content,

    // Real WordPress permalink, not a guessed URL based on the post ID.
    link: resolveWordPressUrl(post.link || ""),

    // PDF download link, kept separate from the post permalink.
    pdfUrl: extractPdfUrl(content),

    // Actual WordPress publication date.
    dateRaw: post.date || "",
    date: post.date ? new Date(post.date).toLocaleDateString() : "",

    // Newsletter issue information, independent of the WordPress date.
    newsletterPublicationYear:
      Number(meta.newsletter_publication_year) || null,

    newsletterIssueMonth:
      Number(meta.newsletter_issue_month) || null,
    newsletterIssueType:
      meta.newsletter_issue_type === "special" ? "special" : "regular",

    // Author name, when WordPress includes it.
    publisher: post._embedded?.author?.[0]?.name || "UEPDATES",

    // "category" is the first category's name; "categories" keeps them all.
    category: categories[0]?.name || "Uncategorized",
    categories,

    // Featured image.
    image: resolveWordPressUrl(featuredMedia?.source_url || ""),
    imageAlt: featuredMedia?.alt_text || post.title?.rendered || "Article image",

    // Like count supplied by the UEPDATES plugin (0 when missing).
    likes: Number(post.uepdates_likes ?? 0),
    liked: Boolean(post.liked || post.uepdates_liked),
    likeStatusError: post.likeStatusError || "",
  };
}
