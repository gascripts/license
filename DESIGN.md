---
name: Neon Boba POS
description: High-speed drink POS design system for modern tea and coffee shops
colors:
  primary: "#F59E0B"
  primary-hover: "#D97706"
  accent-coral: "#F43F5E"
  accent-violet: "#8B5CF6"
  accent-matcha: "#10B981"
  accent-cyan: "#06B6D4"
  neutral-bg: "#0B0D13"
  neutral-surface: "#131722"
  neutral-card: "#161B28"
  neutral-card-hover: "#1D2334"
  neutral-border: "#242B3D"
  text-primary: "#F3F4F6"
  text-secondary: "#9CA3AF"
typography:
  display:
    fontFamily: "'Space Grotesk', 'Prompt', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "'Prompt', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontSize: "0.75rem"
  micro:
    fontSize: "11px"
  caption:
    fontSize: "10px"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "20px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral-bg}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-checkout:
    backgroundColor: "{colors.accent-matcha}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "16px 24px"
  card-drink:
    backgroundColor: "{colors.neutral-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "14px"
---

# Design System: Neon Boba POS

## Overview

**Creative North Star: "Street Market Neon Boba Terminal"**

Neon Boba POS is built for high-velocity drink counter operations in youth-centric tea, boba, and specialty coffee shops. The system pairs an ultra-deep midnight slate canvas (`#0B0D13`, `#131722`) with electric, luminous beverage accents (Boba Amber `#F59E0B`, Neon Coral `#F43F5E`, Taro Violet `#8B5CF6`, Matcha Bright `#10B981`, and Cyber Cyan `#06B6D4`). 

The interface completely removes cashier visual fatigue under intense counter lighting while making drink customization (sweetness percentages, ice volume, toppings) intuitive in one touch.

**Key Characteristics:**
- **Zero-Fatigue Midnight Canvas:** Deep slate background with crisp, purposeful color hits.
- **Instant Tactile Customization:** Liquid percentage gauges and tangible modifier chips with audio tap feedback.
- **Tabular Numeric Precision:** All price tags, change amounts, and quantities are set in tabular figures (`tnum`, `lnum`) for zero visual jitter.
- **Touch-First Ergonomics:** Minimum interactive target is 44px with a subtle `active-press` scale transition.

## Colors

A focused, high-contrast palette where color represents beverage taxonomy, status, and physical drink materials.

### Primary
- **Boba Amber** (`#F59E0B`): Primary action color, brand signature, Milk Tea category badge, and selected state rings.

### Secondary
- **Matcha Bright** (`#10B981`): Checkout CTA, financial success states, cash calculation, and green tea indicators.
- **Neon Coral** (`#F43F5E`): Fruit teas, strawberry specialties, and high-priority visual badges.
- **Taro Violet** (`#8B5CF6`): Signature milk drinks, loyalty phone indicators, and topping selection pills.
- **Cyber Cyan** (`#06B6D4`): Sparkling sodas, PromptPay badges, and ice level indicators.

### Neutral
- **Midnight Main** (`#0B0D13`): App root canvas and viewport ground.
- **Slate Surface** (`#131722`): Header bar, category rails, and checkout drawer shells.
- **Card Background** (`#161B28`): Rest state for drink cards and modal content boxes.
- **Card Hover** (`#1D2334`): Hover state for interactive cards and list rows.
- **Subtle Border** (`#242B3D`): Structural dividers, input frames, and card borders.
- **Text Primary** (`#F3F4F6`): Main drink titles, prices, and header text.
- **Text Secondary** (`#9CA3AF`): English labels, category counts, and metadata.

### Named Rules
**The Functional Accent Rule.** Colors never serve as arbitrary decoration or text gradients; every saturated hue corresponds to a category, a live modifier, or a transactional status.

## Typography

**Display Font:** 'Space Grotesk' / 'Prompt' (fallback: -apple-system, sans-serif)  
**Body Font:** 'Prompt' (fallback: sans-serif)  
**Numeric Voice:** 'Prompt' with `font-variant-numeric: tabular-nums lining-nums;`

**Character:** Energetic, clean geometric proportions with exceptional Thai and Latin legibility in fast-paced retail environments.

