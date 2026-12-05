
/*
 * UEPDATES React entry point.
 * Global styles load before the application is rendered.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./SectionPages.css";
import App from "./App.jsx";
import { WP_CONFIG_ERROR } from "./api/config";

createRoot(document.getElementById("root")).render(
  WP_CONFIG_ERROR ? (
    <main className="article-not-found" role="alert">
      <h1>Configuration required</h1>
      <p>{WP_CONFIG_ERROR}</p>
    </main>
  ) : (
    <StrictMode>
      <App />
    </StrictMode>
  )
);
