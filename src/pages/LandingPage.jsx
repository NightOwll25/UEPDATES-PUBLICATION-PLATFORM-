/*
 * LandingPage (route: /welcome)
 *
 * The publication's introduction: one editorial hero, what the office
 * publishes, the latest stories, and a monthly newsletter invitation.
 * White paper, navy structure, gold accent only where the eye should go.
 */

import { Link } from "react-router-dom";
import { postHasCategory } from "../api/wordpress";
import { usePosts } from "../hooks/usePosts";
import Header from "../components/Header";
import Footer from "../components/layout/Footer";
import SectionArticleCard from "../components/articles/SectionArticleCard";
import PageMetadata from "../components/common/PageMetadata";
import "./LandingPage.css";

const PILLARS = [
  {
    number: "01",
    title: "University",
    copy: "Institution-wide milestones, leadership, and the decisions that shape the university.",
    path: "/university",
    link: "University stories",
  },
  {
    number: "02",
    title: "Campus",
    copy: "Events, facilities, and the everyday life of the university community.",
    path: "/campus",
    link: "Campus stories",
  },
  {
    number: "03",
    title: "Colleges",
    copy: "Academic programs, faculty, and student work from across the university.",
    path: "/colleges",
    link: "Explore the colleges",
  },
];

function LandingPage() {
  const { posts, loading } = usePosts({ perPage: 9 });
  const stories = posts.filter(
    (post) =>
      !postHasCategory(post, "Newsletter") &&
      !postHasCategory(post, "Announcements")
  );
  const leadStory = stories[0] || null;
  const latestStories = stories.slice(1, 4);

  return (
    <>
      <PageMetadata
        title="Welcome"
        description="The official publication of the University of Eastern Philippines: university news, campus stories, and monthly newsletters."
      />

      <Header />

      <main className="landing">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero-inner">
            <div className="landing-hero-copy">
              <p className="landing-eyebrow">
                University of Eastern Philippines
              </p>

              <h1 id="landing-title">
                The university,
                <span>in print.</span>
              </h1>

              <p className="landing-lede">
                Official news, considered stories, and monthly publications
                from the University Publication and Media Affairs Office.
              </p>

              <div className="landing-actions">
                <Link className="landing-button landing-button-gold" to="/">
                  Enter the newsroom <span aria-hidden="true">→</span>
                </Link>
                <Link
                  className="landing-button landing-button-ghost"
                  to="/newsletter"
                >
                  Browse the newsletter
                </Link>
              </div>

              <dl className="landing-facts">
                <div>
                  <dt>Established</dt>
                  <dd>1918</dd>
                </div>
                <div>
                  <dt>Coverage</dt>
                  <dd>6 sections</dd>
                </div>
                <div>
                  <dt>Published</dt>
                  <dd>Monthly</dd>
                </div>
              </dl>
            </div>

            <div className="landing-visual">
              <figure className="landing-cover">
                <div className="landing-cover-media">
                  {leadStory?.image ? (
                    <img
                      src={leadStory.image}
                      alt={leadStory.imageAlt || leadStory.title}
                      loading="eager"
                    />
                  ) : (
                    <div className="landing-cover-fallback" aria-hidden="true">
                      <strong>UEPDATES</strong>
                      <span>University Publication</span>
                    </div>
                  )}
                </div>

                <figcaption className="landing-cover-caption">
                  <span>{leadStory ? "Latest story" : "From the newsroom"}</span>
                  {leadStory?.id ? (
                    <Link to={`/article/${leadStory.id}`}>
                      {leadStory.title}
                    </Link>
                  ) : (
                    <Link to="/">Read the latest from UEPDATES</Link>
                  )}
                </figcaption>
              </figure>

              <p className="landing-cover-note">
                Catarman, Northern Samar
                <span aria-hidden="true"> · </span>
                Est. 1918
              </p>
            </div>
          </div>
        </section>

        <section className="landing-section landing-pillars">
          <div className="landing-section-head">
            <div>
              <p className="landing-eyebrow landing-eyebrow-dark">
                What we publish
              </p>
              <h2>One publication, every corner of campus.</h2>
            </div>
            <p className="landing-section-note">
              Reported and edited by the University Publication and Media
              Affairs Office.
            </p>
          </div>

          <div className="landing-pillar-grid">
            {PILLARS.map((pillar) => (
              <article className="landing-pillar" key={pillar.number}>
                <span className="landing-pillar-index">{pillar.number}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.copy}</p>
                <Link className="landing-text-link" to={pillar.path}>
                  {pillar.link} <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </section>

        {latestStories.length > 0 && (
          <section
            className="landing-section landing-latest"
            aria-labelledby="landing-latest-title"
          >
            <div className="landing-section-head">
              <div>
                <p className="landing-eyebrow landing-eyebrow-dark">
                  From the newsroom
                </p>
                <h2 id="landing-latest-title">Recent stories</h2>
              </div>
              <Link className="landing-text-link" to="/">
                View all stories <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="landing-latest-grid">
              {latestStories.map((story) => (
                <SectionArticleCard
                  key={story.id}
                  article={story}
                  headingLevel="h3"
                />
              ))}
            </div>
          </section>
        )}

        <section
          className="landing-newsletter"
          aria-labelledby="landing-newsletter-title"
          aria-busy={loading}
        >
          <div className="landing-newsletter-inner">
            <div>
              <p className="landing-eyebrow landing-eyebrow-dark">
                The monthly issue
              </p>
              <h2 id="landing-newsletter-title">
                The UEP Monthly Campus Bulletin
              </h2>
              <p>
                A monthly digest of university news and campus life, published
                for students, faculty, staff, and friends of the university.
              </p>
            </div>

            <div className="landing-newsletter-actions">
              <Link
                className="landing-button landing-button-navy"
                to="/newsletter"
              >
                Browse the archive <span aria-hidden="true">→</span>
              </Link>
              <span>Organized by year and issue month.</span>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default LandingPage;
