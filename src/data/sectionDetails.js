/*
 * data/sectionDetails.js
 * Purpose: the heading text shown in the banner at the top of each section
 *          page: the label, the title, the description, and the facts on the
 *          meta line under it.
 * Used by: each page in pages/sections/, through SectionLayout
 *
 * To change a banner title or description, edit it here.
 */

const EYEBROW = "UNIVERSITY OF EASTERN PHILIPPINES";

export const SECTION_DETAILS = {
  university: {
    key: "university",
    label: "University stories",
    eyebrow: EYEBROW,
    title: "The University",
    description: "Institution-wide milestones, university achievements, leadership updates, and official developments.",
    meta: ["Established 1918", "First state university in the Visayas"],
  },
  campus: {
    key: "campus",
    label: "Campus stories",
    eyebrow: EYEBROW,
    title: "Around the Campus",
    description: "Discover activities, events, facilities, and stories from the university community.",
    meta: ["Main campus", "Academic buildings and open grounds"],
  },
  colleges: {
    key: "colleges",
    label: "Colleges",
    eyebrow: EYEBROW,
    title: "Academic Programs",
    description: "Discover the colleges that support learning, research, and academic life at UEP.",
    meta: ["Arts & Communication", "Business Administration", "Engineering"],
  },
  offices: {
    key: "offices",
    label: "Offices and units",
    eyebrow: EYEBROW,
    title: "Administrative Offices & Units",
    description: "Explore the offices and units that support university operations and student services.",
    meta: ["University Registrar", "Student Affairs", "University Library"],
  },
  newsletter: {
    key: "newsletter",
    label: "Newsletter editions",
    eyebrow: EYEBROW,
    title: "University Newsletters",
    description: "Browse university newsletters and publication highlights in one place.",
    meta: ["Issue archive", "Organized by year and month"],
  },
  announcements: {
    key: "announcements",
    label: "Announcements",
    eyebrow: EYEBROW,
    title: "Announcements",
    description: "Find important notices, reminders, and updates for the UEP community.",
    meta: ["Official notices", "UEP community updates"],
  },
};
