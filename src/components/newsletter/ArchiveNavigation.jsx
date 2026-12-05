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
 * Note: the layout is written as inline `style` objects. They will move
 * into the CSS file in a later step.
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
      style={{
        border: "1px solid #dbeafe",
        borderRadius: "12px",
        padding: "18px",
        background: "#f8fbff",
      }}
    >
      {/* Panel heading. */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
        <span
          aria-hidden="true"
          style={{
            display: "inline-grid",
            placeItems: "center",
            width: "38px",
            height: "38px",
            borderRadius: "9px",
            background: "#e0efff",
            color: "#174a91",
          }}
        >
          ▦
        </span>
        <h3 style={{ margin: 0 }}>Archive</h3>
      </div>
      <p className="section-intro" style={{ margin: "0 0 16px", fontSize: ".9rem" }}>
        Expand a year, then a month, to browse its publications.
      </p>

      <div style={{ borderTop: "1px solid #dbeafe", paddingTop: "10px" }}>
        {/* One block per year. */}
        {years.map((yearValue) => {
          const yearItems = publications.filter((item) => item.archiveYear === yearValue);
          const isYearExpanded = expandedYears.includes(yearValue);

          return (
            <div key={yearValue} style={{ borderBottom: "1px solid #e4edf8", padding: "5px 0" }}>
              {/* Year button: click to open or close the year. */}
              <button
                type="button"
                onClick={() => onToggleYear(yearValue)}
                aria-expanded={isYearExpanded}
                style={{
                  display: "flex",
                  width: "100%",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  padding: "9px 0",
                  border: 0,
                  background: "transparent",
                  color: "#173b72",
                  font: "inherit",
                  fontWeight: 700,
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <span>▦ &nbsp; {yearValue}</span>
                <span style={{ fontSize: ".78rem", fontWeight: 500, color: "#3167a8" }}>
                  {yearItems.length} publications &nbsp; {isYearExpanded ? "⌃" : "⌄"}
                </span>
              </button>

              {/* Months of an open year. */}
              {isYearExpanded && (
                <div style={{ padding: "0 0 8px 12px" }}>
                  {MONTHS.map((monthItem) => {
                    const key = `${yearValue}-${monthItem.value}`;
                    const monthItems = yearItems.filter(
                      (item) => item.archiveMonth === monthItem.value
                    );
                    const isMonthExpanded = expandedMonths.includes(key);

                    return (
                      <div key={key} style={{ marginTop: "3px" }}>
                        {/* Month button: click to open or close the month. */}
                        <button
                          type="button"
                          onClick={() => onToggleMonth(yearValue, monthItem.value)}
                          aria-expanded={isMonthExpanded}
                          style={{
                            display: "flex",
                            width: "100%",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "8px",
                            padding: "8px 10px",
                            border: 0,
                            borderRadius: "6px",
                            background: "transparent",
                            color: "#456a9e",
                            textAlign: "left",
                            cursor: "pointer",
                            font: "inherit",
                          }}
                        >
                          <span>{monthItem.label}</span>
                          <span style={{ fontSize: ".78rem" }}>
                            {monthItems.length} · {isMonthExpanded ? "⌃" : "⌄"}
                          </span>
                        </button>

                        {/* Publications of an open month. */}
                        {isMonthExpanded && (
                          <div style={{ padding: "4px 0 8px 14px" }}>
                            {monthItems.length ? (
                              monthItems.map((item) =>
                                item.publicationType === "article" ? (
                                  // Ordinary article: links to its page on this site.
                                  <Link
                                    key={`post-${item.id}`}
                                    to={`/article/${item.id}`}
                                    className="newsletter-archive-item-link"
                                    style={{
                                      display: "block",
                                      color: "#456a9e",
                                      padding: "6px 4px",
                                      textAlign: "left",
                                      fontSize: ".86rem",
                                      textDecoration: "none",
                                    }}
                                  >
                                    • Article: {item.title}
                                  </Link>
                                ) : item.pdfUrl ? (
                                  // Newsletter issue with a PDF: links to the PDF.
                                  <a
                                    key={`issue-${item.id}`}
                                    href={item.pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                      display: "block",
                                      color: "#174a91",
                                      padding: "6px 4px",
                                      textAlign: "left",
                                      fontSize: ".86rem",
                                      textDecoration: "none",
                                    }}
                                  >
                                    ▤ Newsletter: {item.title} ↗
                                  </a>
                                ) : (
                                  // Newsletter issue whose post has no PDF link.
                                  <span
                                    key={`issue-${item.id}`}
                                    style={{
                                      display: "block",
                                      color: "#456a9e",
                                      padding: "6px 4px",
                                      textAlign: "left",
                                      fontSize: ".86rem",
                                    }}
                                  >
                                    ▤ Newsletter: {item.title}{" "}
                                    <span style={{ color: "#788ba5" }}>(PDF link not found in post)</span>
                                  </span>
                                )
                              )
                            ) : (
                              <p className="section-date" style={{ margin: "4px 4px 0", fontSize: ".82rem" }}>
                                No publications this month.
                              </p>
                            )}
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
