import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getCategories, normalizeCategory } from "../../api/wordpress";
import { usePosts } from "../../hooks/usePosts";
import { COLLEGES } from "../../data/colleges";
import { SECTION_DETAILS } from "../../data/sectionDetails";
import SectionLayout from "../../components/layout/SectionLayout";
import CollegeCard from "../../components/colleges/CollegeCard";
import CollegeDetail from "../../components/colleges/CollegeDetail";
import ErrorMessage from "../../components/common/ErrorMessage";

function categoryMatchesCollege(category, college) {
  const values = [
    normalizeCategory(category.name || ""),
    normalizeCategory(category.slug || ""),
  ];
  const collegeNames = [
    normalizeCategory(college.name),
    normalizeCategory(college.abbreviation),
  ];

  return collegeNames.some((name) => values.includes(name));
}

function CollegesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const collegeParam = searchParams.get("college");
  const selectedCollege =
    COLLEGES.find(
      (college) =>
        college.abbreviation.toLowerCase() === collegeParam?.toLowerCase(),
    ) || null;
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getCategories()
      .then((result) => {
        if (!cancelled) setCategories(result);
      })
      .catch((error) => {
        console.error("WordPress category error:", error);
      })
      .finally(() => {
        if (!cancelled) setCategoriesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const {
    posts,
    total,
    loading,
    error,
    hasMore,
    loadingMore,
    loadMore,
  } = usePosts({
    enabled: Boolean(selectedCollege),
    categories: selectedCollege
      ? [selectedCollege.name, selectedCollege.abbreviation]
      : [],
    perPage: 12,
  });

  const collegeArticles = posts.map((post) => ({
    ...post,
    section: selectedCollege?.name || "",
    category: selectedCollege?.abbreviation || "",
  }));

  function getArticleCount(college) {
    const countedIds = new Set();

    return categories.reduce((count, category) => {
      if (
        categoryMatchesCollege(category, college) &&
        !countedIds.has(category.id)
      ) {
        countedIds.add(category.id);
        return count + Number(category.count || 0);
      }

      return count;
    }, 0);
  }

  function handleSelectCollege(college) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("college", college.abbreviation.toLowerCase());
    setSearchParams(nextParams);
  }

  function handleShowAllColleges() {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("college");
    setSearchParams(nextParams);
  }

  return (
    <SectionLayout details={SECTION_DETAILS.colleges}>
      {selectedCollege ? (
        <CollegeDetail
          college={selectedCollege}
          articles={collegeArticles}
          total={total}
          loading={loading}
          error={error}
          hasMore={hasMore}
          loadingMore={loadingMore}
          loadMore={loadMore}
          onBack={handleShowAllColleges}
        />
      ) : (
        <div className="section-content">
          <div className="section-heading-row college-directory-heading">
            <div>
              <p className="section-eyebrow">ACADEMIC PROGRAMS</p>
              <h2>Explore Colleges</h2>
              <p className="section-intro">
                Choose a college to browse its news, stories, and updates.
              </p>
            </div>
            <span className="section-count">{COLLEGES.length} colleges</span>
          </div>

          {error ? (
            <ErrorMessage
              title="Unable to load college publications"
              message={error}
              hint="You can still browse the college directory below."
            />
          ) : null}

          <div className="college-grid">
            {COLLEGES.map((college) => (
              <CollegeCard
                key={college.abbreviation}
                college={college}
                articleCount={getArticleCount(college)}
                loading={categoriesLoading}
                onSelect={handleSelectCollege}
              />
            ))}
          </div>
        </div>
      )}
    </SectionLayout>
  );
}

export default CollegesPage;
