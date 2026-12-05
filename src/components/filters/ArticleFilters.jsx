/*
 * ArticleFilters
 * Purpose: the toolbar with a search box, a month dropdown and a year
 *          dropdown, shown above lists of articles.
 * Used by: University, Campus and Announcements pages, and CollegeDetail.
 *
 * Props:
 *   search, setSearch   the search text and the function that changes it
 *   month, setMonth     the chosen month and the function that changes it
 *   year, setYear       the chosen year and the function that changes it
 *   articles            the articles the year dropdown reads its years from
 *   extraControl        (optional) one more control placed in the toolbar,
 *                       such as the sort dropdown on the college page
 */

import SearchField from "./SearchField";
import MonthFilter from "./MonthFilter";
import YearFilter from "./YearFilter";

function ArticleFilters({
  search,
  setSearch,
  month,
  setMonth,
  year,
  setYear,
  articles,
  extraControl = null,
}) {
  return (
    <div className="section-filter-bar" aria-label="Publication filters">
      <SearchField
        value={search}
        onChange={setSearch}
        label="Search titles and stories..."
      />
      <MonthFilter value={month} onChange={setMonth} />
      <YearFilter value={year} onChange={setYear} articles={articles} />
      {/* Optional control lets a section add sorting without a second toolbar. */}
      {extraControl}
    </div>
  );
}

export default ArticleFilters;
