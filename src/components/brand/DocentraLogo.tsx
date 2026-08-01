'use client';

import React from 'react';
import Link from 'next/link';

interface DocentraMarkProps {
  className?: string;
  size?: number | string;
  ariaLabel?: string;
  ariaHidden?: boolean;
}

export function DocentraMark({
  className = 'w-7 h-7',
  ariaLabel = 'Docentra Mark',
  ariaHidden = true,
}: DocentraMarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={ariaHidden ? 'presentation' : 'img'}
      aria-label={ariaHidden ? undefined : ariaLabel}
      aria-hidden={ariaHidden}
    >
      <defs>
        {/* Main Brand Gradient */}
        <linearGradient id="docentra-primary-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF7A00" />
          <stop offset="50%" stopColor="#FF5500" />
          <stop offset="100%" stopColor="#D93800" />
        </linearGradient>

        {/* Top Fold Gradient */}
        <linearGradient id="docentra-fold-grad" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FFA133" />
          <stop offset="40%" stopColor="#FF6B00" />
          <stop offset="100%" stopColor="#C42B00" />
        </linearGradient>

        {/* Bottom Layer Dark Gradient */}
        <linearGradient id="docentra-layer-dark" x1="0%" y1="0%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FF5500" />
          <stop offset="100%" stopColor="#B32400" />
        </linearGradient>

        {/* Highlight Layer Gradient */}
        <linearGradient id="docentra-layer-light" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFA64D" />
          <stop offset="60%" stopColor="#FF6600" />
          <stop offset="100%" stopColor="#E63900" />
        </linearGradient>
      </defs>

      {/* 1. Left Vertical Spine & Top Arch of 'D' */}
      <path
        d="M12 16C12 13.7909 13.7909 12 16 12H58C68.4934 12 77 20.5066 77 31C77 35.6146 75.3585 39.8459 72.6173 43.1436C70.7634 45.3739 67.2 46 64 46H38L28 58H16C13.7909 58 12 56.2091 12 54V16Z"
        fill="url(#docentra-primary-grad)"
      />

      {/* Inner D-cutout shadow */}
      <path
        d="M28 24H54C59.5228 24 64 28.4772 64 34C64 39.5228 59.5228 44 54 44H28V24Z"
        fill="#FFFFFF"
        fillOpacity="0.95"
      />

      {/* 2. Top-most Document Page Fold / Inner Arc (forming 3D fold) */}
      <path
        d="M28 44C38 44 68 40 76 34C73 46 54 58 36 60L28 44Z"
        fill="url(#docentra-fold-grad)"
      />

      {/* 3. Middle Document Layer (curving knowledge sheet) */}
      <path
        d="M12 62C12 60.8954 12.8954 60 14 60H34L54 57C68 55 76 49 84 41C82 56 62 67 40 70C28 71.5 18 69 12 65V62Z"
        fill="url(#docentra-layer-light)"
      />

      {/* 4. Bottom Knowledge Layer (base foundation chevron) */}
      <path
        d="M12 73C12 71.8954 12.8954 71 14 71H34L54 68C68 66 76 60 84 52C82 67 62 78 40 81C28 82.5 18 80 12 76V73Z"
        fill="url(#docentra-layer-dark)"
      />

      {/* 5. Base Bevel Shield */}
      <path
        d="M12 84C12 82.8954 12.8954 82 14 82L40 91C42 91.5 44 91.5 46 91L84 63C82 78 60 92 43 95C26 95 12 87 12 84Z"
        fill="url(#docentra-layer-dark)"
      />

      {/* Floating Vector Intelligence Pixels (Top Right) */}
      {/* Pixel 1 (Top Center-Right) */}
      <rect x="75" y="4" width="7" height="7" rx="1.5" fill="#FF8C1A" />
      {/* Pixel 2 (Far Top-Right) */}
      <rect x="88" y="12" width="6" height="6" rx="1.5" fill="#FF7000" />
      {/* Pixel 3 (Right Upper) */}
      <rect x="80" y="16" width="9" height="9" rx="2" fill="#FF5500" />
      {/* Pixel 4 (Right Lower) */}
      <rect x="80" y="30" width="9" height="9" rx="2" fill="#FF4000" />
      {/* Pixel 5 (Small Accent) */}
      <rect x="72" y="24" width="4" height="4" rx="1" fill="#FFA64D" />
    </svg>
  );
}

interface DocentraWordmarkProps {
  className?: string;
  markSize?: string;
  textSize?: string;
  showTagline?: boolean;
  taglineSize?: string;
  linkToHome?: boolean;
  ariaLabel?: string;
}

export function DocentraWordmark({
  className = '',
  markSize = 'w-7 h-7',
  textSize = 'text-lg font-bold',
  showTagline = false,
  taglineSize = 'text-xs',
  linkToHome = false,
  ariaLabel = 'Docentra Home',
}: DocentraWordmarkProps) {
  const content = (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <DocentraMark className={`${markSize} shrink-0`} ariaHidden={true} />
      <div className="flex flex-col">
        <span className={`font-heading ${textSize} tracking-tight text-foreground leading-none`}>
          Docentra
        </span>
        {showTagline && (
          <span className={`font-mono ${taglineSize} text-muted-foreground mt-1 tracking-normal leading-tight`}>
            Private Knowledge. Intelligent Answers.
          </span>
        )}
      </div>
    </div>
  );

  if (linkToHome) {
    return (
      <Link
        href="/"
        className="flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 transition-opacity hover:opacity-90"
        aria-label={ariaLabel}
      >
        {content}
      </Link>
    );
  }

  return content;
}

export default DocentraWordmark;
