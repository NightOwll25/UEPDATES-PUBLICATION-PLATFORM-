/*
 * utils/articleFilters.js
 * Purpose: sort a list of articles and narrow it down by the visitor's
 *          search text, month, and year.
 * Used by: University, Campus, Announcements pages and CollegeDetail.
 */

import { getDateParts, getPublicationTimestamp } from "./dates";

// Return a NEW list of articles sorted by date.
// order: "newest" (default) or "oldest".
export function sortArticles(articles, order = "newest") {
  return [...articles].sort((a, b) => {
    const difference = getPublicationTimestamp(a) - getPublicationTimestamp(b);

    return order === "newest" ? -difference : difference;
  });
}

// Return only the articles that match the search text and the chosen
// month and year. An empty month or year means "any".
export function filterArticles(articles, search, month, year) {
  const searchTerm = search.trim().toLowerCase();

  return articles.filter((article) => {
    // Everything a visitor might search for, joined into one lowercase string.
    const searchableText = [
      article.title,
      article.excerpt,
      article.category,
      article.section,
      article.date,
    ]
      .join(" ")
      .toLowerCase();

    const dateParts = getDateParts(article.dateRaw || article.date);

    return (
      searchableText.includes(searchTerm) &&
      (!month || dateParts.month === month) &&
      (!year || dateParts.year === year)
    );
  });
}
