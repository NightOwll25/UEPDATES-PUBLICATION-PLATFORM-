import { useState } from "react";
import { Link } from "react-router-dom";
import { toggleArticleLike } from "../api/wordpress";
import {
  IconHeart,
  IconComment,
  IconShare,
} from "./common/ActionIcons";

function ArticleCard({ article }) {
  const [liked, setLiked] = useState(Boolean(article.liked));
  const [likeCount, setLikeCount] = useState(Number(article.likes) || 0);
  const [likeUpdating, setLikeUpdating] = useState(false);
  const [likeError, setLikeError] = useState(article.likeStatusError || "");
  const [copied, setCopied] = useState(false);

  const articlePath = `/article/${article.id}`;
  const fullUrl = window.location.origin + articlePath;

  async function handleLike() {
    if (likeUpdating) return;

    setLikeUpdating(true);
    setLikeError("");

    try {
      const result = await toggleArticleLike(article.id);
      setLikeCount(Number(result.likes) || 0);
      setLiked(Boolean(result.liked));
    } catch (error) {
      setLikeError(error.message || "Unable to update likes.");
    } finally {
      setLikeUpdating(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this article link:", fullUrl);
    }
  }

  async function shareArticle() {
    if (!navigator.share) {
      copyLink();
      return;
    }

    try {
      await navigator.share({ title: article.title, url: fullUrl });
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Unable to share article:", error);
      }
    }
  }

  return (
    <article className="article-card home-article-card">
      <Link
        className="article-image-link"
        to={articlePath}
        aria-label={`Read ${article.title}`}
      >
        {article.image ? (
          <img
            className="article-image"
            src={article.image}
            alt={article.imageAlt || ""}
            loading="lazy"
          />
        ) : (
          <span className="article-image-placeholder" aria-hidden="true">
            UEPDATES
          </span>
        )}
      </Link>

      <div className="article-card-content">
        <div className="article-source">
          <img className="source-avatar" src="/uep-logo.png" alt="" />
          <div className="source-details">
            <strong>University Publication and Media Affairs Office</strong>
            <span>
              {article.category} ·{" "}
              {article.dateRaw ? (
                <time dateTime={article.dateRaw}>{article.date}</time>
              ) : (
                article.date
              )}
            </span>
          </div>
        </div>

        <div className="article-body">
          <h2>
            <Link to={articlePath}>{article.title}</Link>
          </h2>
          <p>{article.excerpt}</p>
        </div>

        {likeError && (
          <p className="like-error" role="alert">
            {likeError}
          </p>
        )}

        <div className="home-article-footer">
          <div className="article-actions">
            <button
              className={liked ? "article-action liked" : "article-action"}
              type="button"
              aria-pressed={liked}
              aria-label={`${liked ? "Unlike" : "Like"} article. ${likeCount} likes`}
              disabled={likeUpdating}
              onClick={handleLike}
            >
              <IconHeart filled={liked} />
              {likeUpdating ? "Updating..." : liked ? "Unlike" : "Like"}{" "}
              <span className="like-count">{likeCount}</span>
            </button>
            <Link className="article-action" to={`${articlePath}#comments`}>
              <IconComment /> Comment
            </Link>
            <button className="article-action" type="button" onClick={shareArticle}>
              <IconShare />{" "}
              {copied ? "Link copied!" : "Share"}
            </button>
          </div>

          <Link className="read-article-link" to={articlePath}>
            Read article <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ArticleCard;
