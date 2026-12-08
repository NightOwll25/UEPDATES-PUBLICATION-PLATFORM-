import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const ROTATION_INTERVAL = 3000;

function Hero({ stories = [], loading = false }) {
  const [activeSlide, setActiveSlide] = useState({
    storyKey: "",
    index: 0,
    direction: "next",
  });
  const [reduceMotion, setReduceMotion] = useState(false);
  const storyKey = stories.map((story) => story.id).join(",");
  const currentIndex =
    activeSlide.storyKey === storyKey && stories.length
      ? Math.min(activeSlide.index, stories.length - 1)
      : 0;
  const direction =
    activeSlide.storyKey === storyKey ? activeSlide.direction : "next";
  const story = stories[currentIndex] || null;
  const articlePath = story?.id ? `/article/${story.id}` : "";
  const hasMultipleStories = stories.length > 1;
  const rotationPaused = reduceMotion || !hasMultipleStories;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReduceMotion(mediaQuery.matches);

    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);

    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (rotationPaused) return undefined;

    const interval = window.setInterval(() => {
      setActiveSlide({
        storyKey,
        index: (currentIndex + 1) % stories.length,
        direction: "next",
      });
    }, ROTATION_INTERVAL);

    return () => window.clearInterval(interval);
  }, [currentIndex, rotationPaused, stories.length, storyKey]);

  function showPrevious() {
    setActiveSlide({
      storyKey,
      index: (currentIndex - 1 + stories.length) % stories.length,
      direction: "previous",
    });
  }

  function showNext() {
    setActiveSlide({
      storyKey,
      index: (currentIndex + 1) % stories.length,
      direction: "next",
    });
  }

  function selectSlide(index) {
    setActiveSlide({
      storyKey,
      index,
      direction: index < currentIndex ? "previous" : "next",
    });
  }

  return (
    <section
      className={`home-hero${story ? " has-story" : ""}${
        hasMultipleStories ? " has-multiple" : ""
      }`}
      aria-labelledby="home-lead-title"
      aria-busy={loading}
    >
      {story ? (
        <div
          className={`home-hero-slide slide-${direction}`}
          id="home-lead-slide"
          key={story.id}
        >
          <Link
            className="home-hero-image"
            to={articlePath}
            aria-label={`Read ${story.title}`}
          >
            {story.image ? (
              <img src={story.image} alt={story.imageAlt || story.title} />
            ) : (
              <span className="home-hero-placeholder" aria-hidden="true">
                UEPDATES
              </span>
            )}
          </Link>

          <div className="home-hero-copy">
            <p className="home-kicker">
              {story.sticky ? "Editor’s pick · Lead story" : "Lead story"}
            </p>
            <span className="article-category">{story.category}</span>
            <h1 id="home-lead-title">
              <Link to={articlePath}>{story.title}</Link>
            </h1>
            <p className="home-hero-excerpt">{story.excerpt}</p>
            <div className="home-byline">
              <strong>University Publication and Media Affairs Office</strong>
              {story.dateRaw ? (
                <time dateTime={story.dateRaw}>{story.date}</time>
              ) : (
                <span>{story.date}</span>
              )}
            </div>
            <Link className="home-primary-link" to={articlePath}>
              Read lead story <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="home-hero-copy home-hero-intro">
          <p className="home-kicker">University of Eastern Philippines</p>
          <h1 id="home-lead-title">
            {loading ? "Preparing today’s front page" : "Stay updated with UEP"}
          </h1>
          <p className="home-hero-excerpt">
            {loading
              ? "Loading the latest university lead story."
              : "Official news, campus updates, announcements, and publications from our university community."}
          </p>
          {!loading && (
            <a className="home-primary-link" href="#latest-updates">
              Browse latest updates <span aria-hidden="true">↓</span>
            </a>
          )}
        </div>
      )}

      {hasMultipleStories && story && (
        <div
          className="home-hero-controls"
          role="group"
          aria-label="Lead story slides"
          aria-controls="home-lead-slide"
        >
          <button
            type="button"
            onClick={showPrevious}
            aria-label="Previous lead story"
          >
            <span aria-hidden="true">←</span>
          </button>

          <div className="home-hero-pagination">
            {stories.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={index === currentIndex ? "is-active" : ""}
                onClick={() => selectSlide(index)}
                aria-label={`Show lead story ${index + 1}: ${item.title}`}
                aria-current={index === currentIndex ? "true" : undefined}
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>

          <span className="home-hero-count" aria-label="Current slide">
            {currentIndex + 1} / {stories.length}
          </span>

          <button type="button" onClick={showNext} aria-label="Next lead story">
            <span aria-hidden="true">→</span>
          </button>

        </div>
      )}
    </section>
  );
}

export default Hero;
