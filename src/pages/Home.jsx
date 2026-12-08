import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  getPosts,
  getNewsletterIssues,
  normalizeCategory,
  postHasCategory,
} from "../api/wordpress";
import { usePosts } from "../hooks/usePosts";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { getRestDateRange, MONTHS } from "../utils/dates";
import Footer from "../components/layout/Footer";
import Header from "../components/Header";
import Hero from "../components/Hero";
import ArticleCard from "../components/ArticleCard";
import SectionArticleCard from "../components/articles/SectionArticleCard";
import NewsletterSidebar from "../components/NewsletterSidebar";
import LoadMoreButton from "../components/common/LoadMoreButton";
import PageMetadata from "../components/common/PageMetadata";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import { ArticleListSkeleton } from "../components/common/Skeletons";

const VALID_CATEGORIES = [
  "All Posts",
  "University",
  "Campus",
  "Colleges",
  "Offices",
  "Units",
  "Newsletter",
  "Announcements",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 10 }, (_, index) => CURRENT_YEAR - index);

function getCategoryFromUrl(value) {
  if (!value) return "All Posts";

  const match = VALID_CATEGORIES.find(
    (item) => normalizeCategory(item) === normalizeCategory(value)
  );

  return match || "All Posts";
}

function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [newsletters, setNewsletters] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const category = getCategoryFromUrl(searchParams.get("category"));
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadNewsletters() {
      try {
        const result = await getPosts({
          categories: ["Newsletter"],
          perPage: 100,
        });
        const issues = (await getNewsletterIssues(result.posts))
          .filter((issue) => issue.year && issue.month)
          .slice(0, 5);

        if (!cancelled) setNewsletters(issues);
      } catch (error) {
        console.error("WordPress newsletter error:", error);
      }
    }

    loadNewsletters();

    return () => {
      cancelled = true;
    };
  }, []);

  const { posts: frontPagePosts, loading: frontPageLoading } = usePosts({
    perPage: 12,
  });
  const { posts: stickyPosts, loading: stickyLoading } = usePosts({
    perPage: 6,
    sticky: true,
  });
  const fallbackStories = frontPagePosts.filter(
    (post) =>
      !postHasCategory(post, "Newsletter") &&
      !postHasCategory(post, "Announcements")
  );
  const latestAnnouncement = frontPagePosts.find((post) =>
    postHasCategory(post, "Announcements")
  );
  const fallbackLeadStory =
    fallbackStories.find((post) => postHasCategory(post, "University")) ||
    fallbackStories[0] ||
    null;
  const heroStories =
    stickyPosts.length > 0
      ? stickyPosts
      : fallbackLeadStory
        ? [fallbackLeadStory]
        : [];
  const leadStory = heroStories[0] || null;
  const heroStoryIds = new Set(heroStories.map((story) => story.id));
  const highlightStories = fallbackStories
    .filter((post) => !heroStoryIds.has(post.id))
    .slice(0, 3);

  const dateRange = getRestDateRange(month, year);
  const {
    posts: articles,
    total,
    loading,
    error,
    hasMore,
    loadingMore,
    loadMore,
  } = usePosts({
    categories: category === "All Posts" ? [] : [category],
    search: debouncedSearch,
    after: dateRange.after,
    before: dateRange.before,
    perPage: 12,
  });

  const hasFilters =
    Boolean(search || month || year) || category !== "All Posts";
  const visibleArticles =
    !hasFilters && heroStoryIds.size > 0
      ? articles.filter((article) => !heroStoryIds.has(article.id))
      : articles;
  const visibleTotal =
    !hasFilters && leadStory
      ? Math.max(0, total - heroStories.length)
      : total;

  function handleCategoryChange(nextCategory) {
    const validCategory = getCategoryFromUrl(nextCategory);

    if (validCategory === "All Posts") {
      setSearchParams({});
    } else {
      setSearchParams({ category: validCategory });
    }
  }

  function clearFilters() {
    setSearch("");
    setMonth("");
    setYear("");
    setSearchParams({});
  }

  return (
    <>
      <PageMetadata
        title={category === "All Posts" ? "" : `${category} Updates`}
        description={
          category === "All Posts"
            ? "Official news, campus updates, announcements, and publications from the University of Eastern Philippines."
            : `Explore the latest ${category.toLowerCase()} news and updates from the University of Eastern Philippines.`
        }
      />

      <Header />

      {latestAnnouncement && !announcementDismissed && (
        <aside className="home-announcement" aria-label="Site announcement">
          <div className="home-announcement-inner">
            <span className="home-announcement-label">Announcement</span>
            <p className="home-announcement-message">
              <Link to={`/article/${latestAnnouncement.id}`}>
                {latestAnnouncement.title}
              </Link>
            </p>
            {latestAnnouncement.date && (
              <span className="home-announcement-date">
                {latestAnnouncement.date}
              </span>
            )}
            <Link
              className="home-announcement-link"
              to={`/article/${latestAnnouncement.id}`}
            >
              View announcement <span aria-hidden="true">→</span>
            </Link>
            <button
              className="home-announcement-close"
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Dismiss announcement"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </aside>
      )}

      <Hero
        stories={heroStories}
        loading={frontPageLoading || stickyLoading}
      />

      {highlightStories.length > 0 && (
        <section className="home-highlights" aria-labelledby="home-focus-title">
          <div className="home-section-heading">
            <div>
              <p>In focus</p>
              <h2 id="home-focus-title">More from the university</h2>
            </div>
            <Link className="home-text-link" to="/university">
              More University stories <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="home-highlight-grid">
            {highlightStories.map((story) => (
              <SectionArticleCard key={story.id} article={story} />
            ))}
          </div>
        </section>
      )}

      <main className="home-layout" id="latest-updates">
        <section className="feed-column" aria-label="Latest publications">
          <div className="feed-heading">
            <div>
              <p className="eyebrow dark-eyebrow">FROM OUR COMMUNITY</p>
              <h2>{category === "All Posts" ? "Latest updates" : category}</h2>
            </div>
            <span className="post-count">
              {loading ? "Loading..." : `${visibleTotal} stories`}
            </span>
          </div>

          <div className="home-utilities" aria-label="Search and date filters">
            <label className="home-search-utility">
              <span>Search updates</span>
              <input
                type="search"
                placeholder="Search titles and summaries"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search publications"
              />
            </label>
            <label>
              <span>Publication month</span>
              <select
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                aria-label="Filter by month"
              >
                <option value="">All months</option>
                {MONTHS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Publication year</span>
              <select
                value={year}
                onChange={(event) => setYear(event.target.value)}
                aria-label="Filter by year"
              >
                <option value="">All years</option>
                {YEAR_OPTIONS.map((item) => (
                  <option key={item} value={String(item)}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="home-category-list" aria-label="Filter by category">
            {VALID_CATEGORIES.map((item) => {
              const isSelected = category === item;

              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleCategoryChange(item)}
                >
                  {item === "All Posts" ? "All" : item}
                </button>
              );
            })}
          </div>

          {loading ? (
            <ArticleListSkeleton count={4} />
          ) : error ? (
            <ErrorMessage
              title="Unable to load articles"
              message={error}
              hint="The publication server may be busy. Reload to try again."
              action={
                <button type="button" onClick={() => window.location.reload()}>
                  Try again
                </button>
              }
            />
          ) : visibleArticles.length > 0 ? (
            <>
              <div className="home-news-list">
                {visibleArticles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
              <LoadMoreButton
                hasMore={hasMore}
                loadingMore={loadingMore}
                onClick={loadMore}
              />
            </>
          ) : (
            <EmptyState
              title={
                hasFilters ? "No articles found" : "No published articles yet"
              }
              icon={hasFilters ? "⌕" : "◍"}
              action={
                hasFilters ? (
                  <button type="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                ) : null
              }
            >
              {hasFilters
                ? "No updates match the selected category, search, or date. Clear the filters to see everything again."
                : "Published WordPress posts will appear here."}
            </EmptyState>
          )}
        </section>

        <NewsletterSidebar newsletters={newsletters} />
      </main>

      <Footer />
    </>
  );
}

export default Home;
