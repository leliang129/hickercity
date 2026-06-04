# Docusaurus Homepage Migration Design

## Goal

Replace the current Astro-based homepage at `/` with a Docusaurus implementation that reproduces the existing homepage's visual structure and front-end interactions as closely as possible, while limiting phase one scope to the homepage only.

## Scope

### In Scope

- Migrate the current Astro homepage defined in `src/pages/index.astro` to a Docusaurus-compatible homepage implementation.
- Preserve the homepage information architecture and section ordering:
  - top header
  - hero section
  - tech strip
  - hot articles panel
  - latest articles panel
  - recent updates panel
  - about panel
  - value strip
- Preserve current homepage copy, labels, links, and section counts using static data.
- Recreate existing front-end interactions on the homepage:
  - navigation link hover states
  - card hover states
  - button transitions
  - homepage entrance animations
  - search trigger and dialog shell
  - theme toggle behavior
- Use Docusaurus-supported React/TSX implementation patterns for the new homepage.

### Out of Scope

- Migrating Astro documentation pages into Docusaurus docs in phase one.
- Rebuilding the docs sidebar, docs header, docs pagination, or docs theming.
- Implementing real search indexing or backend search behavior.
- Replacing static homepage data with generated content from docs metadata.
- Refactoring content structure beyond what is required to support the homepage translation.

## Constraints

- The migration target is the homepage route `/` only.
- The first phase must use static homepage data, even for stats, hot articles, latest articles, and recent updates.
- The search experience only needs visual and interaction parity on the front end. Real search results can be added later.
- The implementation should translate the Astro homepage into Docusaurus-compatible code rather than redesign the page.
- The Docusaurus homepage should rely on Docusaurus-native layout and color mode facilities where appropriate.

## Recommended Approach

Use a minimal-intrusion migration strategy:

- Stand up Docusaurus as the site framework.
- Implement a custom homepage route in Docusaurus for `/`.
- Rebuild the Astro homepage as React components with static data.
- Leave docs-page migration and broader theming for a later phase.

This approach minimizes risk, keeps phase one aligned with the user's stated scope, and avoids coupling homepage parity work to a larger docs migration.

## Architecture

### Page Composition

The homepage will be implemented as a Docusaurus page component backed by smaller React components. The page should preserve the current Astro homepage's DOM structure and CSS class semantics as much as practical to reduce visual drift.

Recommended composition:

- `src/pages/index.tsx`
  - Defines the homepage route.
  - Wraps the page in Docusaurus layout primitives.
  - Sets homepage title and description metadata.
- `src/components/home/HomePage.tsx`
  - Composes all homepage sections.
- `src/components/home/HomeHeader.tsx`
  - Renders brand, navigation, search trigger, theme toggle, and avatar link.
- `src/components/home/HomeSearchDialog.tsx`
  - Implements the visual search shell and local open/close state.
- `src/components/home/Icon.tsx`
  - Provides the icon mapping currently used by the Astro homepage.
- `src/components/home/sections/*`
  - Section-level components for hero, tech strip, panels, and value strip.
- `src/data/homepage.ts`
  - Holds all static homepage data currently embedded in `index.astro`.
- `src/css/home.css`
  - Contains homepage-specific styling migrated from Astro CSS.
- `src/css/custom.css`
  - Contains Docusaurus global overrides and shared variables only where required.

### Data Flow

All homepage content will be provided by a single static data module in phase one.

Flow:

1. `src/data/homepage.ts` exports the arrays and page text currently defined inline in `index.astro`.
2. Section components receive only the data they need through props.
3. The page layer is responsible for assembly, not data transformation.

This preserves current content exactly and makes later migration to generated content simpler without complicating phase one.

### Styling Strategy

The migration should preserve visual parity by keeping current class naming and CSS structure close to the Astro implementation.

Rules:

- Move homepage CSS into Docusaurus-managed stylesheets with minimal selector churn.
- Use CSS variables for homepage tokens and any color-mode-dependent values.
- Keep homepage styling isolated from docs styling wherever possible.
- Only add Docusaurus global overrides where default theme rules conflict with homepage parity.

### Theme Toggle

The current Astro homepage uses a custom script to manage theme state. In Docusaurus, theme switching should be reimplemented using Docusaurus color mode APIs instead of carrying over the raw script.

