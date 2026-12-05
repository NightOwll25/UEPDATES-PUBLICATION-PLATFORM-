import { Link } from "react-router-dom";
import { formatNewsletterIssue } from "../../utils/dates";
import SectionArtwork from "../layout/SectionArtwork";

function NewsletterYearCard({ year, issues, isExpanded, onToggle }) {
  return (
    <article className="newsletter-archive-card">
      <button
        type="button"
        className="newsletter-year-toggle"
        onClick={() => onToggle(year)}
        aria-expanded={isExpanded}
        aria-controls={`newsletter-issues-${year}`}
      >
        <span className="newsletter-year-icon" aria-hidden="true">
          ▤
        </span>

        <span className="newsletter-year-copy">
          <strong>{year} – UEPDATES Newsletter</strong>
          <span>Browse the newsletter issues assigned to {year}.</span>
          <span className="newsletter-year-count">
            Yearly collection · {issues.length}{" "}
            {issues.length === 1 ? "issue" : "issues"}
          </span>
        </span>

        <span className="newsletter-year-chevron" aria-hidden="true">
          {isExpanded ? "⌄" : "›"}
        </span>
      </button>

      {isExpanded && (
        <div className="newsletter-issues" id={`newsletter-issues-${year}`}>
          {issues.length ? (
            issues.map((issue) => (
              <article className="newsletter-issue-row" key={`issue-${issue.id}`}>
                <div className="newsletter-issue-art">
                  {issue.image ? (
                    <Link to={`/article/${issue.id}`} aria-label={`Read ${issue.title}`}>
                      <img
                        src={issue.image}
                        alt={issue.imageAlt || issue.title}
                        loading="lazy"
                      />
                    </Link>
                  ) : (
                    <SectionArtwork variant="newsletter" />
                  )}
                </div>

                <div className="newsletter-issue-copy">
                  <p className="section-date">
                    {formatNewsletterIssue(issue.archiveYear, issue.archiveMonth)}
                  </p>
                  <h3>
                    <Link to={`/article/${issue.id}`}>{issue.title}</Link>
                  </h3>
                  {issue.excerpt ? <p>{issue.excerpt}</p> : null}
                  <span className="section-label">
                    {issue.newsletterIssueType === "special"
                      ? "Special newsletter issue"
                      : "Newsletter issue"}
                  </span>

                  <div className="newsletter-issue-actions">
                    <Link className="newsletter-action-link" to={`/article/${issue.id}`}>
                      View article <span aria-hidden="true">→</span>
                    </Link>
                    {issue.pdfUrl ? (
                      <a
                        className="newsletter-action-link newsletter-download-link"
                        href={issue.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Download PDF <span aria-hidden="true">↓</span>
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))
          ) : (
            <p className="section-intro" role="status">
              No newsletter issues have been assigned to {year}.
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default NewsletterYearCard;
