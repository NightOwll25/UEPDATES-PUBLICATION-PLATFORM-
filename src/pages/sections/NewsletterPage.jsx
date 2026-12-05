/*
 * NewsletterPage (route: /newsletter)
 *
 * Purpose:
 * Displays the newsletter archive grouped by assigned publication year
 * and issue month.
 *
 * Important:
 * - Ordinary articles use their actual WordPress publication date.
 * - Newsletter issues use newsletter metadata instead.
 * - The WordPress publication date remains independent of issue details.
 */

import { useState } from "react";
import { postHasCategory } from "../../api/wordpress";
import { usePosts } from "../../hooks/usePosts";
import { SECTION_DETAILS } from "../../data/sectionDetails";
import { getDateParts } from "../../utils/dates";
import SectionLayout from "../../components/layout/SectionLayout";
import ArchiveNavigation from "../../components/newsletter/ArchiveNavigation";
import NewsletterYearCard from "../../components/newsletter/NewsletterYearCard";
import ErrorMessage from "../../components/common/ErrorMessage";
import LoadMoreButton from "../../components/common/LoadMoreButton";
import EmptyState from "../../components/common/EmptyState";

const CURRENT_YEAR = String(new Date().getFullYear());

/* =====================================================================
 * ARCHIVE DATE HELPERS
 * ===================================================================== */

/**
 * Add archive year and month to a post.
 *
 * Newsletter issues use their assigned metadata.
 * Ordinary articles use their actual WordPress publication date.
 *
 * @param {Object} post WordPress post.
 * @param {boolean} isNewsletterIssue Whether the post is a newsletter.
 * @returns {Object} Post with archiveYear and archiveMonth.
 */
function addArchiveDate(post, isNewsletterIssue = false) {
  // Newsletter issues use their assigned publication year and issue month.
  if (isNewsletterIssue) {
    const year = post.newsletterPublicationYear;
    const month = post.newsletterIssueMonth;

    // Do not include newsletter posts with missing or invalid metadata.
    if (!year || !month || month < 1 || month > 12) {
      return {
        ...post,
        archiveYear: "",
        archiveMonth: "",
      };
    }

    return {
      ...post,
      archiveYear: String(year),
      archiveMonth: String(month).padStart(2, "0"),
    };
  }

  // Ordinary articles continue using their actual publication date.
  const parts = getDateParts(post.dateRaw || post.date);

  return {
    ...post,
    archiveYear: parts.year,
    archiveMonth: parts.month,
  };
}

/* =====================================================================
 * NEWSLETTER PAGE
 * ===================================================================== */

function NewsletterPage() {
  // ---- 1. Load the posts from WordPress ----
  const { posts, loading, error, hasMore, loadingMore, loadMore } = usePosts({
    perPage: 24,
  });

  // ---- 2. Track which years and months are expanded ----
  const [expandedYears, setExpandedYears] = useState([CURRENT_YEAR]);

  const [expandedMonths, setExpandedMonths] = useState([]);

  // Open or close a year.
  function toggleYear(yearValue) {
    setExpandedYears((current) =>
      current.includes(yearValue)
        ? current.filter((item) => item !== yearValue)
        : [...current, yearValue],
    );
  }

  // Open or close a month.
  function toggleMonth(yearValue, monthValue) {
    const key = `${yearValue}-${monthValue}`;

    setExpandedMonths((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key],
    );
  }

  // ---- 3. Separate newsletter issues from ordinary articles ----

  const newsletterPosts = posts.filter((post) =>
    postHasCategory(post, "Newsletter"),
  );

  const ordinaryPosts = posts.filter(
    (post) => !postHasCategory(post, "Newsletter"),
  );

  // ---- 4. Prepare the left archive navigation ----
  // Articles use WordPress dates.
  // Newsletter issues use their assigned issue metadata.

  const archivePublications = [
    ...ordinaryPosts.map((post) => ({
      ...addArchiveDate(post),
      publicationType: "article",
    })),

    ...newsletterPosts.map((post) => ({
      ...addArchiveDate(post, true),
      publicationType: "issue",
    })),
  ].filter((item) => item.archiveYear && item.archiveMonth);

  // ---- 5. Prepare newsletter issues for the year cards ----
  // Sort by assigned issue year and month, newest first.

  const newsletterIssues = newsletterPosts
    .map((post) => addArchiveDate(post, true))
    .filter((item) => item.archiveYear && item.archiveMonth)
    .sort((a, b) => {
      const yearDifference = Number(b.archiveYear) - Number(a.archiveYear);

      if (yearDifference !== 0) {
        return yearDifference;
      }

      return Number(b.archiveMonth) - Number(a.archiveMonth);
    });

  // ---- 6. Get all archive years ----
  // Includes years containing articles or newsletter issues.

  const years = [
    ...new Set([
      CURRENT_YEAR,
      ...archivePublications.map((item) => item.archiveYear),
    ]),
  ].sort((a, b) => Number(b) - Number(a));

  // ---- 7. Display the newsletter archive ----

  return (
    <SectionLayout details={SECTION_DETAILS.newsletter}>
      <div className="section-content">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">PUBLICATION ARCHIVE</p>
            <h2>Newsletters and Archival</h2>
            <p className="section-intro">
              Browse newsletter issues and other publications by year and month.
            </p>
          </div>

          <span className="section-count">
            {newsletterIssues.length} newsletter issues
          </span>
        </div>

        {/* Two columns: archive navigation and newsletter cards. */}
        <div className="newsletter-archive-layout">
          <ArchiveNavigation
            years={years}
            publications={archivePublications}
            expandedYears={expandedYears}
            expandedMonths={expandedMonths}
            onToggleYear={toggleYear}
            onToggleMonth={toggleMonth}
          />

          {/* Right column: newsletter issues grouped by assigned year. */}
          <div className="newsletter-archive-main">
            <div
              className="section-heading-row"
              style={{ marginBottom: "14px" }}
            >
              <div>
                <p className="section-eyebrow">NEWSLETTER PUBLICATIONS</p>
                <h2>Newsletter Issues</h2>
                <p className="section-intro">
                  Each year contains newsletter issues assigned to that year.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="section-loading-state" role="status">
                Loading newsletter issues...
              </div>
            ) : error ? (
              <ErrorMessage
                title="Unable to load newsletter issues"
                message={error}
              />
            ) : newsletterIssues.length > 0 ? (
              <div>
                {years.map((yearValue) => (
                  <NewsletterYearCard
                    key={yearValue}
                    year={yearValue}
                    // Match issues using their assigned publication year.
                    issues={newsletterIssues.filter(
                      (item) => item.archiveYear === yearValue,
                    )}
                    isExpanded={expandedYears.includes(yearValue)}
                    onToggle={toggleYear}
                  />
                ))}

                <LoadMoreButton
                  hasMore={hasMore}
                  loadingMore={loadingMore}
                  onClick={loadMore}
                />
              </div>
            ) : (
              <EmptyState title="No newsletter issues published">
                Newsletter issues with an assigned publication year and month
                will appear here.
              </EmptyState>
            )}
          </div>
        </div>
      </div>
    </SectionLayout>
  );
}

export default NewsletterPage;
