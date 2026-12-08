/*
 * Skeletons
 * Purpose: shape-matched placeholders shown while publications load, so the
 *          layout does not jump and the page reads as "arriving", not broken.
 * Used by: Home, ArticlePage and the section pages.
 */

function SkeletonLine({ size = "text" }) {
  return <span className={`skeleton skeleton-line skeleton-line--${size}`} />;
}

export function ArticleRowSkeleton() {
  return (
    <div className="skeleton-card">
      <span className="skeleton skeleton-card-media" />
      <div className="skeleton-card-body">
        <div className="skeleton-card-source">
          <span className="skeleton skeleton-avatar" />
          <SkeletonLine size="meta" />
        </div>
        <SkeletonLine size="title" />
        <SkeletonLine size="text" />
        <SkeletonLine size="short" />
      </div>
    </div>
  );
}

export function ArticleListSkeleton({ count = 4 }) {
  return (
    <div className="skeleton-list" role="status">
      <span className="visually-hidden">Loading publications…</span>
      {Array.from({ length: count }, (_, index) => (
        <ArticleRowSkeleton key={index} />
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className="skeleton-list skeleton-grid" role="status">
      <span className="visually-hidden">Loading publications…</span>
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card skeleton-card--stacked" key={index}>
          <span className="skeleton skeleton-card-media" />
          <div className="skeleton-card-body">
            <SkeletonLine size="meta" />
            <SkeletonLine size="title" />
            <SkeletonLine size="text" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ArticlePageSkeleton() {
  return (
    <div className="article-skeleton" role="status">
      <span className="visually-hidden">Loading article…</span>
      <div className="article-skeleton-head">
        <SkeletonLine size="eyebrow" />
        <span className="skeleton skeleton-heading" />
        <span className="skeleton skeleton-heading skeleton-heading--short" />
        <SkeletonLine size="meta" />
      </div>
      <span className="skeleton skeleton-hero" />
      <div className="skeleton-prose">
        {Array.from({ length: 6 }, (_, index) => (
          <SkeletonLine key={index} size="body" />
        ))}
      </div>
    </div>
  );
}

export function CommentSkeleton({ count = 2 }) {
  return (
    <div className="skeleton-list" role="status">
      <span className="visually-hidden">Loading comments…</span>
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card skeleton-card--comment" key={index}>
          <SkeletonLine size="short" />
          <SkeletonLine size="body" />
        </div>
      ))}
    </div>
  );
}
