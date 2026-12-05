/*
 * CollegeDetail
 * Purpose: the page for ONE selected college: a back button, the college
 *          card, and its articles with search, month/year filters and a
 *          newest/oldest sort.
 * Used by: CollegesPage
 *
 * Props:
 *   college   the selected college { name, abbreviation, description }
 *   articles  every article that belongs to this college (not yet filtered)
 *   loading   true while articles are still loading
 *   error     an error message, or "" when loading worked
 *   onBack    called when the visitor clicks "All colleges"
 *
 * The search/filter/sort choices live here. Because this component is
 * removed when the visitor goes back to the directory and created again
 * for the next college, the filters always start fresh.
 */

import { useState } from "react";
import ArticleFilters from "../filters/ArticleFilters";
import SectionArticleCard from "../articles/SectionArticleCard";
import ErrorMessage from "../common/ErrorMessage";
import EmptyState from "../common/EmptyState";
import LoadMoreButton from "../common/LoadMoreButton";
import { filterArticles, sortArticles } from "../../utils/articleFilters";

function CollegeDetail({
  college,
  articles,
  total,
  loading,
  error,
  hasMore,
  loadingMore,
  loadMore,
  onBack,
}) {
  // What the visitor has typed or chosen in the toolbar.
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  // Sort first, then apply the search and date filters.
  const visibleArticles = filterArticles(
    sortArticles(articles, sortOrder),
    search,
    month,
    year
  );

  const filters = { search, setSearch, month, setMonth, year, setYear };

  // The sort dropdown, placed inside the same toolbar as the filters.
  const sortControl = (
    <label
      className="college-sort-control"
    >
      <span>Sort</span>
      <select
        className="section-filter-select"
        value={sortOrder}
        onChange={(event) => setSortOrder(event.target.value)}
        aria-label="Sort college articles"
      >
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
      </select>
    </label>
  );

  return (
    <div className="section-content">
      <button className="section-back-button" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> All colleges
      </button>

      <section className="college-detail">
        <div className="college-logo">
          {college.logo ? (
            <img src={college.logo} alt="" />
          ) : (
            <span>{college.abbreviation}</span>
          )}
        </div>
        <div className="college-detail-copy">
          <p className="section-eyebrow">COLLEGE PUBLICATIONS</p>
          <h2>{college.name}</h2>
          <p>{college.description}</p>
        </div>
      </section>

      <section className="college-publications">
        <div className="section-heading-row college-publications-heading">
          <div>
            <p className="section-eyebrow">FROM THIS COLLEGE</p>
            <h2>Latest Publications</h2>
          </div>
          <span className="section-count">
            {loading
              ? "Loading..."
              : `${search || month || year ? visibleArticles.length : total} articles`}
          </span>
        </div>

        <ArticleFilters
          {...filters}
          articles={articles}
          extraControl={sortControl}
        />

        {/* Show exactly one of: loading, error, the articles, or "nothing here". */}
        {loading ? (
          <p className="empty-state" role="status">
            Loading publications for {college.name}...
          </p>
        ) : error ? (
          <ErrorMessage
            title="Unable to load publications"
            message={error}
            hint="Check that WordPress is running and its REST API is available."
          />
        ) : visibleArticles.length > 0 ? (
          <>
            <div className="section-article-grid">
              {visibleArticles.map((article) => (
                <SectionArticleCard key={article.id} article={article} />
              ))}
            </div>

            <LoadMoreButton
              hasMore={hasMore}
              loadingMore={loadingMore}
              onClick={loadMore}
            />
          </>
        ) : (
          <>
            <EmptyState
              title={
                search || month || year
                  ? "No matching articles"
                  : "No publications yet"
              }
            >
              {search || month || year
                ? "Try changing your search or date filters."
                : `Published WordPress posts assigned to ${college.name} will appear here. Make sure the post uses the matching college category.`}
            </EmptyState>

            <LoadMoreButton
              hasMore={hasMore}
              loadingMore={loadingMore}
              onClick={loadMore}
            />
          </>
        )}
      </section>
    </div>
  );
}

export default CollegeDetail;
