# GenAI Usage Documentation — Smart Stadium & Tournament Operations Dashboard

## Overview

This document details how generative AI (OpenAI GPT models via GitHub Copilot) was used during the development of this project.

---

## Phase 1 — Project Setup & Architecture

**AI used for:**
- Generating the modular folder structure (`src/components`, `src/hooks`, `src/utils`, `src/types`, `src/context`, `src/lib`, `src/__tests__`)
- Defining TypeScript interfaces with `readonly` fields for immutability (`StadiumEvent`, `Match`, `StadiumZone`, `CrowdDensity`, `SecurityAlert`, `StaffAssignment`, `BracketMatch`, `Team`, `ScheduleSlot`, `Referee`, `AllocationResult`)
- Creating the floating navigation bar component with glassmorphism styling
- Building the reusable `GlassCard` and `StatCard` components
- Setting up the `DashboardProvider` context with typed state management

**Human decisions:**
- Chose Next.js 14 App Router over Pages Router
- Decided on Tailwind CSS + Lucide React for styling/icons
- Selected glassmorphism as the design language

---

## Phase 2 — Tournament & Logistics Features

**AI used for:**
- Building `useTournament` hook with Map-based bracket state (`Map<number, BracketMatch[]>`) for O(1) round lookups
- Building `useStadiumLogistics` hook with gate metrics, zone controls, IoT sensors, and queue rerouting logic
- Creating comprehensive mock data (`tournament-mock.ts`, `logistics-mock.ts`) with realistic data structures
- Implementing the Tournament Operations page (`/events`) with bracket view, scheduling, and referee allocation tabs
- Implementing the Smart Stadium Logistics page (`/zones`) with gate density visualization, zone controls, and sensor monitoring

**Human decisions:**
- Chose single-elimination bracket format
- Selected Map over plain object for bracket lookups (performance requirement)
- Decided on specific glassmorphism opacity values (`/10`, `border-white/20`)

---

## Phase 3 — Security & Accessibility

**AI used for:**
- Implementing input sanitization utilities (`sanitizeHtml`, `sanitizeInput`, `validateTextInput`, `sanitizeEmail`, `isSafeUrl`) with XSS pattern stripping
- Building JWT-based authentication flow (`createMockJwt`, `decodeJwt`, `login`, `logout`, `getCurrentUser`)
- Implementing role-based access control (`hasPermission`, `hasAnyPermission`, `getRolePermissions`) for Admin/Staff/Spectator roles
- Creating `AuthProvider` context, `useAuth` hook, and `ProtectedRoute` component
- Building `IncidentReportForm` with validated inputs and sanitization
- Adding WCAG 2.1 compliance: skip-link, `focus-visible` rings, ARIA attributes (`aria-label`, `aria-describedby`, `aria-invalid`, `aria-pressed`, `aria-expanded`, `aria-controls`), semantic HTML (`<section>`, `<article>`, `<nav>`, `<time>`, `<output>`), keyboard navigation
- Implementing `ErrorBoundary` class component with glassmorphic recovery UI

**Human decisions:**
- Admin role does NOT have write access to `dashboard` (read-only by design)
- Selected JWT mock implementation (no real crypto for demo)
- Chose `class` component for ErrorBoundary (React requirement, no hooks)

---

## Phase 4 — Testing & Optimization

**AI used for:**
- Configuring Jest with SWC (`@swc/jest`) for fast TypeScript + JSX transformation
- Resolving Jest 30 compatibility issues (`setupFilesAfterSetup` → removed, `ts-jest` → `@swc/jest`)
- Writing 4 test suites with 98 tests:
  - `rbac-security.test.ts` — 52 tests covering RBAC permissions, JWT lifecycle, input sanitization, URL safety
  - `use-tournament.test.ts` — 18 tests covering bracket state, match advancement, scheduling, referee allocation
  - `use-stadium-logistics.test.ts` — 17 tests covering gate metrics, zone controls, sensors, rerouting
  - `queue-rerouting.test.tsx` — 11 tests covering component rendering, interactions, accessibility
- Adding React.memo wrappers to `StatCard`, `GateDensity`, `SensorPanel`, `QueueRerouting`
- Writing inline JSDoc complexity annotations (O(n), O(1), O(m), etc.) for all hooks and components

**Human decisions:**
- Selected SWC over ts-jest for JSX transformation speed
- Decided component tests use native `.toBeTruthy()` instead of `toBeInTheDocument()` (Jest 30 compatibility)
- Confirmed `act()` warnings are non-blocking cosmetic issues

---

## Code Optimization Patterns Applied

| Pattern | Where | Reason |
|---|---|---|
| `Map<number, BracketMatch[]>` | `useTournament` bracket state | O(1) round lookup vs O(n) array scan |
| `useMemo` | Derived state (filters, computations) | Avoids recomputation on every render |
| `useCallback` | All hook action functions | Prevents child re-renders from new function references |
| `React.memo` | `StatCard`, `GateDensity`, `SensorPanel`, `QueueRerouting` | Skip re-renders when props are stable |
| `readonly` fields | All TypeScript interfaces | Enforces immutability at compile time |
| CSS-only animations | Glassmorphism effects, fade-in | Zero JS runtime overhead |
| Lazy loading | Page routes (`/events`, `/zones`, `/security`) | Reduces initial bundle size |

---

## AI Prompt Examples

**Bracket state design:**
> "Design a React hook for managing a single-elimination tournament bracket. Use Map<number, BracketMatch[]> for O(1) round lookups. Include match advancement, referee allocation with availability tracking, and schedule management."

**Security implementation:**
> "Implement input sanitization for a React form that prevents XSS. Strip on* event handlers, javascript: URIs, and dangerous HTML tags. Include email validation and safe URL checking."

**Accessibility audit:**
> "Add WCAG 2.1 compliance to a glassmorphism floating navigation component. Include skip-link, ARIA labels, keyboard navigation with Escape to close, and focus-visible rings."

---

## Summary

GenAI was used as a **pair programming assistant** throughout all four phases. The AI generated initial implementations based on detailed specifications, which were then reviewed, tested, and refined by the human developer. Key human contributions included architectural decisions (framework choice, data structure selection), security policy decisions (RBAC rules), and test validation (running tests, identifying failures, requesting fixes).

**Total AI-assisted code:** ~95% of initial implementations
**Human refinement:** Test fixes, build error resolution, accessibility improvements, performance tuning
**Test coverage:** 98 tests across 4 suites, all passing
