import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/layout/Footer";
import PageMetadata from "../components/common/PageMetadata";

function NotFoundPage() {
  return (
    <>
      <PageMetadata
        title="Page not found"
        description="The page you requested could not be found on UEPDATES."
        noIndex
      />

      <Header />

      <main className="not-found-page">
        <div className="not-found-card">
          <p className="not-found-code">404</p>
          <h1>Page not found</h1>
          <p>
            The page may have moved, or the address may be incorrect. Return to
            the homepage to browse the latest university publications.
          </p>

          <div className="not-found-actions">
            <Link className="primary-link" to="/">
              Return to homepage
            </Link>
            <Link className="secondary-link" to="/announcements">
              View announcements
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default NotFoundPage;
