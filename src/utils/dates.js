/*
 * utils/dates.js
 * Purpose: small helpers for working with publication dates.
 * Used by: utils/articleFilters.js, the filter components, and the
 *          Announcements and Newsletter pages.
 *
 * Posts carry two date fields (see api/formatPost.js):
 *   dateRaw  the original WordPress date, e.g. "2026-10-08T00:00:00"
 *            (used for sorting and filtering)
 *   date     a ready-to-display text version
 */

// The twelve months as { value: "01", label: "January" } ... for dropdowns
// and the newsletter archive. Built once when the app loads.
export const MONTHS = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label: new Date(2000, index, 1).toLocaleString("en", { month: "long" }),
}));

// Return the month, year, and day of a date as text parts ("10", "2026",
// "08"). Returns empty strings when the date is missing or invalid.
export function getDateParts(dateText) {
  if (!dateText || typeof dateText !== "string") {
    return { month: "", year: "", day: "" };
  }

  const date = new Date(dateText);

  if (Number.isNaN(date.getTime())) {
    return { month: "", year: "", day: "" };
  }

  return {
    month: String(date.getMonth() + 1).padStart(2, "0"),
    year: String(date.getFullYear()),
    day: String(date.getDate()).padStart(2, "0"),
  };
}

export function getRestDateRange(month = "", year = "") {
  if (!month && !year) return {};

  const selectedYear = Number(year) || new Date().getFullYear();
  const startMonth = month ? Number(month) - 1 : 0;
  const start = new Date(Date.UTC(selectedYear, startMonth, 1));
  const end = new Date(
    Date.UTC(selectedYear, startMonth + (month ? 1 : 12), 1)
  );

  return {
    after: start.toISOString(),
    before: end.toISOString(),
  };
}

// Return a number representing an article's date, so articles can be sorted.
// Articles with a missing or invalid date get 0, which sorts them last when
// newest-first and first when oldest-first.
export function getPublicationTimestamp(article) {
  const dateValue = article.dateRaw || article.date;
  const timestamp = new Date(dateValue).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
}

// Format assigned newsletter issue metadata, e.g. "October 2025".
export function formatNewsletterIssue(year, month) {
  const issueYear = Number(year);
  const issueMonth = Number(month);

  if (
    !Number.isInteger(issueYear) ||
    issueYear < 1900 ||
    issueYear > 2200 ||
    !Number.isInteger(issueMonth) ||
    issueMonth < 1 ||
    issueMonth > 12
  ) {
    return "Date unavailable";
  }

  return new Date(issueYear, issueMonth - 1, 1).toLocaleDateString("en", {
    month: "long",
    year: "numeric",
  });
}
