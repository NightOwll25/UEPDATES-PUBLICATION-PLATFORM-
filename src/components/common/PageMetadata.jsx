import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const DEFAULT_TITLE = "UEPDATES | University of Eastern Philippines";
const DEFAULT_DESCRIPTION =
  "Official news, campus updates, announcements, and publications from the University of Eastern Philippines.";
const DEFAULT_IMAGE = "/og-image.png";

function setMeta(selector, attributes, content) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    Object.entries(attributes).forEach(([name, value]) => {
      element.setAttribute(name, value);
    });
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setCanonicalLink(url) {
  let link = document.head.querySelector('link[rel="canonical"]');

  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }

  link.href = url;
}

function PageMetadata({
  title = "",
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  imageAlt = "",
  type = "website",
  noIndex = false,
}) {
  const location = useLocation();
  const pageTitle = title ? `${title} | UEPDATES` : DEFAULT_TITLE;
  const pageDescription = description || DEFAULT_DESCRIPTION;

  useEffect(() => {
    const canonicalUrl = new URL(
      `${location.pathname}${location.search}`,
      window.location.origin,
    ).href;
    const imageUrl = new URL(image || DEFAULT_IMAGE, window.location.origin).href;
    const resolvedImageAlt = imageAlt || pageTitle;
    const robotsContent = noIndex ? "noindex, follow" : "index, follow";

    document.title = pageTitle;
    setCanonicalLink(canonicalUrl);

    setMeta('meta[name="description"]', { name: "description" }, pageDescription);
    setMeta('meta[name="robots"]', { name: "robots" }, robotsContent);
    setMeta('meta[name="theme-color"]', { name: "theme-color" }, "#101e3b");

    setMeta('meta[property="og:site_name"]', { property: "og:site_name" }, "UEPDATES");
    setMeta('meta[property="og:locale"]', { property: "og:locale" }, "en_PH");
    setMeta('meta[property="og:type"]', { property: "og:type" }, type);
    setMeta('meta[property="og:title"]', { property: "og:title" }, pageTitle);
    setMeta(
      'meta[property="og:description"]',
      { property: "og:description" },
      pageDescription,
    );
    setMeta('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
    setMeta('meta[property="og:image"]', { property: "og:image" }, imageUrl);
    setMeta(
      'meta[property="og:image:alt"]',
      { property: "og:image:alt" },
      resolvedImageAlt,
    );

    setMeta('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
    setMeta('meta[name="twitter:title"]', { name: "twitter:title" }, pageTitle);
    setMeta(
      'meta[name="twitter:description"]',
      { name: "twitter:description" },
      pageDescription,
    );
    setMeta('meta[name="twitter:image"]', { name: "twitter:image" }, imageUrl);
    setMeta(
      'meta[name="twitter:image:alt"]',
      { name: "twitter:image:alt" },
      resolvedImageAlt,
    );
  }, [
    image,
    imageAlt,
    location.pathname,
    location.search,
    noIndex,
    pageDescription,
    pageTitle,
    type,
  ]);

  return null;
}

export default PageMetadata;
