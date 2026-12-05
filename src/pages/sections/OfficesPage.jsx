import { useState } from "react";
import { usePosts } from "../../hooks/usePosts";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { postHasCategory } from "../../api/wordpress";
import { SECTION_DETAILS } from "../../data/sectionDetails";
import { getRestDateRange } from "../../utils/dates";
import SectionLayout from "../../components/layout/SectionLayout";
import SearchField from "../../components/filters/SearchField";
import MonthFilter from "../../components/filters/MonthFilter";
import YearFilter from "../../components/filters/YearFilter";
import SectionArticleCard from "../../components/articles/SectionArticleCard";
import LoadMoreButton from "../../components/common/LoadMoreButton";
import EmptyState from "../../components/common/EmptyState";

function formatPublicationCount(count) {
  return `${count} publication${count === 1 ? "" : "s"}`;
}

function OfficesPage() {
  const [directoryType, setDirectoryType] = useState("All");
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const dateRange = getRestDateRange(month, year);

  const categories =
    directoryType === "All"
      ? ["Office", "Unit"]
      : [directoryType];

  const {
    posts: visibleItems,
    total,
    loading,
    error,
    hasMore,
    loadingMore,
    loadMore,
  } = usePosts({
    categories,
    search: debouncedSearch,
    after: dateRange.after,
    before: dateRange.before,
    perPage: 12,
  });

  const articles = visibleItems.map((post) => {
    const type = postHasCategory(post, "Office") ? "Office" : "Unit";

    return {
      ...post,
      section: "offices",
      category: `${type.toUpperCase()} UPDATE`,
      excerpt: post.excerpt || "No description available.",
    };
  });
  const hasActiveFilters =
    Boolean(debouncedSearch) || directoryType !== "All" || Boolean(month || year);
  const leadArticle = hasActiveFilters ? null : articles[0] || null;
  const recentArticles = leadArticle ? articles.slice(1) : articles;

  return (
    <SectionLayout details={SECTION_DETAILS.offices}>
      <div className="section-content">
        <div className="section-heading-row office-directory-heading">
          <div>
            <p className="section-eyebrow">SERVICES AND ADMINISTRATION</p>
            <h2>More about Administration</h2>
            <p className="section-intro">
              Official news and updates from offices and units serving the UEP community.
            </p>
          </div>

          <span className="section-count">{formatPublicationCount(total)}</span>
        </div>

        <div
          className="section-filter-bar office-filter-bar"
          aria-label="Office and unit filters"
        >
          <SearchField
            value={search}
            onChange={setSearch}
            label="Search offices and units..."
          />

          <select
            className="section-filter-select office-category-filter"
            value={directoryType}
            onChange={(event) => setDirectoryType(event.target.value)}
            aria-label="Filter publications by category"
          >
            <option value="All">All categories</option>
            <option value="Office">Offices</option>
            <option value="Unit">Units</option>
          </select>

          <MonthFilter value={month} onChange={setMonth} />
          <YearFilter value={year} onChange={setYear} articles={articles} />
        </div>

        {loading ? (
          <p role="status">Loading offices and units...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : visibleItems.length > 0 ? (
          <>
            {leadArticle && (
              <section className="office-lead-story" aria-label="Lead administrative update">
                <div className="office-lead-kicker">
                  <span>Lead administrative update</span>
                  <span>Priority publication</span>
                </div>
                <SectionArticleCard
                  article={leadArticle}
                  featured
                  headingLevel="h3"
                />
              </section>
            )}

            {recentArticles.length > 0 && (
              <section
                className="office-recent-publications"
                aria-labelledby="office-recent-title"
              >
                <div className="section-heading-row office-recent-heading">
                  <div>
                    <p className="section-eyebrow">PUBLICATION ARCHIVE</p>
                    <h2 id="office-recent-title">
                      {hasActiveFilters ? "Matching Publications" : "Recent Publications"}
                    </h2>
                    <p className="section-intro">
                      {hasActiveFilters
                        ? "Administrative updates matching the selected filters."
                        : "More verified updates from offices and units, arranged by publication date."}
                    </p>
                  </div>

                  <span className="section-count">
                    {formatPublicationCount(recentArticles.length)}
                  </span>
                </div>

                <div className="office-recent-list">
                  {recentArticles.map((article) => (
                    <SectionArticleCard
                      key={article.id}
                      article={article}
                      headingLevel="h3"
                    />
                  ))}
                </div>
              </section>
            )}

            <LoadMoreButton
              hasMore={hasMore}
              loadingMore={loadingMore}
              onClick={loadMore}
            />
          </>
        ) : (
          <EmptyState title="No offices or units found">
            Try changing your search, category, year, or month.
          </EmptyState>
        )}
      </div>
    </SectionLayout>
  );
}

export default OfficesPage;
