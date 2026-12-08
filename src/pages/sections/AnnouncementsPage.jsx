import { useState } from "react";
import { Link } from "react-router-dom";
import { usePosts } from "../../hooks/usePosts";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { SECTION_DETAILS } from "../../data/sectionDetails";
import { getDateParts, getRestDateRange } from "../../utils/dates";
import SectionLayout from "../../components/layout/SectionLayout";
import ArticleFilters from "../../components/filters/ArticleFilters";
import LoadMoreButton from "../../components/common/LoadMoreButton";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/common/ErrorMessage";
import { ArticleListSkeleton } from "../../components/common/Skeletons";

function AnnouncementsPage() {
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const dateRange = getRestDateRange(month, year);

  const {
    posts: visibleItems,
    total,
    loading,
    error,
    hasMore,
    loadingMore,
    loadMore,
  } = usePosts({
    categories: ["Announcement"],
    search: debouncedSearch,
    after: dateRange.after,
    before: dateRange.before,
    perPage: 12,
  });

  return (
    <SectionLayout details={SECTION_DETAILS.announcements}>
      <div className="section-content">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">NOTICES AND REMINDERS</p>
            <h2>Community Announcements</h2>
          </div>

          <span className="section-count">{total} results</span>
        </div>

        <ArticleFilters
          search={search}
          setSearch={setSearch}
          month={month}
          setMonth={setMonth}
          year={year}
          setYear={setYear}
          articles={visibleItems}
        />

        {loading ? (
          <ArticleListSkeleton count={4} />
        ) : error ? (
          <ErrorMessage
            title="Unable to load announcements"
            message={error}
            hint="Reload the page to try again."
          />
        ) : visibleItems.length > 0 ? (
          <>
            <div className="announcement-list">
              {visibleItems.map((post) => {
                const dateValue = post.dateRaw || post.date;
                const dateParts = getDateParts(dateValue);
                const parsedDate = new Date(dateValue);

                const monthLabel = Number.isNaN(parsedDate.getTime())
                  ? ""
                  : parsedDate.toLocaleDateString("en", {
                      month: "short",
                    });

                return (
                  <Link
                    className="announcement-card"
                    key={post.id}
                    to={`/article/${post.id}`}
                  >
                    <div
                      className="announcement-date-block"
                      aria-label={post.date}
                    >
                      <span>{dateParts.day || "--"}</span>
                      <small>{monthLabel || "DATE"}</small>
                    </div>

                    <div className="announcement-copy">
                      <span className="section-label">
                        UNIVERSITY NOTICE
                      </span>
                      <h2>{post.title}</h2>
                      <p>{post.excerpt || "No description available."}</p>
                      <span className="section-date">{post.date}</span>
                    </div>

                    <span className="announcement-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                );
              })}
            </div>

            <LoadMoreButton
              hasMore={hasMore}
              loadingMore={loadingMore}
              onClick={loadMore}
            />
          </>
        ) : (
          <EmptyState title="No announcements found">
            {search || month || year
              ? "Try changing your search or date filters."
              : "Published WordPress posts assigned to the Announcement category will appear here."}
          </EmptyState>
        )}
      </div>
    </SectionLayout>
  );
}

export default AnnouncementsPage;
