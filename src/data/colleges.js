/*
 * data/colleges.js
 * Purpose: the list of UEP colleges shown on the Colleges page.
 * Used by: pages/sections/CollegesPage.jsx
 *
 * HOW A COLLEGE CONNECTS TO WORDPRESS
 * A post appears under a college when one of its WordPress categories has
 * a name or slug that matches the college's `name` or `abbreviation`.
 * Capitalization and punctuation are ignored (see api/categories.js).
 *
 * Example: to show a post under "College of Engineering", give that post
 * the WordPress category "College of Engineering" or "COE".
 */

export const COLLEGES = [
  { name: "College of Agriculture, Fisheries and Natural Resources", abbreviation: "CAFNR", description: "Agriculture, fisheries, and natural resource development.", logo: "/colleges/cafnr.jpg" },
  { name: "College of Arts and Communication", abbreviation: "CAC", description: "Arts, communication, culture, and creative expression.", logo: "/colleges/cac.jpg" },
  { name: "College of Business Administration", abbreviation: "CBA", description: "Business, management, and entrepreneurship.", logo: "/colleges/cba.jpg" },
  { name: "College of Engineering", abbreviation: "COE", description: "Engineering education, research, and innovation.", logo: "/colleges/coe.jpg" },
  { name: "College of Education", abbreviation: "COED", description: "Teacher education and learning development.", logo: "/colleges/coed.jpg" },
  { name: "College of Law", abbreviation: "LAW", description: "Legal education and the study of law.", logo: "/colleges/law.jpg" },
  { name: "College of Nursing and Allied Health Sciences", abbreviation: "CNAHS", description: "Nursing and allied health education.", logo: "/colleges/cnahs.jpg" },
  { name: "College of Science", abbreviation: "COS", description: "Scientific education, research, and discovery.", logo: "/colleges/cos.png" },
  { name: "College of Veterinary Medicine", abbreviation: "CVM", description: "Animal health, veterinary science, and care.", logo: "/colleges/cvm.jpg" },
  { name: "College of Medicine", abbreviation: "COM", description: "Medical education and healthcare.", logo: "/uep-logo.png" },
];
