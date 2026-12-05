/*
 * YearFilter
 * Purpose: a dropdown for choosing a year. The choices are the years that
 *          appear in the articles it is given, newest year first.
 * Used by: ArticleFilters
 *
 * Props:
 *   value     the selected year as text ("2026"), or "" for all years
 *   onChange  called with the new year when the visitor picks one
 *   articles  the articles to read years from
 */

import { getDateParts } from "../../utils/dates";

function YearFilter({ value, onChange, articles = [] }) {
  const years = [
    ...new Set([
      value,
      ...articles.map((article) =>
        getDateParts(article.dateRaw || article.date).year
      ),
    ]),
  ]
    .filter(Boolean)
    .sort((a, b) => Number(b) - Number(a));

  return (
    <select
      className="section-filter-select"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Filter publications by year"
    >
      <option value="">All years</option>
      {years.map((year) => (
        <option key={year} value={year}>
          {year}
        </option>
      ))}
    </select>
  );
}

export default YearFilter;
