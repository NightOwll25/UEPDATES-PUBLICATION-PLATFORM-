import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  getPost,
  getComments,
  submitComment,
  getArticleLikes,
  toggleArticleLike,
} from "../api/wordpress";
import Header from "../components/Header";
import Footer from "../components/layout/Footer";
import PageMetadata from "../components/common/PageMetadata";
import { decodeHtmlEntities } from "../api/htmlText";
import "../App.css";

function ArticlePage() {
  const { id } = useParams();
  const { hash } = useLocation();

  // ---------- ARTICLE STATE ----------
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ---------- ENGAGEMENT STATE ----------
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likesLoading, setLikesLoading] = useState(true);
  const [likeUpdating, setLikeUpdating] = useState(false);
  const [likeError, setLikeError] = useState("");
  const [shareMessage, setShareMessage] = useState("");

  // ---------- COMMENT STATE ----------
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [website, setWebsite] = useState("");
  const formStartedAt = useRef(0);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentMessage, setCommentMessage] = useState("");

  // ---------- LOAD ARTICLE ----------
  useEffect(() => {
    formStartedAt.current = Math.floor(Date.now() / 1000);
    let cancelled = false;

    async function loadArticle() {
      try {
        setLoading(true);
        setError("");

        const post = await getPost(id);

        if (!cancelled) {
          setArticle(post);
        }
      } catch (err) {
        console.error("WordPress article error:", err);

        if (!cancelled) {
          setError("Unable to find this article.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadArticle();

    // Prevent state updates if the user navigates away.
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (loading || !article || !hash) return;

    document.getElementById(hash.slice(1))?.scrollIntoView({
      block: "start",
    });
  }, [article, hash, loading]);

  // ---------- LOAD SAVED WORDPRESS LIKES ----------
  useEffect(() => {
    if (!article?.id) return;

    let cancelled = false;

    async function loadLikes() {
      try {
        setLikesLoading(true);
        setLikeError("");

        // Retrieve the saved like count and visitor's like status.
        const result = await getArticleLikes(article.id);

        if (!cancelled) {
          setLikeCount(Number(result.likes) || 0);
          setLiked(Boolean(result.liked));
        }
      } catch (err) {
        console.error("WordPress article likes error:", err);

        if (!cancelled) {
          setLikeError(err.message || "Unable to load article likes.");
        }
      } finally {
        if (!cancelled) {
          setLikesLoading(false);
        }
      }
    }

    loadLikes();

    return () => {
      cancelled = true;
    };
  }, [article?.id]);

  // ---------- UPDATE ARTICLE LIKE ----------
  async function handleLike() {
    if (likeUpdating || likesLoading || !article?.id) return;

    try {
      setLikeUpdating(true);
      setLikeError("");

      // Send the like request to WordPress.
      const result = await toggleArticleLike(article.id);

      // Update the interface using the response from WordPress.
      setLikeCount(Number(result.likes) || 0);
      setLiked(Boolean(result.liked));
    } catch (err) {
      console.error("WordPress article like error:", err);

      setLikeError(err.message || "Unable to update article likes.");
    } finally {
      setLikeUpdating(false);
    }
  }

  // ---------- LOAD SAVED WORDPRESS COMMENTS ----------
  useEffect(() => {
    let cancelled = false;

    async function loadComments() {
      try {
        setCommentsLoading(true);
        setCommentsError("");

        // Fetch approved comments belonging to this WordPress post ID.
        const savedComments = await getComments(id);

        if (!cancelled) {
          setComments(savedComments);
        }
      } catch (err) {
        console.error("WordPress comments error:", err);

        if (!cancelled) {
          setCommentsError(
            "Unable to load comments. Please try refreshing the page.",
          );
        }
      } finally {
        if (!cancelled) {
          setCommentsLoading(false);
        }
      }
    }

    loadComments();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // ---------- SHARE ARTICLE ----------
  async function shareArticle() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          url,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setShareMessage("Unable to open the sharing menu.");
        }
      }

      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setShareMessage("Article link copied!");
    } catch {
      window.prompt("Copy this article link:", url);
    }
  }

  // ---------- SUBMIT COMMENT TO WORDPRESS ----------
  async function handleSubmitComment(event) {
    event.preventDefault();

    const name = authorName.trim();
    const email = authorEmail.trim();
    const text = commentText.trim();

    // Validate required fields before sending anything to WordPress.
    if (!name || !email || !text) {
      setCommentMessage("Please fill in your name, email, and comment.");
      return;
    }

    try {
      setSubmittingComment(true);
      setCommentMessage("");
      setCommentsError("");

      // This sends the comment to WordPress instead of storing it
      // only in temporary React state.
      const savedComment = await submitComment({
        postId: id,
        authorName: name,
        authorEmail: email,
        content: text,
        website,
        formTimestamp: formStartedAt.current,
      });

      // Public comments are held for editorial moderation.
      if (savedComment.status === "approved") {
        // Reload from WordPress so the displayed list matches saved data.
        const updatedComments = await getComments(id);
        setComments(updatedComments);

        setCommentMessage("Your comment has been published.");
      } else {
        setCommentMessage(
          "Your comment was submitted and is awaiting moderation.",
        );
      }

      // Clear the form only after WordPress accepts the submission.
      setCommentText("");
      setAuthorName("");
      setAuthorEmail("");
      setWebsite("");
      formStartedAt.current = Math.floor(Date.now() / 1000);
    } catch (err) {
      console.error("WordPress comment submission error:", err);

      setCommentMessage(
        err.message || "Unable to submit your comment. Please try again.",
      );
    } finally {
      setSubmittingComment(false);
    }
  }

  const metadataTitle = article ? decodeHtmlEntities(article.title).trim() : "";
  const metadataDescription =
    article?.excerpt.trim() ||
    "Read the latest publication from the University of Eastern Philippines.";

  // ---------- LOADING AND ERROR STATES ----------
  if (loading) {
    return (
      <>
        <PageMetadata
          title="Loading article"
          description="Loading this publication from UEPDATES."
          noIndex
        />

        <Header />
        <main className="article-not-found">
          <p>Loading article...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !article) {
    return (
      <>
        <PageMetadata
          title="Article not found"
          description="This publication could not be found on UEPDATES."
          noIndex
        />

        <Header />
        <main className="article-not-found">
          <h1>Article not found</h1>
          <p>{error || "This article is unavailable."}</p>
          <Link to="/">Return to homepage</Link>
        </main>
        <Footer />
      </>
    );
  }

  // ---------- ARTICLE PAGE ----------
  return (
    <>
      <PageMetadata
        title={metadataTitle}
        description={metadataDescription}
        image={article.image}
        imageAlt={decodeHtmlEntities(article.imageAlt || metadataTitle)}
        type="article"
      />

      <Header />

      <main className="article-page">
        <Link className="back-link" to="/">
          ← Back to UEPDATES
        </Link>

        <article className="full-article">
          {/* Article information */}
          <div className="article-page-meta">
            <span className="article-category">{article.category}</span>
            <span>{article.date}</span>
          </div>

          <h1>{article.title}</h1>

          <p className="article-byline">
            Published by <strong>{article.publisher}</strong>
          </p>

          {/* Display the featured image when one is assigned. */}
          {article.image && (
            <img
              className="full-article-image"
              src={article.image}
              alt={article.imageAlt || ""}
            />
          )}

          {/* Render the article HTML returned by WordPress. */}
          <div
            className="full-article-content"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* Like, comment navigation, and sharing actions. */}
          <section className="full-article-engagement">
            <div className="engagement-summary">
              <span className="like-indicator">👍</span>
              <span>
                {likesLoading ? "Loading likes..." : `${likeCount} likes`}
              </span>
            </div>

            <div className="article-actions">
              <button
                type="button"
                className={liked ? "article-action liked" : "article-action"}
                aria-pressed={liked}
                onClick={handleLike}
                disabled={likesLoading || likeUpdating}
              >
                {likeUpdating ? "Updating..." : liked ? "👍 Liked" : "👍 Like"}
              </button>

              <a className="article-action" href="#comments">
                ▢ Comment
              </a>

              <button
                className="article-action"
                type="button"
                onClick={shareArticle}
              >
                ↗ Share
              </button>
            </div>

            {likeError && <p role="alert">{likeError}</p>}

            {shareMessage && (
              <p className="share-message" role="status">
                {shareMessage}
              </p>
            )}
          </section>

          {/* Comments loaded from WordPress */}
          <section className="comments-section" id="comments">
            <h2>Comments ({comments.length})</h2>

            <p className="comments-note">
              Join the discussion about this article.
            </p>

            {/* Visitors can comment without creating an account. */}
            <form className="comment-form" onSubmit={handleSubmitComment}>
              <div className="comment-honeypot" aria-hidden="true">
                <label htmlFor="comment-website">Website</label>
                <input
                  id="comment-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              <label htmlFor="comment-author-name">Your name</label>
              <input
                id="comment-author-name"
                type="text"
                autoComplete="name"
                value={authorName}
                onChange={(event) => setAuthorName(event.target.value)}
                maxLength={245}
                required
              />

              <label htmlFor="comment-author-email">Your email</label>
              <input
                id="comment-author-email"
                type="email"
                autoComplete="email"
                value={authorEmail}
                onChange={(event) => setAuthorEmail(event.target.value)}
                maxLength={100}
                required
              />

              <label htmlFor="comment-text">Your comment</label>
              <textarea
                id="comment-text"
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Write a comment..."
                rows={4}
                maxLength={5000}
                required
              />

              <button type="submit" disabled={submittingComment}>
                {submittingComment ? "Submitting..." : "Submit comment"}
              </button>

              {commentMessage && <p role="status">{commentMessage}</p>}
            </form>

            {/* Show loading, error, empty, or saved comment states. */}
            {commentsLoading ? (
              <p>Loading comments...</p>
            ) : commentsError ? (
              <p role="alert">{commentsError}</p>
            ) : comments.length > 0 ? (
              <div className="comment-list">
                {comments.map((comment) => (
                  <div className="comment-item" key={comment.id}>
                    <strong>{comment.author_name || "Guest reader"}</strong>

                    <p>{new Date(comment.date).toLocaleString()}</p>

                    {/* WordPress comment content is HTML; render its
                        rendered version as HTML rather than showing tags. */}
                    <div
                      className="comment-content"
                      dangerouslySetInnerHTML={{
                        __html: comment.content?.rendered || "",
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-comments">
                No approved comments yet. Be the first to comment.
              </p>
            )}
          </section>
        </article>
      </main>

      <Footer />
    </>
  );
}

export default ArticlePage;
