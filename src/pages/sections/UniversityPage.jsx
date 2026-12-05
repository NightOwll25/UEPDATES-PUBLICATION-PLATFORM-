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

function UniversityPage() {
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
    categories: ["University"],
    search: debouncedSearch,
    after: dateRange.after,
    before: dateRange.before,
    perPage: 12,
  });

  const articles = posts.map((post) => ({
    ...post,
    section: "University",
    category: "UNIVERSITY NEWS",
  }));
  const [featured, ...olderArticles] = articles;

  return (
    <SectionLayout
      details={SECTION_DETAILS.university}
      heroStory={!search && !month && !year ? articles[0] : null}
    >
      <div className="section-content university-layout">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">LATEST FROM THE UNIVERSITY</p>
            <h2>Highlights and Updates</h2>
          </div>
          <span className="section-count">{total} publications</span>
        </div>

        <ArticleFilters {...filters} articles={articles} />

        {loading ? (
          <p className="section-loading-state" role="status">
            Loading University publications...
          </p>
        ) : error ? (
          <ErrorMessage
            title="Unable to load University publications"
            message={error}
            hint="Please check that WordPress is running and its REST API is available."
          />
        ) : featured ? (
          <>
            <SectionArticleCard article={featured} featured />

            {olderArticles.length > 0 && (
              <section className="monthly-stories">
                <div className="section-heading-row">
                  <div>
                    <p className="section-eyebrow">PUBLICATIONS</p>
                    <h2>Recent Publications</h2>
                  </div>
                  <span className="section-count">
                    {olderArticles.length} older publications
                  </span>
                </div>

                <div className="section-article-grid">
                  {olderArticles.map((article) => (
                    <SectionArticleCard key={article.id} article={article} />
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
          <EmptyState title="No University publications found">
            {search || month || year
              ? "Try changing your search or date filters."
              : "Published WordPress posts assigned to the University category will appear here."}
          </EmptyState>
        )}
      </div>
    </SectionLayout>
  );
}

export default UniversityPage;
