/*
 * MonthFilter
 * Purpose: a dropdown for choosing a month ("All months", January, ...).
 * Used by: ArticleFilters
 *
 * Props:
 *   value     the selected month as "01"-"12", or "" for all months
 *   onChange  called with the new month value when the visitor picks one
 */

import { MONTHS } from "../../utils/dates";

function MonthFilter({ value, onChange }) {
  return (
    <select
      className="section-filter-select"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Filter publications by month"
    >
      <option value="">All months</option>
      {MONTHS.map((month) => (
        <option key={month.value} value={month.value}>
          {month.label}
        </option>
      ))}
    </select>
  );
}

export default MonthFilter;