Requirements:

- Keep the homepage toggle visually aligned with the current button design.
- Use Docusaurus-native color mode state for actual switching.
- Ensure the homepage layout remains stable in both light and dark modes.

### Search Shell

The homepage search control should preserve current visual behavior without implementing real search.

Phase one behavior:

- Clicking the search trigger opens a dialog or modal-like shell.
- The input is focusable and visually present.
- The dialog can be closed by explicit close action.
- Shortcut messaging can be displayed to match current UI expectations.
- Search results do not need to be backed by real indexing.

The implementation should avoid implying real search support if no actual search is wired in.

## Component Boundaries

### Header

Responsibilities:

- brand rendering
- primary navigation links
- search trigger shell
- theme toggle shell
- avatar/profile link

Non-responsibilities:

- docs navigation integration
- real global search

### Hero Section

Responsibilities:

- hero headline and description
- CTA buttons
- stat cards
- decorative hero scene and SVG/wireframe elements

### Tech Strip

Responsibilities:

- icon-based technology link strip
- "more" entry

### Content Panels

Responsibilities:

- hot articles panel
- latest articles panel
- recent updates panel
- about panel

Each panel should be isolated enough to preserve layout and styling independently.

### Value Strip

Responsibilities:

- value icon tiles
- final trust/value messaging row

## Responsiveness

The Docusaurus homepage must preserve usable layouts on both desktop and mobile.

Minimum expectations:

- desktop layout should match the current homepage's visual grouping and spacing
- content grid should collapse predictably on smaller screens
- header controls should remain operable on smaller widths
- decorative elements must not break layout or overlap primary content in unusable ways

Responsive behavior should match the current Astro homepage as closely as practical, not follow Docusaurus defaults if those differ visually.

## Error Handling

Phase one has limited runtime complexity because homepage data is static, but some safeguards are still required.

Requirements:

- Missing optional data should fail gracefully without breaking layout.
- External icon/image references in the tech strip should not collapse the page if an asset fails to load.
- Search shell interaction should degrade cleanly if JavaScript behavior is temporarily unavailable.

## Testing Strategy

### Functional Verification

- Verify Docusaurus dev server starts successfully.
- Verify `/` renders the custom homepage rather than a default starter page.
- Verify header links, CTA links, and panel links resolve to their intended targets.
- Verify search trigger opens and closes the visual shell.
- Verify theme toggle changes color mode without layout breakage.

### Visual Verification

- Compare the Docusaurus homepage against the current Astro homepage section by section.
- Check typography, spacing, border radius, shadows, gradients, and panel hierarchy.
- Verify hover states and entry motion on key interactive elements.
- Verify desktop and mobile layouts in-browser.

### Regression Focus

- Docusaurus default styles overriding homepage selectors
- homepage dark-mode regressions
- spacing drift caused by layout wrapper differences
- broken static asset paths after migration

## Acceptance Criteria

The phase one migration is complete when all of the following are true:

- Visiting `/` in the Docusaurus app renders the translated homepage.
- The homepage includes the same major sections and ordering as the current Astro homepage.
- Homepage copy, visible counts, card totals, and link destinations match the current static homepage content.
- The search input area matches current front-end behavior expectations without requiring real search.
- Theme switching works through Docusaurus color mode and does not visibly break the homepage.
- The page is usable on desktop and mobile with no major layout collapse.

## Risks

- Docusaurus default theme styles may conflict with homepage selectors and require targeted overrides.
- The Astro homepage currently depends on raw HTML structure and CSS assumptions that may not map one-to-one unless component markup is kept very close.
- The decorative hero scene may be the most sensitive part of the visual translation because small DOM or CSS differences can visibly change composition.
- If the migration attempts to solve docs-page parity at the same time, scope will expand and homepage parity will slow down.

## Deferred Follow-Up

These are intentionally deferred beyond phase one:

- wiring real search
- replacing static homepage data with generated docs metadata
- migrating docs content and sidebars into Docusaurus
- unifying homepage and docs-page chrome beyond what phase one needs

## Open Implementation Note

The repository currently does not appear to be an initialized Git repository in this workspace snapshot. The spec can still be written locally, but committing it is not possible unless Git metadata is restored or the project is opened from a Git working tree.