### Hierarchy
- **Display** (Bold 700, 1.25rem - 1.5rem, line-height 1.2): Brand header, modal titles, and receipt total.
- **Headline** (SemiBold 600, 1.125rem, line-height 1.3): Category tabs, checkout modal headers.
- **Title** (Bold 700, 0.875rem - 1rem, line-height 1.4): Drink card titles, cart item names.
- **Body** (Regular 400, 0.875rem, line-height 1.5): Descriptive notes, instructions, item details.
- **Label** (Medium 500, 0.75rem / 12px, tracking wide): Standard modifier pills, badge labels, metadata.
- **Caption & Micro** (Medium 500 - Bold 700, 10px - 11px): Status indicators, small tag badges, queue numbers, and micro-timestamps.

### Named Rules
**The Tabular Money Rule.** All currency and unit amounts must enforce tabular numbers so that price columns and running totals never shift horizontally.

## Layout

Split-screen terminal optimized for 1440x900 desktop screens and touch tablets (iPad / Android POS):
- **Left Workspace (65%):** Category quick-scroll bar + 4-column responsive drink catalog grid.
- **Right Ticket Rail (35%):** Fixed 380-420px live order ticket with real-time modifier list and sticky bottom checkout CTA.
- **Modal Overlays:** Centered HUD dialogs with dark backdrop blur (`backdrop-blur-sm`) for focused modifier selection and payment completion.

## Elevation & Depth

Depth is established primarily through tonal layering (darkest canvas `#0B0D13` → elevated surface `#131722` → card `#161B28`) rather than heavy drop shadows. Interactive cards utilize soft offset ambient shadows (`box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3)`) and subtle amber glow on hover (`hover:shadow-[#F59E0B]/5`).

### Named Rules
**The No-Halo Rule.** Colored glow is restricted to subtle border highlights (`border-[#F59E0B]/60`); heavy zero-offset colored halos are prohibited.

## Shapes

- **Radius Scale:**
  - `rounded-lg` (8px): Inputs, internal button controllers, quantity spinners.
  - `rounded-xl` (12px): Standard buttons, modal option tiles, category tabs.
  - `rounded-2xl` (16px): Drink catalog cards, modal containers.
  - `rounded-full` (9999px): Status badges, counter pills, category counts.
- **Border Treatment:** 1px consistent stroke (`border-[#242B3D]`) defining all interactive bounds.

## Components

### Buttons
- **Shape:** `rounded-xl` (12px)
- **Primary / Action:** Background `{colors.primary}`, text `{colors.neutral-bg}`, padding 12px 24px, hover `{colors.primary-hover}`.
- **Checkout CTA:** Background `{colors.accent-matcha}`, text `#FFFFFF`, padding 16px 24px with box shadow.
- **Tactile Behavior:** `.active-press` micro-scale (`scale(0.97)`) on press with Web Audio synthesizer feedback.

### Drink Cards
- **Shape:** `rounded-2xl` (16px), background `{colors.neutral-card}`, border `{colors.neutral-border}`.
- **Hover:** Background `{colors.neutral-card-hover}`, border `#F59E0B`/60.
- **Illustration:** Dynamic layered SVG Drink Cup showing real beverage color, ice, and boba pearls.

### Modifier Chips
- **Sweetness & Ice:** Grid tiles with active ring indicator (`ring-1 ring-[#F59E0B]` or `ring-1 ring-[#06B6D4]`).
- **Toppings:** Multi-select check cards with price add-on label (`+10฿`, `+15฿`).

## Do's and Don'ts

### Do:
- **Do** use tabular lining figures for all financial calculations, prices, and quantities.
- **Do** preserve 44px minimum touch targets for cashier touch reliability.
- **Do** provide immediate tactile visual and audio feedback on every button tap.
- **Do** keep drink customization details (sweetness, ice, toppings) clearly legible in the order cart so baristas make zero mistakes.

### Don't:
- **Don't** use text gradients, decorative glass overlays, or unreadable thin fonts.
- **Don't** use emoji as an icon system; use consistent Lucide SVG stroke icons.
- **Don't** place kickers or eyebrow subtitles above headings.
- **Don't** use generic gray backgrounds; maintain the deep midnight palette for proper contrast.
