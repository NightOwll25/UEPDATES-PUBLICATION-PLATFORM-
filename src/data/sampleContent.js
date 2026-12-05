/*
 * data/sampleContent.js
 * Purpose: TEMPORARY placeholder content for sections that are not yet
 *          connected to WordPress.
 * Used by: pages/sections/AnnouncementsPage.jsx
 *          pages/sections/OfficesPage.jsx
 *
 * Delete each list once its section loads real data.
 */

// Sample announcement (Announcements page only).
export const SAMPLE_ARTICLES = [
  {
    id: 3,
    category: "ANNOUNCEMENT",
    section: "Announcements",
    date: "October 8, 2026",
    dateRaw: "2026-10-08T00:00:00",
    title: "Important Information for the University Community",
    excerpt: "A sample announcement description that can later be replaced with WordPress content.",
  },
];

// Sample office and unit directory (Offices & Units page only).
export const SAMPLE_OFFICES = [
  { name: "Office of the University President", type: "Office" },
  { name: "University Registrar", type: "Office" },
  { name: "Office of Student Affairs", type: "Office" },
  { name: "University Library", type: "Unit" },
  { name: "Information and Communications Technology Office", type: "Office" },
  { name: "Publication and Media Affairs Office", type: "Office" },
];
