# Frontend Design System Plan

## Goal

Restructure the frontend so it uses:

- atomic design principles
- a centralized CSS system
- a consistent animation system
- reusable layout and interaction patterns
- predictable theming and tokens

This is a planning document only.

## Problems In The Current Frontend

From the current structure, the frontend already has many UI files under `src/app/components/ui`, but it is not yet clearly organized as a full design system.

Risks in the current shape:

- feature screens directly own too much presentation logic
- UI patterns may drift between customer and owner flows
- styling can become inconsistent across files
- motion can become ad hoc
- tokens and spacing rules are not yet enforced as a single system

## Design Goals

The frontend system should make it easy to:

- build new screens quickly
- keep visual consistency
- change theme values centrally
- animate consistently
- keep business logic separate from visual primitives
- support future web and mobile parity

## Recommended Architecture

Use a layered frontend structure built around atomic design.

### Layer 1: Design tokens

This is the system foundation.

Own all centralized values here:

- colors
- spacing
- typography
- radii
- shadows
- z-index scale
- breakpoints
- motion durations
- easing curves

These should live in a single token source and flow into CSS variables.

Recommended first-pass location:

- `src/styles/theme.css`
- `src/styles/index.css`
- `src/styles/tailwind.css`

If the current files are fragmented, consolidate ownership so one file clearly defines tokens and the others only compose them.

### Layer 2: Atoms

Atoms are the smallest reusable UI building blocks.

Examples:

- `Button`
- `Input`
- `Label`
- `Badge`
- `Avatar`
- `IconButton`
- `Spinner`
- `Text`
- `Heading`
- `Surface`

Rules:

- atoms should not know product-specific business concepts
- atoms should take variants, not hardcoded screen styles
- atoms should be driven by tokens only

### Layer 3: Molecules

Molecules combine atoms into common patterns.

Examples:

- `SearchField`
- `PhoneNumberField`
- `PriceTag`
- `RatingSummary`
- `SectionHeader`
- `DateChip`
- `TimeSlotButton`
- `EmptyState`
- `StatCard`
- `FormField`

Rules:

- molecules may know interaction patterns
- molecules still should not own page-level layout

### Layer 4: Organisms

Organisms are larger feature-capable sections.

Examples:

- `SalonCard`
- `SalonHero`
- `BookingSummaryCard`
- `AppointmentList`
- `OwnerDashboardStats`
- `BottomNavigation`
- `AvailabilityEditor`
- `ServiceListEditor`

Rules:

- organisms can be domain-aware
- organisms can compose multiple molecules and atoms
- organisms should remain reusable across screens

### Layer 5: Templates

Templates define page structure without final content specifics.

Examples:

- `CustomerHomeTemplate`
- `SalonDetailTemplate`
- `BookingFlowTemplate`
- `OwnerDashboardTemplate`
- `OnboardingTemplate`

Rules:

- templates define spacing and structural regions
- templates should be content-agnostic where possible

### Layer 6: Pages

Pages bind templates and organisms to route-specific data and state.

Examples:

- `CustomerHomePage`
- `SalonDetailPage`
- `BookingFlowPage`
- `OwnerDashboardPage`

Rules:

- page files own data fetching and route logic
- pages should not define low-level visual styles inline unless truly exceptional

## Proposed Folder Structure

Recommended target shape:

```text
src/
  app/
    routes/
    providers/
    pages/
  components/
    atoms/
    molecules/
    organisms/
    templates/
  features/
    auth/
    salons/
    bookings/
    owner/
  lib/
    utils/
    cn.ts
  styles/
    tokens.css
    theme.css
    motion.css
    globals.css
```

If a full move is too disruptive, keep the current `src/app/components` tree temporarily but classify components by role and migrate gradually.

## CSS System Plan

### Goal

Make styling centralized, token-driven, and predictable.

### Recommended approach

Use CSS variables as the source of truth for design tokens, with Tailwind or utility classes consuming those variables where useful.

The system should have:

1. token definitions
2. semantic theme variables
3. global element defaults
4. component-level variant patterns
5. motion tokens

### CSS layers to define

#### 1. Tokens

Raw values:

- color scales
- spacing scale
- font sizes
- line heights
- radii
- shadows
- durations
- easing curves

#### 2. Semantic variables

Meaning-based variables:

- `--color-bg`
- `--color-surface`
- `--color-surface-elevated`
- `--color-text`
- `--color-text-muted`
- `--color-border`
- `--color-primary`
- `--color-success`
- `--color-warning`
- `--color-danger`

These should be the values components consume.

#### 3. Global primitives

Standardize:

- body background
- text color
- link style
- focus ring
- scrollbars if customized
- selection color

#### 4. Component styling conventions

Components should use:

