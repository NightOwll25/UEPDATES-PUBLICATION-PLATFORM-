/*
 * ArchiveNavigation
 * Purpose: the "Archive" panel on the left of the Newsletter page. Years
 *          expand into months, and months expand into the publications
 *          (articles and newsletter issues) published in them.
 * Used by: NewsletterPage
 *
 * Props:
 *   years             list of years to show, e.g. ["2026", "2025"]
 *   publications      every article and newsletter issue, each with
 *                     archiveYear, archiveMonth and publicationType
 *                     ("article" or "issue")
 *   expandedYears     years that are currently open
 *   expandedMonths    months that are currently open, as "2026-10"
 *   onToggleYear      called with a year to open or close it
 *   onToggleMonth     called with (year, month) to open or close it
 *
 * Only months that hold publications are listed, so a year does not show
 * twelve empty rows. Styled in SectionPages.css (.newsletter-archive-sidebar).
 */

import { Link } from "react-router-dom";
import { MONTHS } from "../../utils/dates";

function ArchiveNavigation({
  years,
  publications,
  expandedYears,
  expandedMonths,
  onToggleYear,
  onToggleMonth,
}) {
  return (
    <aside
      className="newsletter-archive-sidebar"
      aria-label="Publication archive navigation"
    >
      <div className="archive-panel-head">
        <span className="archive-panel-icon" aria-hidden="true">
          ▦
        </span>
        <h3>Archive</h3>
      </div>
      <p className="archive-panel-intro">
        Expand a year, then a month, to browse its publications.
      </p>

      <div className="archive-year-list">
        {years.map((yearValue) => {
          const yearItems = publications.filter(
            (item) => item.archiveYear === yearValue,
          );
          const isYearExpanded = expandedYears.includes(yearValue);
          // Months that actually hold something, in calendar order.
          const monthsWithItems = MONTHS.map((monthItem) => ({
            ...monthItem,
            items: yearItems.filter(
              (item) => item.archiveMonth === monthItem.value,
            ),
          })).filter((monthItem) => monthItem.items.length > 0);

          return (
            <div key={yearValue} className="archive-year">
              <button
                type="button"
                className="archive-year-toggle"
                onClick={() => onToggleYear(yearValue)}
                aria-expanded={isYearExpanded}
              >
                <span className="archive-year-name">{yearValue}</span>
                <span className="archive-year-meta">
                  {yearItems.length} publications
                  <span className="archive-year-chevron" aria-hidden="true">
                    {isYearExpanded ? "⌃" : "⌄"}
                  </span>
                </span>
              </button>

              {isYearExpanded && (
                <div className="archive-month-list">
                  {monthsWithItems.length === 0 && (
                    <p className="archive-empty">
                      No publications assigned to {yearValue} yet.
                    </p>
                  )}

                  {monthsWithItems.map((monthItem) => {
                    const key = `${yearValue}-${monthItem.value}`;
                    const isMonthExpanded = expandedMonths.includes(key);

                    return (
                      <div key={key} className="archive-month">
                        <button
                          type="button"
                          className="archive-month-toggle"
                          onClick={() =>
                            onToggleMonth(yearValue, monthItem.value)
                          }
                          aria-expanded={isMonthExpanded}
                        >
                          <span>{monthItem.label}</span>
                          <span className="archive-month-count">
                            {monthItem.items.length}
                            <span aria-hidden="true">
                              {isMonthExpanded ? "⌃" : "⌄"}
                            </span>
                          </span>
                        </button>

                        {isMonthExpanded && (
                          <div className="archive-publications">
                            {/* Every entry opens the publication itself; the article
                                page carries any download, so an issue without a
                                PDF still has somewhere to go. */}
                            {monthItem.items.map((item) => (
                              <Link
                                key={`${item.publicationType}-${item.id}`}
                                to={`/article/${item.id}`}
                                className={
                                  item.publicationType === "issue"
                                    ? "archive-publication is-issue"
                                    : "archive-publication"
                                }
                              >
                                <span
                                  className="archive-publication-type"
                                  aria-hidden="true"
                                >
                                  {item.publicationType === "issue"
                                    ? "Issue"
                                    : "Article"}
                                </span>
                                {item.title}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export default ArchiveNavigation;
