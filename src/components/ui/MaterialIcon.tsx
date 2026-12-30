"use client";

// The icon font is a subset (see `scripts/subset-icon-font.mjs`). After using a
// new `icon` name, run `npm run icons:subset` or it renders as plain text.
interface MaterialIconProps {
  icon: string;
  filled?: boolean;
  className?: string;
  size?: string;
}

export default function MaterialIcon({
  icon,
  filled = false,
  className = "",
  size,
}: MaterialIconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={{
        fontVariationSettings: filled
          ? "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24"
          : undefined,
        fontSize: size,
      }}
    >
      {icon}
    </span>
  );
}
