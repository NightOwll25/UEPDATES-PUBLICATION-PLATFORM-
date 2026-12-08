import { useEffect, useRef } from "react";

/*
 * ImageLightbox
 * Full-screen, isolated view of a single article image.
 * Closes on Escape, backdrop click, or the close button.
 * Styles live in pages/ArticlePage.css.
 */
function ImageLightbox({ image, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!image) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.documentElement.style.overflow;

    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      // Keep focus on the single control while the viewer is open.
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="post-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        className="post-lightbox-close"
        onClick={onClose}
        aria-label="Close image viewer"
      >
        ×
      </button>

      <img
        className="post-lightbox-image"
        src={image.src}
        alt={image.alt || ""}
        onClick={(event) => event.stopPropagation()}
      />

      <p className="post-lightbox-hint" aria-hidden="true">
        Click outside or press Esc to close
      </p>
    </div>
  );
}

export default ImageLightbox;
