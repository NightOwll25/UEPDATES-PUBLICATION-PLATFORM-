/*
 * UEPDATES application routes.
 * Each URL shows one page. The homepage and article page are in pages/;
 * each publication section has its own page in pages/sections/.
 */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import ArticlePage from "./pages/ArticlePage";
import UniversityPage from "./pages/sections/UniversityPage";
import CampusPage from "./pages/sections/CampusPage";
import CollegesPage from "./pages/sections/CollegesPage";
import OfficesPage from "./pages/sections/OfficesPage";
import NewsletterPage from "./pages/sections/NewsletterPage";
import AnnouncementsPage from "./pages/sections/AnnouncementsPage";
import LandingPage from "./pages/LandingPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Homepage and individual article page. */}
        <Route path="/" element={<Home />} />
        <Route path="/welcome" element={<LandingPage />} />
        <Route path="/article/:id" element={<ArticlePage />} />

        {/* Publication sections. Offices and Announcements still use
            temporary sample content; the others load from WordPress. */}
        <Route path="/university" element={<UniversityPage />} />
        <Route path="/campus" element={<CampusPage />} />
        <Route path="/colleges" element={<CollegesPage />} />
        <Route path="/offices" element={<OfficesPage />} />
        <Route path="/newsletter" element={<NewsletterPage />} />
        <Route path="/announcements" element={<AnnouncementsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
