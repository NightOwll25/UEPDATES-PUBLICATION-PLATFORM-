/*
 * SectionLayout
 * Purpose: the frame shared by every section page: site header, the blue
 *          hero banner with the section's title, the page content, and
 *          the footer.
 * Used by: every page in pages/sections/
 *
 * Props:
 *   details   { eyebrow, title, description } for the hero banner
 *             (see data/sectionDetails.js)
 *   children  the page content, placed between the banner and the footer
 */

import Header from "../Header";
import Footer from "./Footer";
import PageMetadata from "../common/PageMetadata";
import SectionArtwork from "./SectionArtwork";

function SectionLayout({ details, children, heroStory = null }) {
  return (
    <>
      <PageMetadata title={details.title} description={details.description} />

      <Header />

      <main className="section-page">
        {/* Hero banner with the section title. */}
        <section className="section-hero">
          <div className="section-hero-inner">
            <div className="section-hero-brand">
              <img src="/uep-logo.png" alt="" />
              <span>University of Eastern Philippines</span>
            </div>
            <p className="section-hero-eyebrow">{details.eyebrow}</p>
            <h1>{details.title}</h1>
            <p>{details.description}</p>
            <div className="section-hero-meta">
              <span>Official university publication</span>
            </div>
          </div>
          <SectionArtwork
            variant={details.key}
            image={heroStory?.image}
            imageAlt={heroStory?.imageAlt}
            title={heroStory?.title}
          />
        </section>

        {/* The page's own content. */}
        {children}
      </main>

      <Footer />
    </>
  );
}

export default SectionLayout;
