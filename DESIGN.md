# PROJECT 14 Design

## Product direction

PROJECT 14 uses a light editorial, Swiss-inspired visual system. The interface emphasizes typography, alignment, thin dividers, whitespace, and structured data over decorative cards or gradients.

## Core principle

Real records only. The dashboard, analytics, and report derive values from IndexedDB records. Empty databases remain empty.

## Tokens

- Background: `#F5F6F7`
- Surface: `#FFFFFF`
- Primary text: `#171C24`
- Secondary text: `#697586`
- Border: `#E3E7EC`
- Accent: `#4169E1`
- Success: `#4F8A70`
- Warning: `#B58A43`
- Danger: `#C66D6D`

## Typography

Inter provides clear hierarchy through large editorial page titles, concise labels, small uppercase eyebrows, and restrained numerical emphasis.

## Layout

Desktop uses a persistent 248px navigation rail. Tablet reduces the rail width and reorganizes content grids. Mobile replaces the rail with a functional slide-over navigation, compact forms, and intentionally stacked layouts.

## Interaction

States use thin borders and semantically restrained colors. Modals and mobile navigation avoid fixed overlap. Reduced-motion preferences disable transitions.

## Appearance

Light, Dark, and System themes use dedicated CSS tokens. System theme follows the operating system and updates when the preference changes.
