import { useState } from "react";
import { usePosts } from "../../hooks/usePosts";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { SECTION_DETAILS } from "../../data/sectionDetails";
import { getRestDateRange } from "../../utils/dates";
import SectionLayout from "../../components/layout/SectionLayout";
import ArticleFilters from "../../components/filters/ArticleFilters";
import SectionArticleCard from "../../components/articles/SectionArticleCard";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import LoadMoreButton from "../../components/common/LoadMoreButton";
import { CardGridSkeleton } from "../../components/common/Skeletons";

function CampusPage() {
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const filters = { search, setSearch, month, setMonth, year, setYear };
  const dateRange = getRestDateRange(month, year);

  const {
    posts,
    total,
    loading,
    error,
    hasMore,
    loadingMore,
    loadMore,
  } = usePosts({
    categories: ["Campus"],
    search: debouncedSearch,
    after: dateRange.after,
    before: dateRange.before,
    perPage: 12,
  });

  const articles = posts.map((post) => ({
    ...post,
    section: "Campus",
    category: "CAMPUS NEWS",
  }));

  return (
    <SectionLayout details={SECTION_DETAILS.campus}>
      <div className="section-content campus-layout">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">LATEST AROUND THE CAMPUS</p>
            <h2>Events and Activities</h2>
            {/* The section's opener: what this page is, in one line. */}
            <p className="campus-standfirst">
              A photographic record of the people, places and events that make
              up campus life.
            </p>
          </div>
          <span className="section-count">{total} stories</span>
        </div>

        <ArticleFilters {...filters} articles={articles} />

        {loading ? (
          <CardGridSkeleton count={6} />
        ) : error ? (
          <ErrorMessage
            title="Unable to load Campus stories"
            message={error}
            hint="Please check that WordPress is running and its REST API is available."
          />
        ) : articles.length > 0 ? (
          <>
            <div className="section-article-grid">
              {articles.map((article) => (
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
          <EmptyState title="No Campus stories found">
            {search || month || year
              ? "Try changing your search or date filters."
              : "Published WordPress posts assigned to the Campus category will appear here."}
          </EmptyState>
        )}
      </div>
    </SectionLayout>
  );
}

export default CampusPage;