- token-backed utility classes
- variant props
- minimal one-off inline style usage

Avoid:

- hardcoded colors scattered through screens
- arbitrary spacing values per screen
- duplicated class strings for repeated UI patterns

## Typography Plan

Define a clear typography scale and use semantic text primitives.

Recommended semantic roles:

- display
- page title
- section title
- card title
- body
- caption
- overline
- label

Typography should be driven from centralized tokens instead of ad hoc class names.

## Spacing And Layout Plan

Create a standard spacing scale and reuse it consistently.

Define:

- page gutter
- section gap
- card padding
- form field gap
- stack spacing
- grid spacing

Also define layout primitives such as:

- `PageShell`
- `Section`
- `Stack`
- `Cluster`
- `Grid`
- `Container`

These prevent each screen from inventing its own layout rules.

## Animation System Plan

### Goal

Make animation intentional and reusable instead of screen-specific improvisation.

### Principles

- animations should communicate state change
- timings should come from tokens
- motion should reinforce hierarchy and transitions
- reduced-motion users must be respected

### Motion token categories

Define tokens for:

- fast duration
- normal duration
- slow duration
- standard easing
- enter easing
- exit easing
- emphasis easing

### Standard animation patterns

Create a small system of reusable motion patterns:

- fade in
- fade up
- scale in
- stagger reveal
- slide in panel
- modal enter/exit
- skeleton to content transition
- button press feedback
- page transition

### Motion utility layer

Decide one consistent implementation approach:

Option A:

- CSS animations/transitions for simple interactions
- motion library only for complex choreography

Option B:

- use one motion library consistently for most animated UI

Given the existing dependency on `motion`, the pragmatic plan is:

- use CSS transitions for simple hover/focus/press states
- use the motion library for page transitions, overlays, and staged reveals

### Reduced motion policy

Every major animation should have a reduced-motion fallback:

- disable non-essential movement
- preserve opacity/state-change cues
- keep interactions accessible

## Component Governance Plan

### Variant strategy

Each reusable component should define clear variants.

Examples:

- button: `primary`, `secondary`, `ghost`, `danger`
- card: `default`, `interactive`, `elevated`
- input: `default`, `error`, `success`

Avoid creating new components when a variant solves the problem.

### Component acceptance rule

Before adding a new component, check:

1. is this an atom, molecule, organism, template, or page concern
2. can an existing component variant cover it
3. does it use centralized tokens
4. does it fit the animation and accessibility rules

## Accessibility Plan

The design system must include accessibility by default.

Requirements:

- visible focus states
- sufficient contrast
- keyboard navigability
- semantic headings
- labels for inputs
- reduced-motion support
- screen-reader-safe loading and error states

Accessibility should be baked into atoms first, not patched later at the page level.

## State Styling Plan

Standardize visual treatment for:

- loading
- empty
- error
- success
- disabled
- selected
- active

Create reusable patterns for:

- skeletons
- inline validation
- banners/toasts
- empty states
- retry blocks

## Design System Deliverables

During implementation, create or refactor toward:

- centralized token files
- semantic CSS variables
- layout primitives
- typography primitives
- atom/molecule/organism structure
- motion utility layer
- component usage conventions
- accessibility rules

## Rollout Plan

### Phase 1: Audit and classify

1. inventory all existing UI components
2. classify them into atoms, molecules, organisms, templates, or pages
3. identify duplicates and inconsistent variants
4. identify hardcoded style values to centralize

### Phase 2: Tokens and CSS foundation

1. define token inventory
2. consolidate CSS variable ownership
3. create semantic theme variables
4. standardize global styles

### Phase 3: Primitive components

1. normalize button/input/card/text primitives
2. add variant patterns
3. standardize layout primitives
4. remove repeated one-off styling from screens

### Phase 4: Motion system

1. define motion tokens
2. create reusable motion helpers
3. add page/sheet/modal transition standards
4. add reduced-motion handling

### Phase 5: Feature migration

1. migrate onboarding screens
2. migrate customer flows
3. migrate owner flows
4. remove mock-era styling drift and duplicated patterns

### Phase 6: Documentation

Create markdown documentation for:

- component taxonomy
- token definitions
- animation rules
- variant rules
- page composition rules

## Suggested Documentation Files For The Future

- `docs/design-system/component-taxonomy.md`
- `docs/design-system/tokens.md`
- `docs/design-system/motion-system.md`
- `docs/design-system/layout-primitives.md`
- `docs/design-system/component-guidelines.md`

## Success Criteria

- low-level visual decisions are centralized
- feature pages stop hardcoding visual rules
- components fit cleanly into atomic design layers
- customer and owner surfaces share the same visual language
- motion feels consistent across the app
- theme changes can be made centrally
- new screens can be built from reusable primitives instead of one-off styling
