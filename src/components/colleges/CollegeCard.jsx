/*
 * CollegeCard
 * Purpose: one clickable college tile in the Colleges directory, showing
 *          the abbreviation, name, description and article count.
 * Used by: CollegesPage
 *
 * Props:
 *   college       { name, abbreviation, description } (see data/colleges.js)
 *   articleCount  how many published articles belong to this college
 *   loading       true while articles are still loading (hides the count)
 *   onSelect      called with the college when the visitor clicks the tile
 */

function CollegeCard({ college, articleCount, loading, onSelect }) {
  return (
    <button
      className="college-card"
      type="button"
      onClick={() => onSelect(college)}
      aria-label={`View ${college.name} publications`}
    >
      <div className="college-logo">
        {college.logo ? (
          <img src={college.logo} alt="" loading="lazy" />
        ) : (
          <span>{college.abbreviation}</span>
        )}
      </div>
      <div className="college-card-copy">
        <h2>{college.name}</h2>
        <p>{college.description}</p>
      </div>
      <div className="college-card-footer">
        <span>
          {loading
            ? "Loading articles..."
            : `${articleCount} ${articleCount === 1 ? "article" : "articles"}`}
        </span>
        <span className="college-card-arrow" aria-hidden="true">
          →
        </span>
      </div>
    </button>
  );
}

export default CollegeCard;
