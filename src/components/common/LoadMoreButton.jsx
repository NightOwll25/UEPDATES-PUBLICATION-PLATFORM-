function LoadMoreButton({ hasMore, loadingMore, onClick }) {
  if (!hasMore) return null;

  return (
    <div className="load-more">
      <button
        className="section-back-button"
        type="button"
        disabled={loadingMore}
        onClick={onClick}
      >
        {loadingMore ? "Loading more..." : "Load more"}
      </button>
    </div>
  );
}

export default LoadMoreButton;
