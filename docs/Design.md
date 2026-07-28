---
name: Kinetic Logic
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1b1b1b'
  surface-container: '#1f1f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353535'
  on-surface: '#e2e2e2'
  on-surface-variant: '#e4beb4'
  inverse-surface: '#e2e2e2'
  inverse-on-surface: '#303030'
  outline: '#ab8980'
  outline-variant: '#5b4039'
  surface-tint: '#ffb5a0'
  primary: '#ffb5a0'
  on-primary: '#5f1500'
  primary-container: '#ff5722'
  on-primary-container: '#541200'
  inverse-primary: '#b02f00'
  secondary: '#c6c6c7'
  on-secondary: '#2f3131'
  secondary-container: '#454747'
  on-secondary-container: '#b4b5b5'
  tertiary: '#c8c6c5'
  on-tertiary: '#313030'
  tertiary-container: '#929090'
  on-tertiary-container: '#2a2a2a'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdbd1'
  primary-fixed-dim: '#ffb5a0'
  on-primary-fixed: '#3b0900'
  on-primary-fixed-variant: '#862200'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c7'
  on-secondary-fixed: '#1a1c1c'
  on-secondary-fixed-variant: '#454747'
  tertiary-fixed: '#e5e2e1'
  tertiary-fixed-dim: '#c8c6c5'
  on-tertiary-fixed: '#1c1b1b'
  on-tertiary-fixed-variant: '#474746'
  background: '#131313'
  on-background: '#e2e2e2'
  surface-variant: '#353535'
typography:
  headline-xl:
    fontFamily: Space Grotesk
    fontSize: 64px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 40px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
spacing:
  base: 8px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
  container-max: 1440px
---

## Brand & Style

This design system is built for high-performance AI environments where speed and technical precision are paramount. The brand personality is aggressive, confident, and engineered. It avoids the soft, "friendly" tropes of consumer AI in favor of a **High-Contrast / Bold** aesthetic that feels like a professional terminal fused with a modern editorial layout.

The target audience consists of developers and data engineers who value clarity and efficiency. The UI should evoke a sense of "active intelligence"—the feeling that the RAG pipeline is working at peak velocity. The style utilizes deep blacks for grounding, stark white for readability, and a singular "ignition" orange to guide the eye toward primary intents and system status.

## Colors

The palette is strictly limited to ensure maximum visual impact and functional clarity. 

- **Primary (#FF5722):** Used exclusively for primary actions, active states, and critical highlights. It represents energy and the "output" of the AI.
- **Neutral/Background (#000000):** The foundational surface. Pure black is used to create an infinite depth, allowing the orange and white elements to pop without distraction.
- **Secondary (#FFFFFF):** Reserved for primary typography and high-priority UI elements like cards or modal headers.
- **Tertiary (#1A1A1A):** Used for subtle layering, such as input fields, code blocks, and container borders to prevent the UI from feeling "flat" while maintaining the dark aesthetic.

## Typography

Typography follows a hierarchy of "Engineered Expression." 

1.  **Headlines:** Use **Space Grotesk** to provide a futuristic, geometric feel. Large scales should have tight tracking to feel cohesive and impactful.
2.  **Body:** **Geist** is used for all long-form content and UI descriptions. It provides the technical legibility of a sans-serif with a modern, minimal character.
3.  **Labels & Metadata:** **JetBrains Mono** is employed for data points, status labels, and code snippets to reinforce the technical nature of the RAG product. 

All text should default to white (#FFFFFF) for high contrast, with secondary information using a 60% opacity white.

## Layout & Spacing

The layout is governed by a **Fixed Grid** system that emphasizes structural integrity and vertical rhythm.

- **Desktop:** A 12-column grid with 24px gutters. Use wide 48px margins to create a "letterboxed" feel that focuses the user on the central data stream.
- **Mobile:** A 4-column grid with 16px margins.
- **Rhythm:** All spacing (padding, margins, gap) must be multiples of 8px. This creates a predictable, "snapped" feel common in technical tools.

Content should be grouped into rigid modules. Use whitespace as a separator rather than decorative lines wherever possible to maintain the minimalist, high-energy vibe.

## Elevation & Depth

This design system rejects traditional shadows and soft gradients. Depth is achieved through **Tonal Layers** and **Bold Borders**.

- **Level 0 (Base):** Pure Black (#000000).
- **Level 1 (Cards/Inputs):** Dark Grey (#1A1A1A).
- **Level 2 (Modals/Popovers):** Dark Grey (#262626) with a 1px solid border in Secondary White at 20% opacity.

Instead of shadows, use 1px or 2px solid borders to define edges. For high-priority elements like an active chat response or a selected data source, use a 2px "Glow" effect—not a soft shadow, but a sharp, high-opacity stroke in Primary Orange.

## Shapes

The shape language is **Sharp (0)**. To convey a sense of "engineered" precision, all corners—buttons, cards, inputs, and tabs—are strictly 90-degree angles. 

The lack of border-radius removes the "softness" found in typical consumer apps and aligns the design system with terminal interfaces and professional CAD software. The only exception to this rule is circular avatars or status indicators (dots).

## Components

- **Buttons:** 
    - *Primary:* Solid Primary Orange (#FF5722) with Black text. No radius.
    - *Secondary:* Transparent background with a 1px White border. White text.
- **Input Fields:** 1px border (#1A1A1A) with JetBrains Mono for placeholder text. Upon focus, the border snaps to Primary Orange.
- **Chips:** Small, rectangular tags using JetBrains Mono. Use Primary Orange background with Black text for "active" tags, and Tertiary Grey for "inactive" tags.
- **Cards:** No shadow. 1px solid border in White (10% opacity). Headlines inside cards should be Space Grotesk.
- **Status Indicators:** A simple 8px square or circle. Use Primary Orange for "Active/Processing," White for "Ready," and a dimmed Grey for "Idle."
- **Data Tables:** High density. Use 1px White horizontal lines (10% opacity) to separate rows. No vertical lines. Header cells use JetBrains Mono in all-caps.