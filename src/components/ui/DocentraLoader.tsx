'use client';

import React from 'react';

interface DocentraLoaderProps {
  /** Compact mode hides tagline and shrinks layout — suitable for inline hydration gates */
  compact?: boolean;
  /** Accessible status text announced to screen readers */
  statusText?: string;
}

/**
 * Branded full-page or compact loader for Docentra.
 *
 * Animation concept: stacked document layers settle sequentially,
 * vector pixels pulse softly, then the wordmark and tagline fade in.
 *
 * Entirely CSS-driven. No external animation libraries.
 * Respects `prefers-reduced-motion: reduce` via the global CSS rule
 * which collapses all animation durations — the component renders
 * statically in that case (no JS motion check needed).
 */
export default function DocentraLoader({
  compact = false,
  statusText = 'Loading…',
}: DocentraLoaderProps) {
  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center gap-4"
      >
        {/* Static brand mark at compact size */}
        <div className="docentra-loader-mark w-10 h-10 animate-in fade-in duration-300">
          <LoaderMark />
        </div>
        <span className="font-heading font-bold text-base tracking-tight text-foreground animate-in fade-in duration-500">
          Docentra
        </span>
        <span className="sr-only">{statusText}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-background flex flex-col items-center justify-center p-4 select-none"
    >
      <div className="flex flex-col items-center gap-5 max-w-xs w-full">
        {/* Animated Brand Mark */}
        <div className="docentra-loader-mark w-16 h-16 sm:w-20 sm:h-20">
          <LoaderMark />
        </div>

        {/* Wordmark */}
        <h1
          className="font-heading font-bold text-2xl sm:text-3xl tracking-tight text-foreground docentra-loader-wordmark"
          aria-hidden="true"
        >
          Docentra
        </h1>

        {/* Tagline */}
        <p
          className="font-mono text-xs sm:text-sm text-muted-foreground tracking-wide docentra-loader-tagline text-center"
          aria-hidden="true"
        >
          Private Knowledge. Intelligent Answers.
        </p>

        {/* Slim progress track */}
        <div
          className="w-32 h-px bg-border/40 rounded-full overflow-hidden mt-2 docentra-loader-tagline"
          aria-hidden="true"
        >
          <div className="h-full bg-primary/60 rounded-full docentra-loader-progress" />
        </div>

        {/* SR-only text */}
        <span className="sr-only">{statusText}</span>
      </div>
    </div>
  );
}

/**
 * The SVG mark with CSS animation classes on each layer group.
 * Layers stagger in via `docentra-layer-*` keyframes defined in globals.css.
 */
function LoaderMark() {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dl-primary" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF7A00" />
          <stop offset="50%" stopColor="#FF5500" />
          <stop offset="100%" stopColor="#D93800" />
        </linearGradient>
        <linearGradient id="dl-fold" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FFA133" />
          <stop offset="40%" stopColor="#FF6B00" />
          <stop offset="100%" stopColor="#C42B00" />
        </linearGradient>
        <linearGradient id="dl-dark" x1="0%" y1="0%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FF5500" />
          <stop offset="100%" stopColor="#B32400" />
        </linearGradient>
        <linearGradient id="dl-light" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFA64D" />
          <stop offset="60%" stopColor="#FF6600" />
          <stop offset="100%" stopColor="#E63900" />
        </linearGradient>
      </defs>

      {/* Layer 1: Main D shape — enters first */}
      <g className="docentra-layer-1">
        <path
          d="M12 16C12 13.7909 13.7909 12 16 12H58C68.4934 12 77 20.5066 77 31C77 35.6146 75.3585 39.8459 72.6173 43.1436C70.7634 45.3739 67.2 46 64 46H38L28 58H16C13.7909 58 12 56.2091 12 54V16Z"
          fill="url(#dl-primary)"
        />
        <path
          d="M28 24H54C59.5228 24 64 28.4772 64 34C64 39.5228 59.5228 44 54 44H28V24Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
      </g>

      {/* Layer 2: Fold — enters second */}
      <path
        className="docentra-layer-2"
        d="M28 44C38 44 68 40 76 34C73 46 54 58 36 60L28 44Z"
        fill="url(#dl-fold)"
      />

      {/* Layer 3: Middle knowledge sheet — enters third */}
      <path
        className="docentra-layer-3"
        d="M12 62C12 60.8954 12.8954 60 14 60H34L54 57C68 55 76 49 84 41C82 56 62 67 40 70C28 71.5 18 69 12 65V62Z"
        fill="url(#dl-light)"
      />

      {/* Layer 4: Bottom layer — enters fourth */}
      <path
        className="docentra-layer-4"
        d="M12 73C12 71.8954 12.8954 71 14 71H34L54 68C68 66 76 60 84 52C82 67 62 78 40 81C28 82.5 18 80 12 76V73Z"
        fill="url(#dl-dark)"
      />

      {/* Layer 5: Base bevel */}
      <path
        className="docentra-layer-5"
        d="M12 84C12 82.8954 12.8954 82 14 82L40 91C42 91.5 44 91.5 46 91L84 63C82 78 60 92 43 95C26 95 12 87 12 84Z"
        fill="url(#dl-dark)"
      />

      {/* Vector pixels — soft pulse */}
      <g className="docentra-layer-pixels">
        <rect x="75" y="4" width="7" height="7" rx="1.5" fill="#FF8C1A" />
        <rect x="88" y="12" width="6" height="6" rx="1.5" fill="#FF7000" />
        <rect x="80" y="16" width="9" height="9" rx="2" fill="#FF5500" />
        <rect x="80" y="30" width="9" height="9" rx="2" fill="#FF4000" />
        <rect x="72" y="24" width="4" height="4" rx="1" fill="#FFA64D" />
      </g>
    </svg>
  );
}
