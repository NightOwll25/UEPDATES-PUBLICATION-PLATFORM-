
/*
 * UEPDATES Header
 * Shared navigation used by the homepage, section pages, and article pages.
 */

import { Link, NavLink } from "react-router-dom";
import { WP_BASE_URL, WP_CONFIG_ERROR } from "../api/config";
import "../App.css";

// Keep navigation labels and paths together for easy future editing.
const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "University", path: "/university" },
  { label: "Campus", path: "/campus" },
  { label: "Colleges", path: "/colleges" },
  { label: "Offices & Units", path: "/offices" },
  { label: "Newsletter", path: "/newsletter" },
  { label: "Announcements", path: "/announcements" },
];

function Header() {
  return (
    <header className="site-header">
      {/* The brand links back to the homepage. */}
      <Link className="brand" to="/" aria-label="UEPDATES home">
        <img className="brand-mark" src="/uep-logo.png" alt="" />

        <div className="brand-text">
          <strong>UEPDATES</strong>
          <span>University Publication and Media Affairs Office</span>
        </div>
      </Link>

      {/* NavLink applies the active class to the current page. */}
      <nav className="main-nav" aria-label="Main navigation">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            className={({ isActive }) => (isActive ? "active" : undefined)}
          >
            {link.label}
          </NavLink>
        ))}

        {!WP_CONFIG_ERROR && (
          <a
            className="cms-link"
            href={`${WP_BASE_URL}/wp-admin/`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open UEPDATES CMS in a new tab"
          >
            CMS Login
          </a>
        )}
      </nav>
    </header>
  );
}

export default Header;
