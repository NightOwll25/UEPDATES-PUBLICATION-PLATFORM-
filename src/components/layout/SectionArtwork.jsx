const palettes = {
  university: {
    sky: "#183f4b",
    sun: "#7fc9bd",
    ground: "#225c67",
    building: "#e4f1ed",
    accent: "#e8b84b",
  },
  campus: {
    sky: "#25334d",
    sun: "#e8b84b",
    ground: "#3b5367",
    building: "#eef2f5",
    accent: "#d8a83c",
  },
  colleges: {
    sky: "#16394a",
    sun: "#e8b84b",
    ground: "#24566b",
    building: "#e5f0f3",
    accent: "#e8b84b",
  },
  offices: {
    sky: "#263451",
    sun: "#b7cce0",
    ground: "#43516d",
    building: "#f1f4f8",
    accent: "#e8b84b",
  },
  newsletter: {
    sky: "#263b4b",
    sun: "#f0c45f",
    ground: "#4f635a",
    building: "#f3efe2",
    accent: "#d9a638",
  },
  announcements: {
    sky: "#16394a",
    sun: "#e8b84b",
    ground: "#24566b",
    building: "#e5f0f3",
    accent: "#e8b84b",
  },
};

function SectionArtwork({ variant = "university", image, imageAlt, title }) {
  if (image) {
    return (
      <div className="section-artwork section-artwork-image">
        <img src={image} alt={imageAlt || title} />
        <span>UEPDATES · Official publication</span>
      </div>
    );
  }

  const palette = palettes[variant] || palettes.university;

  return (
    <div className={`section-artwork section-artwork-${variant}`} aria-hidden="true">
      <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice">
        <rect width="800" height="520" fill={palette.sky} />
        <circle cx="655" cy="108" r="88" fill={palette.sun} opacity="0.92" />
        <circle
          cx="655"
          cy="108"
          r="126"
          fill="none"
          stroke={palette.sun}
          strokeWidth="2"
          opacity="0.22"
        />
        <path d="M0 424 L800 326 L800 520 L0 520 Z" fill={palette.ground} />
        <path
          d="M116 372 L400 214 L684 372 L684 438 L116 438 Z"
          fill={palette.building}
        />
        <path
          d="M350 164 L450 164 L450 438 L350 438 Z"
          fill={palette.accent}
          opacity="0.9"
        />
        <path
          d="M92 438 L708 438"
          stroke={palette.building}
          strokeWidth="12"
          opacity="0.72"
        />
        <g fill={palette.sky} opacity="0.52">
          <rect x="188" y="354" width="34" height="50" rx="3" />
          <rect x="252" y="322" width="34" height="50" rx="3" />
          <rect x="514" y="322" width="34" height="50" rx="3" />
          <rect x="578" y="354" width="34" height="50" rx="3" />
        </g>
        <path
          d="M0 472 C170 432 268 492 410 458 C558 422 666 468 800 430 L800 520 L0 520 Z"
          fill={palette.sky}
          opacity="0.45"
        />
      </svg>
      <span>University of Eastern Philippines</span>
    </div>
  );
}

export default SectionArtwork;
