/*
 * SectionArticleCard
 * Purpose: one article shown as a card with image, label, date, title,
 *          excerpt and a "read" link. Used for the University featured
 *          story, the article grids, and each college's articles.
 * Used by: UniversityPage, CollegeDetail
 *
 * (Not the same as components/ArticleCard.jsx, which is the card on the
 *  homepage feed.)
 *
 * Props:
 *   article   the article to show (a post from formatPost)
 *   featured  true for the large "featured story" version of the card
 */

import { Link } from "react-router-dom";
import SectionArtwork from "../layout/SectionArtwork";

function SectionArticleCard({ article, featured = false, headingLevel = "h2" }) {
  const Heading = headingLevel;

  return (
    <article
      className={featured ? "section-featured-card" : "section-article-card"}
    >
      {article.image ? (
        <Link
          className="section-placeholder-image"
          to={`/article/${article.id}`}
          aria-label={`Read ${article.title}`}
        >
          <img
            src={article.image}
            alt={article.imageAlt || article.title}
            loading={featured ? "eager" : "lazy"}
          />
        </Link>
      ) : (
        <div className="section-placeholder-image" aria-hidden="true">
          <SectionArtwork variant={article.section?.toLowerCase() || "university"} />
        </div>
      )}

      <div className="section-article-copy">
        <div className="section-article-meta">
          <span className="section-label">{article.category}</span>
          {article.dateRaw ? (
            <time className="section-date" dateTime={article.dateRaw}>
              {article.date}
            </time>
          ) : (
            <span className="section-date">{article.date}</span>
          )}
        </div>
        <Heading className="section-article-title">
          {article.id ? (
            <Link to={`/article/${article.id}`}>{article.title}</Link>
          ) : (
            article.title
          )}
        </Heading>
        <p>{article.excerpt}</p>

        {article.id ? (
          <Link className="section-read-more" to={`/article/${article.id}`}>
            {featured ? "Read featured story" : "Read article"}{" "}
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <span className="section-read-more">
            {featured ? "Featured story" : "Article preview"}{" "}
            <span aria-hidden="true">→</span>
          </span>
        )}
      </div>
    </article>
  );
}

export default SectionArticleCard;
