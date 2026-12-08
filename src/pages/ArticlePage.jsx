import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  getPost,
  getComments,
  submitComment,
  getArticleLikes,
  toggleArticleLike,
  postHasCategory,
} from "../api/wordpress";
import Header from "../components/Header";
import Footer from "../components/layout/Footer";
import PageMetadata from "../components/common/PageMetadata";
import { decodeHtmlEntities, stripHtmlTags } from "../api/htmlText";
import {
  ArticlePageSkeleton,
  CommentSkeleton,
} from "../components/common/Skeletons";
import ImageLightbox from "../components/articles/ImageLightbox";
import {
  IconHeart,
  IconComment,
  IconShare,
} from "../components/common/ActionIcons";
import "../App.css";
import "./ArticlePage.css";

/* ---------- Small inline icons (decorative) ---------- */

function IconArrowLeft() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function IconDownload() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 20h16" />
    </svg>
  );
}

function IconExpand() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
    </svg>
  );
}

/* ---------- Formatting helpers ---------- */

function formatArticleDate(post) {
  if (!post?.dateRaw) return post?.date || "";

  const parsed = new Date(post.dateRaw);

  if (Number.isNaN(parsed.getTime())) return post.date || "";

  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatCommentDate(value) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// The byline always uses the author name WordPress stores for the post.
// When WordPress has no author name at all, fall back to the publication.
function displayAuthor(post) {
  return String(post?.publisher || "").trim() || "UEPDATES";
}

function initialsOf(name) {
  const initials = String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return initials || "UE";
}

function absoluteUrl(value) {
  try {
    return new URL(value, window.location.href).href;
  } catch {
    return "";
  }
}

// The download panel repeats the file block WordPress prints in the post
// content, so remove that block to leave a single download control.
function withoutAttachmentBlock(html, fileUrl) {
  const parsed = new DOMParser().parseFromString(
    `<div id="post-content-root">${html}</div>`,
    "text/html"
  );
  const root = parsed.getElementById("post-content-root");
  const target = absoluteUrl(fileUrl);

  if (!root || !target) return html;

  root.querySelectorAll("a[href]").forEach((anchor) => {
    if (absoluteUrl(anchor.getAttribute("href")) !== target) return;

    const block = anchor.closest(".wp-block-file");
    (block || anchor).remove();
  });

  return root.innerHTML;
}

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
  const [previewImage, setPreviewImage] = useState(null);
  const closePreview = useCallback(() => setPreviewImage(null), []);

  // ---------- COMMENT STATE ----------
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [website, setWebsite] = useState("");
  const formStartedAt = useRef(0);
  const contentRef = useRef(null);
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

  // Make photos inside WordPress content focusable so they can be
  // opened in the full-screen viewer with mouse, touch, or keyboard.
  useEffect(() => {
    const container = contentRef.current;

    if (!container) return;

    container.querySelectorAll("img").forEach((image) => {
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute(
        "aria-label",
        image.alt ? "View image: " + image.alt : "View image full screen"
      );
    });
  }, [article]);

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
            "Unable to load comments. Please try refreshing the page."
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

  // ---------- OPEN IMAGE IN ISOLATED VIEW ----------
  function openImage(image) {
    setPreviewImage({
      src: image.currentSrc || image.src,
      alt: image.alt || metadataTitle,
    });
  }

  function handleContentImageClick(event) {
    if (event.target instanceof HTMLImageElement) {
      openImage(event.target);
    }
  }

  function handleContentImageKeyDown(event) {
    if (!(event.target instanceof HTMLImageElement)) return;
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    openImage(event.target);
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
          "Your comment was submitted and is awaiting moderation."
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
        err.message || "Unable to submit your comment. Please try again."
      );
    } finally {
      setSubmittingComment(false);
    }
  }

  // Keep one download control: the panel replaces WordPress's file block.
  const articleContent = useMemo(() => {
    if (!article?.pdfUrl || !postHasCategory(article, "Newsletter")) {
      return article?.content || "";
    }

    return withoutAttachmentBlock(article.content, article.pdfUrl);
  }, [article]);

  const articleWordCount = article
    ? stripHtmlTags(article.content).split(/\s+/).filter(Boolean).length
    : 0;
  const readingMinutes = Math.max(1, Math.round(articleWordCount / 200));

  const metadataTitle = article ? decodeHtmlEntities(article.title).trim() : "";
  const metadataDescription =
    article?.excerpt.trim() ||
    "Read the latest publication from the University of Eastern Philippines.";
  const coverAlt = article?.imageAlt
    ? decodeHtmlEntities(article.imageAlt)
    : metadataTitle;

  // WordPress often auto-generates the excerpt from the opening paragraph.
  // Only show the deck when it adds something the body does not already say.
  const articlePlainText = (article ? stripHtmlTags(article.content) : "")
    .replace(/\s+/g, " ")
    .trim();
  const deckText = (article?.excerpt || "").replace(/\s+/g, " ").trim();
  const showDeck =
    Boolean(deckText) &&
    !articlePlainText
      .toLowerCase()
      .startsWith(deckText.slice(0, 80).toLowerCase());

  // Newsletter issues can carry a downloadable attachment; surface it here
  // as well as inside the WordPress content.
  const showDownload =
    postHasCategory(article, "Newsletter") && Boolean(article.pdfUrl);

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
        <main className="post-page">
          <div className="post-shell">
            <ArticlePageSkeleton />
          </div>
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
        <main className="post-page">
          <div className="post-missing">
            <p className="post-missing-code">Story unavailable</p>
            <h1>We couldn&rsquo;t find that story</h1>
            <p>
              {error ||
                "This article may have been moved, unpublished, or the link may be incorrect."}
            </p>
            <div className="post-missing-actions">
              <Link className="post-missing-primary" to="/">
                Back to homepage
              </Link>
              <button
                className="post-missing-secondary"
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          </div>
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
        imageAlt={coverAlt}
        type="article"
      />

      <Header />

      <main className="post-page">
        <div className="post-shell">
          <nav className="post-crumbs" aria-label="Breadcrumb">
            <Link className="post-back" to="/">
              <IconArrowLeft />
              All stories
            </Link>
            <span className="post-crumb-sep" aria-hidden="true">
              /
            </span>
            <span className="post-crumb-current">{article.category}</span>
          </nav>

          <article className="post">
            <header className="post-header">
              <p className="post-kicker">{article.category}</p>

              <h1 className="post-title">{metadataTitle}</h1>

              {showDeck && <p className="post-deck">{deckText}</p>}

              <div className="post-byline">
                <div className="post-author">
                  <img
                    className="post-author-mark"
                    src="/uep-logo.png"
                    alt=""
                    width="44"
                    height="44"
                  />
                  <div className="post-author-text">
                    <span className="post-author-org">
                      University Publication and Media Affairs Office
                    </span>
                    <span className="post-author-name">
                      By {displayAuthor(article)}
                    </span>
                  </div>
                </div>

                <div className="post-meta">
                  {article.dateRaw ? (
                    <time dateTime={article.dateRaw}>
                      {formatArticleDate(article)}
                    </time>
                  ) : (
                    <span>{article.date}</span>
                  )}
                  <span className="post-meta-sep" aria-hidden="true">
                    &middot;
                  </span>
                  <span>{readingMinutes} min read</span>
                </div>
              </div>
            </header>

            {/* Featured photo: wider than the text column, opens full screen. */}
            {article.image && (
              <figure className="post-cover">
                <button
                  type="button"
                  className="post-cover-button"
                  onClick={() =>
                    setPreviewImage({ src: article.image, alt: coverAlt })
                  }
                  aria-label="View the featured image full screen"
                >
                  <img
                    className="post-cover-image"
                    src={article.image}
                    alt={coverAlt}
                    decoding="async"
                  />
                  <span className="post-cover-expand" aria-hidden="true">
                    <IconExpand />
                  </span>
                </button>
              </figure>
            )}

            {/* Render the article HTML returned by WordPress. */}
            <div
              className="post-body"
              ref={contentRef}
              onClick={handleContentImageClick}
              onKeyDown={handleContentImageKeyDown}
              dangerouslySetInnerHTML={{ __html: articleContent }}
            />

            {/* Newsletter issue attachment, when WordPress links one. */}
            {showDownload && (
              <aside
                className="post-download"
                aria-labelledby="post-download-title"
              >
                <span className="post-download-icon" aria-hidden="true">
                  <IconDownload />
                </span>

                <div className="post-download-copy">
                  <p className="post-download-kicker">Newsletter issue</p>
                  <p className="post-download-title" id="post-download-title">
                    Take this issue with you
                  </p>
                  <p className="post-download-note">
                    Download the complete newsletter to read it offline.
                  </p>
                </div>

                <a
                  className="post-download-button"
                  href={article.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download <span aria-hidden="true">↓</span>
                </a>
              </aside>
            )}

            {/* Like, comment navigation, and sharing actions. */}
            <section className="post-engage" aria-label="Article actions">
              <div className="post-engage-copy">
                <p className="post-engage-title">Enjoyed this story?</p>
                <p className="post-engage-note">
                  Give it a like or join the conversation.
                </p>
              </div>

              <div className="post-engage-actions">
                <button
                  type="button"
                  className={liked ? "post-action is-liked" : "post-action"}
                  aria-pressed={liked}
                  onClick={handleLike}
                  disabled={likesLoading || likeUpdating}
                >
                  <IconHeart filled={liked} />
                  <span>{liked ? "Liked" : "Like"}</span>
                  <span className="post-action-count">
                    {likesLoading ? "—" : likeCount}
                  </span>
                </button>

                <a className="post-action" href="#comments">
                  <IconComment />
                  <span>Comment</span>
                  <span className="post-action-count">{comments.length}</span>
                </a>

                <button
                  className="post-action"
                  type="button"
                  onClick={shareArticle}
                >
                  <IconShare />
                  <span>Share</span>
                </button>
              </div>

              {likeError && (
                <p className="post-alert" role="alert">
                  {likeError}
                </p>
              )}

              {shareMessage && (
                <p className="post-status" role="status">
                  {shareMessage}
                </p>
              )}
            </section>

            {/* Comments loaded from WordPress */}
            <section className="post-comments" id="comments">
              <div className="post-comments-head">
                <h2>Join the conversation</h2>
                <span className="post-count-pill">{comments.length}</span>
              </div>

              <p className="post-comments-note">
                Comments are reviewed by the editorial team before they appear.
              </p>

              {/* Visitors can comment without creating an account. */}
              <form className="post-form" onSubmit={handleSubmitComment}>
                <div className="post-honeypot" aria-hidden="true">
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

                <div className="post-form-row">
                  <div className="post-field">
                    <label htmlFor="comment-author-name">Name</label>
                    <input
                      id="comment-author-name"
                      type="text"
                      autoComplete="name"
                      value={authorName}
                      onChange={(event) => setAuthorName(event.target.value)}
                      maxLength={245}
                      required
                    />
                  </div>

                  <div className="post-field">
                    <label htmlFor="comment-author-email">Email</label>
                    <input
                      id="comment-author-email"
                      type="email"
                      autoComplete="email"
                      value={authorEmail}
                      onChange={(event) => setAuthorEmail(event.target.value)}
                      maxLength={100}
                      required
                    />
                  </div>
                </div>

                <div className="post-field">
                  <label htmlFor="comment-text">Comment</label>
                  <textarea
                    id="comment-text"
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    rows={4}
                    maxLength={5000}
                    required
                  />
                </div>

                <div className="post-form-foot">
                  <p className="post-form-note">
                    Your email is never published.
                  </p>
                  <button
                    className="post-submit"
                    type="submit"
                    disabled={submittingComment}
                  >
                    {submittingComment ? "Posting…" : "Post comment"}
                  </button>
                </div>

                {commentMessage && (
                  <p className="post-status" role="status">
                    {commentMessage}
                  </p>
                )}
              </form>

              {/* Show loading, error, empty, or saved comment states. */}
              {commentsLoading ? (
                <CommentSkeleton count={2} />
              ) : commentsError ? (
                <p className="post-alert" role="alert">
                  {commentsError}
                </p>
              ) : comments.length > 0 ? (
                <div className="post-comment-list">
                  {comments.map((comment) => (
                    <article className="post-comment" key={comment.id}>
                      <span className="post-avatar" aria-hidden="true">
                        {initialsOf(comment.author_name)}
                      </span>

                      <div className="post-comment-main">
                        <div className="post-comment-meta">
                          <strong>
                            {comment.author_name || "Guest reader"}
                          </strong>
                          <time dateTime={comment.date}>
                            {formatCommentDate(comment.date)}
                          </time>
                        </div>

                        {/* WordPress comment content is HTML; render its
                            rendered version as HTML rather than showing tags. */}
                        <div
                          className="post-comment-body"
                          dangerouslySetInnerHTML={{
                            __html: comment.content?.rendered || "",
                          }}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="post-comments-empty">
                  No comments yet — be the first to share your thoughts.
                </p>
              )}
            </section>
          </article>
        </div>

        <ImageLightbox image={previewImage} onClose={closePreview} />
      </main>

      <Footer />
    </>
  );
}

export default ArticlePage;
