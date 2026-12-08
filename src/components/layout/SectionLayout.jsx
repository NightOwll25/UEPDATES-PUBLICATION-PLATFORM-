/*
 * SectionLayout
 * Purpose: the frame shared by every section page: site header, the masthead
 *          banner with the section's title, the page content, and the footer.
 * Used by: every page in pages/sections/
 *
 * Props:
 *   details   { label, title, description, meta } for the banner
 *             (see data/sectionDetails.js)
 *   children  the page content, placed between the banner and the footer
 */

import Header from "../Header";
import Footer from "./Footer";
import PageMetadata from "../common/PageMetadata";

/*
 * The photograph behind every section masthead: the UEP campus field and its
 * academic buildings. Replace this file (public/banners/) to feature a
 * different photo; nothing else needs to change.
 *
 * Photo: Patrick Roque, CC BY-SA 4.0 — the credit line in the banner is part
 * of that licence, so keep it if you keep the photograph.
 */
const BANNER_PHOTO = "/banners/uep-campus.jpg";
const BANNER_PHOTO_PAGE =
  "https://en.wikipedia.org/wiki/File:University_of_Eastern_Philippines_field_(Catarman-Laoang_Road,_Catarman,_Northern_Samar;_04-27-2023).jpg";
const BANNER_PHOTO_LICENSE = "https://creativecommons.org/licenses/by-sa/4.0/";

function SectionLayout({ details, children }) {
  const meta = details.meta ?? [];

  return (
    <>
      <PageMetadata title={details.title} description={details.description} />

      <Header />

      <main className="section-page">
        {/*
         * One banner: the campus photograph behind the section's masthead.
         * Every section uses the same frame height as the home lead banner,
         * the same gold accent, and the same centred copy block, so a one-line
         * title and a two-line title read alike.
         */}
        <section className="section-hero">
          <img className="section-hero-photo" src={BANNER_PHOTO} alt="" />
          <span className="section-hero-scrim" aria-hidden="true" />

          <div className="section-hero-inner">
            <p className="section-hero-eyebrow">{details.label}</p>
            <h1>{details.title}</h1>
            <p className="section-hero-lede">{details.description}</p>

            {/* The section's standing. The office and the address already
                sit in the header and the footer, so they are not repeated. */}
            {meta.length > 0 && (
              <p className="section-hero-meta">
                {meta.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </p>
            )}
          </div>

          <p className="section-hero-credit">
            Photo:{" "}
            <a
              href={BANNER_PHOTO_PAGE}
              target="_blank"
              rel="noopener noreferrer"
            >
              Patrick Roque
            </a>
            {" · "}
            <a
              href={BANNER_PHOTO_LICENSE}
              target="_blank"
              rel="license noopener noreferrer"
            >
              CC BY-SA 4.0
            </a>
          </p>
        </section>

        {/* The page's own content. */}
        {children}
      </main>

      <Footer />
    </>
  );
}

export default SectionLayout;
