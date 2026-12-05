
/*
 * NewsletterSidebar
 * Displays recent newsletter publications retrieved from WordPress.
 */

import { Link } from "react-router-dom";
import "../App.css";

function NewsletterSidebar({ newsletters = [] }) {
  /*
   * Converts the WordPress month and year into a readable date.
   */
  function getMonthLabel(newsletter) {
    if (!newsletter.month || !newsletter.year) {
      return "Date unavailable";
    }

    const monthName = new Date(
      Number(newsletter.year),
      Number(newsletter.month) - 1
    ).toLocaleString("en-US", { month: "long" });

    return `${monthName} ${newsletter.year}`;
  }

  return (
    <aside className="newsletter-sidebar">
      <div className="sidebar-heading">
        <div>
          <p className="eyebrow dark-eyebrow">PUBLICATIONS</p>
          <h2>Recent Newsletters</h2>
        </div>

        <span className="newsletter-icon" aria-hidden="true">
          ▤
        </span>
      </div>

      {newsletters.length > 0 ? (
        newsletters.map((newsletter) => {
          const internalPath = newsletter.id
            ? `/article/${newsletter.id}`
            : "";
          const pdfUrl = newsletter.pdfUrl || "";
          const externalUrl = newsletter.link || "";

          if (!internalPath && !pdfUrl && !externalUrl) return null;

          return (
            <div className="newsletter-item" key={newsletter.id}>
              <div
                className={`newsletter-file${pdfUrl ? "" : " web"}`}
                aria-hidden="true"
              >
                {pdfUrl ? "PDF" : "WEB"}
              </div>

              <div className="newsletter-details">
                <span>{getMonthLabel(newsletter)}</span>
                <strong>{newsletter.title}</strong>

                <div className="newsletter-item-actions">
                  {internalPath && (
                    <Link to={internalPath}>
                      Read article <span aria-hidden="true">→</span>
                    </Link>
                  )}

                  {pdfUrl && (
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Download the PDF edition of ${newsletter.title}`}
                    >
                      PDF <span aria-hidden="true">↓</span>
                    </a>
                  )}

                  {!internalPath && !pdfUrl && externalUrl && (
                    <a href={externalUrl} target="_blank" rel="noreferrer">
                      Open publication <span aria-hidden="true">→</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <p className="no-newsletters">
          No published newsletters available.
        </p>
      )}

      <Link className="all-newsletters" to="/newsletter">
        View all newsletters <span aria-hidden="true">→</span>
      </Link>
    </aside>
  );
}

export default NewsletterSidebar;
