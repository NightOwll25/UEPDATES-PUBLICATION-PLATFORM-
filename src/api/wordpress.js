/*
 * api/wordpress.js
 * Purpose: the single public entry point to everything WordPress.
 */

export { getPosts, getPost, getNewsletterIssues } from "./posts";
export { getComments, submitComment } from "./comments";
export {
  getArticleLikes,
  getArticleLikesBatch,
  toggleArticleLike,
} from "./likes";

export {
  normalizeCategory,
  postHasCategory,
  getCategories,
  getCategoryIds,
} from "./categories";