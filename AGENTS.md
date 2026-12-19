# CrewUp
MERN app in JavaScript. /client = React + Vite + Tailwind. /server = Express + Mongoose.

## Roles
organizer, volunteer (chosen at registration; volunteers confirm they are 18+)

## Models
- User: name, email (unique), passwordHash, role, trustScore (default 70)
- Event: organizerId (User reference; no organization-name field/model currently exists), title, description, city, venue, date, roleName, headcount, filledCount, pay, perks
- Application: eventId, volunteerId, status (applied|accepted|rejected|attended|noShow), checkInCode, checkedInAt. Unique on eventId + volunteerId
- ScoreEvent: volunteerId, applicationId (unique), delta, reason

## API (prefix /api)
- POST /auth/register, /auth/login, /auth/logout; GET /auth/me
- GET /events, GET /events/:id return `organizer: { id, displayName, photo }` when the referenced user exists; missing organizer data is nullable. POST, PATCH /events (owning organizer)
- POST /events/:id/apply (volunteer)
- GET /events/:id/applications (owning organizer)
- PATCH /applications/:id (accept or reject, owning organizer)
- POST /events/:id/checkin {code}; POST /applications/:id/no-show
- GET /me/applications includes event details and the same allowlisted public organizer object; GET /me/score

## Rules
- JWT in an httpOnly, sameSite=lax cookie
- Validate every input with Zod; one central error handler
- Never let filledCount exceed headcount
- Attended: +3. No-show: -20. Keep score between 0 and 100
- Never score the same application twice
- Never return passwordHash

## Way of working
Plan first. One small feature at a time. No new libraries without asking. Write tests for each API.

## UI SYSTEM: HeroUI v3 (this section replaces the earlier "UI rules" section; delete that one)

Goal: a professional, responsive, accessible, dark-mode-ready interface for CrewUp, built only with HeroUI v3. Do not use shadcn/ui or any other component library. Remove shadcn components, `components.json` and unused shadcn dependencies if they exist. HeroUI is explicitly approved; every other new library still needs approval.

### 0. Ground rules
- JavaScript (JSX), not TypeScript. Mobile-first: design at 360px, then enhance at 768px and 1280px.
- Change only UI. Do not change API behavior, routes or data models unless a task below says "[needs API]".
- Never invent facts: no fake user counts, ratings, testimonials, partner logos, press quotes or statistics. Numbers must come from the API. Seed data must be clearly labelled "Demo data".
- Do not guess HeroUI APIs. Before using any component, look it up with the HeroUI MCP server (see 1.3) or the docs. If a component does not exist, build a small one from HeroUI primitives and Tailwind tokens.
- Work in the phases in section 9, one phase per prompt. After each phase: run the app, check the 6 views in section 8, run tests  .
- After each phase, explain the changes file by file.

### 1. Setup
1.1 Install (Tailwind CSS v4 must already be installed):
```
cd client
npm install @heroui/react @heroui/styles
npm install lucide-react @fontsource-variable/inter @fontsource-variable/space-grotesk
```
1.2 `client/src/index.css` starts with these lines, in this order (HeroUI v3 needs no provider component):
```css
@import "tailwindcss";
@import "@heroui/styles";
```
1.3 Give the agent the docs. Add to `.codex/config.toml` in the repo (or `~/.codex/config.toml`), then restart and run `/mcp`:
```toml
[mcp_servers.heroui-react]
command = "npx"
args = ["-y", "@heroui/react-mcp@latest"]
```
Also read https://heroui.com/react/llms.txt (index), https://heroui.com/react/llms-components.txt and https://heroui.com/react/llms-patterns.txt when unsure.
1.4 Use compound components and HeroUI's BEM class names / CSS variables for theming. Put global overrides in `client/src/styles/theme.css` (imported after HeroUI), never edit `node_modules`.

### 2. Design language
**Personality:** trustworthy first, energetic second. Clear status, visible rules, no guesswork. Reference patterns (inspiration only, never copy layouts, text or assets):
- Luma: calm, focused event discovery with a pleasant, uncluttered feel.
- Meetup: search bar, horizontal filter chips, vertical event cards, bottom navigation on phones, optional floating map button.
- Eventbrite: conversion-focused event cards with key facts upfront; sticky bottom action bar on event details.
- Volunteer tools (Rosterfy, Vome, Golden): profile photo + name on ID, QR/kiosk check-in, shift reminders, participant lists with status, calendar views.

**Brand:** name "CrewUp", tagline "Work the events you love." Logo: text wordmark in Space Grotesk with a small inline SVG mark (two overlapping rounded squares or a QR-like corner motif). Create as a React component `Logo`.

**Colors** (override HeroUI tokens in `theme.css`; convert hex to OKLCH, and keep every foreground/background pair at WCAG AA contrast or better):
| Role | Light | Dark |
| --- | --- | --- |
| Accent (primary) | indigo #4338CA | indigo #818CF8 |
| Highlight (secondary) | amber #F59E0B, dark text on it | amber #FBBF24, dark text |
| Background | #F8FAFC | #020617 |
| Surface | #FFFFFF | #0F172A |
| Success | #15803D | #4ADE80 |
| Warning | #B45309 | #FBBF24 |
| Danger | #B91C1C | #F87171 |
Status colors are never the only signal: always add an icon or a word.

**Type:** Inter Variable for text, Space Grotesk Variable for headings and the wordmark. Scale: 12, 14, 16, 18, 20, 24, 30, 36, 48, 60. Body 16px, line height 1.5. Headings tracking slightly tight.
**Shape and space:** 8px base grid; radius 12px cards, 8px inputs/buttons, full-round for avatars and chips; subtle shadows in light mode, borders (not shadows) in dark mode.
**Icons:** lucide-react only, 20px default, stroke 1.75, always with an accessible name when they carry meaning.
**Graphics (no stock photos of real people, no copyrighted art):**
- Hero and section backgrounds: soft gradient mesh in accent and amber, with a faint dot or grid pattern (CSS/SVG).
- Illustrations: simple inline SVG scenes built from shapes (stage lights, headset, laptop with code, QR card, checklist), saved in `client/src/components/graphics/` and recolored by tokens.
- Event cover when no image: gradient + large category icon. Categories: Gaming, Music, Tech, Hackathon, Concert, College fest, Sports, Other.
- Empty states: small SVG + one sentence + one action.
**Motion:** CSS transitions only (150 to 250 ms), subtle hover lift on cards, skeleton shimmer for loading, fade/slide for dialogs. Respect `prefers-reduced-motion`. No autoplaying or looping animation.

### 3. Dark mode
- Tokens switch with `class="dark"` (or `data-theme="dark"`) on `<html>`. Modes: Light, Dark, System (default System).
- Build `useTheme` hook + `ThemeToggle` (sun/moon/monitor icons, accessible label). Save choice in `localStorage` inside try/catch.
- Add a tiny inline script in `index.html` that sets the class before first paint, to avoid a flash.
- Every screen, graphic, chart, QR card and toast must be checked in both modes. QR codes keep a white background with a dark foreground in both modes so they scan.

### 4. Layouts and navigation
- **Public layout:** sticky top navbar (Logo, Events, How it works, For organizers, FAQ, ThemeToggle, Log in, Sign up button). On phones: hamburger opens a side sheet. Footer on every public page.
- **Volunteer app layout:** phone-first. Bottom tab bar with 4 tabs (Events, My events, Score, Profile) on screens under 768px; left sidebar on larger screens. Top bar shows page title, profile-completion nudge and avatar menu (Profile, Settings, Theme, Log out).
- **Organizer layout:** laptop-first. Collapsible left sidebar (Overview, Events, Create event, Check-in, Settings), top bar with avatar menu. On phones the sidebar becomes a sheet.
- **Auth layout:** two columns on desktop (form + brand panel with illustration and 3 benefit bullets), single column on phone.
- Active nav item is clearly marked and uses `aria-current="page"`. Add a "Skip to content" link as the first focusable element. Use breadcrumbs on detail and settings pages.

### 5. Shared components (build once in `client/src/components/`, reuse everywhere)
`Logo`, `ThemeToggle`, `PageHeader` (title, description, actions), `EventCard`, `EventCardSkeleton`, `CategoryBadge`, `StatusBadge` (applied, accepted, rejected, attended, no-show, cancelled), `PayBadge` (Free / Paid ₹ amount), `CityChip`, `FilterBar`, `EmptyState`, `ErrorState` (with retry), `StatCard`, `ProfileCompletionCard`, `ScoreRing`, `TrustBadge`, `IdCard` (photo, name, role, event, QR, code), `QrScannerDialog`, `ConfirmDialog`, `FormField` (label, hint, error), `PasswordInput` (show/hide), `PhoneInput` (India +91), `DateField`, `ImageUploader` (preview, 2 MB limit, jpg/png), `SkillTags` (multi-select chips), `WordCounter` (bio, 100 words), `Stepper`, `Avatar` with initials fallback, `Toast` helper, `PageSeo` (sets `document.title` and meta description per page).

### 6. Page inventory. Build every page below; mark a page "P1" or "P2" only if time is short.
**P0 = required for submission, P1 = strongly wanted, P2 = nice to have.** "[needs API]" means the UI needs a new endpoint; if not built, show the control disabled with a "Coming soon" badge instead of faking it.

#### 6.1 Public pages
**Landing `/` (P0).** Sections in order:
1. Hero: headline "Work the events you love. Build a record organizers trust." Subhead "CrewUp connects young people with gaming, music, tech and hackathon events. Verified profiles, clear roles, QR check-in." Primary button "Find events", secondary "Post an event". Right side: SVG illustration or layered mock event card + ID card (illustrative, labelled as example).
2. Search strip: city select (Mumbai, Delhi, Bengaluru, Chennai), date, Free/Paid toggle, search button. Submitting goes to `/events` with query params.
3. Category chips linking to filtered events.
4. Upcoming events: 6 real events from the API; skeletons while loading; empty state if none.
5. How it works, 3 steps for volunteers (Create profile, Apply to a role, Check in with your QR) and 3 for organizers (Post event, Pick your crew, Scan and manage).
6. Why CrewUp, 6 feature cards: Verified profiles, Trust score, QR ID cards, Easy check-in, Clear roles and pay, Skills that count. Describe only what is built; anything planned carries a "Coming soon" badge (payouts, chat, geofencing).
7. Trust and safety: 18+ only, profile completion before applying, score rules in plain words (link to FAQ).
8. For organizers call to action band.
9. FAQ accordion (see 6.1 FAQ content).
10. Footer: Logo, short description, links (Events, How it works, For organizers, FAQ, Terms, Privacy, Contact), "Made as a portfolio project" note, copyright year.

**Events `/events` (P0).** Search box, filter bar: type (All / Free / Paid), city (4 cities), date from/to, sort (Soonest, Highest pay). Filters live in the URL; "Clear filters" button; result count; card grid (1 column phone, 2 tablet, 3 desktop); pagination or "Load more"; skeletons, empty and error states. On phones, filters open in a bottom sheet with an "Apply" button.
**Event detail `/events/:id` (P0).** Cover, title, category, organizer name, date and time, venue and city, role name, spots left with a progress bar, pay or perks, description, "What to bring / expectations" section (render only if the data exists), organizer card, safety note. Sticky bottom bar on phones with pay and Apply button. Apply button states: Log in to apply, Complete profile (shows percent), Apply, Applied, Accepted, Full, Closed. Show a confirmation dialog before applying.
**How it works `/how-it-works` (P1).** Two tabs (Volunteers, Organizers), step list with icons, then the trust score table, then FAQ link.
**For organizers `/for-organizers` (P1).** Benefits, workflow, "Create organizer account" button.
**FAQ `/faq` (P1).** Accordion grouped by Volunteers, Organizers, Safety and privacy. Content:
- Who can join? People aged 18 or over. Age is checked from your date of birth.
- Does it cost anything? No, it is free for volunteers.
- Are roles paid? Some are paid and some are free or give perks. Each event page shows which. Automatic payouts are coming soon.
- What is the trust score? A number from 0 to 100 that starts at 70. Attending on time raises it; cancelling late or not showing up lowers it. You can see the reason for every change.
- How does check-in work? Show your QR code or code to the organizer. They scan or type it.
- What if I cannot attend? Cancel as early as you can. Early cancellations cost nothing.
- Why do I need a complete profile to apply? Organizers need to know who is coming.
- What happens to my data? We store only what the app needs. See the privacy page. (Placeholder text.)
- How do organizers get started? Create an organizer account, post an event, accept applicants.
**About / Contact `/contact` (P2).** Short project story and a contact form that only validates and shows a success toast, labelled "Demo form".
**Terms `/terms` and Privacy `/privacy` (P0).** Clean typographic pages with a table of contents. Banner at the top: "Placeholder text for a portfolio project. Not legal advice." Cover acceptance, accounts, age requirement, conduct, trust score, cancellations, data collected (name, mobile, gender, city, date of birth, skills, photo, bio), cookies (login cookie only), deletion, contact.
**404 and Error pages (P0).** Friendly SVG, search link, home button.

#### 6.2 Auth and onboarding
**Login `/login` (P0).** Google button (first), divider, email and password, "Forgot password?", link to sign up. Inline errors; loading state on buttons.
**Register `/register` (P0).** Google button, email, password with strength meter, role choice (Volunteer / Organizer) as large selectable cards.
**Forgot `/forgot-password` and Reset `/reset-password/:token` (P0).** Neutral success message ("If that email exists, we sent a link"). Reset form with strength meter and show/hide.
**Onboarding `/onboarding` (P0).** Stepper in 3 steps: (1) About you: full name, mobile, gender (Male, Female, Non-binary, Prefer not to say), date of birth (18+ check with clear message), city. (2) Optional: skills, photo, bio with 100-word counter. (3) Terms and privacy checkbox with links, then Finish. Mark skills, photo and bio as "Needed to apply". Save progress between steps in component state; validate each step before moving on.

#### 6.3 Volunteer area
**Home / Events `/app/events` (P0).** Same discovery as `/events` inside the app layout, plus the profile-completion nudge at the top when incomplete.
**My events `/app/my-events` (P0).** Tabs: Upcoming, Applied, Past. Each item shows event, role, date, status badge. Accepted events show "Show ID card" button. Cancel button with confirmation dialog.
**ID card `/app/my-events/:id/card` (P0).** Full-screen card: photo or initials, name, role, event, date, large QR, check-in code in big type, "Brightness up" hint text. Works in dark mode with a white QR panel.
**Score `/app/score` (P0).** Score ring (0 to 100) with label, list of score events (date, reason, +/- points, color and icon), short "How scoring works" panel using the rules: attended +3, no-show -20, and others only if implemented. "New" badge until 3 completed events. Appeals are "Coming soon" [needs API].
**Profile `/app/profile` (P0).** Header with avatar, name, city, member since, completion card with percent and checklist of missing items. View mode and Edit mode (same form as onboarding, pre-filled). Email shown read-only. Photo change with preview.
**Settings `/app/settings` (P0 for tabs 1 and 2, others per label).** Tabs:
1. Account (P0): name, mobile, city, gender, DOB (read-only after set), email (read-only), sign-in method (Google or password).
2. Appearance (P0): Light / Dark / System cards with previews.
3. Security (P1): change password for password accounts [needs API]; connected Google account status; log out.
4. Notifications (P2): email toggles for application updates and reminders, disabled with "Coming soon".
5. Privacy (P1): what is shown to organizers (name, photo, skills, score), link to Privacy page, download my data (P2, Coming soon).
6. Danger zone (P1): delete account with typed confirmation [needs API]; otherwise disabled.

#### 6.4 Organizer area
**Overview `/org` (P0).** Stat cards (real counts: events, applicants waiting, spots filled, checked in today), upcoming events list, "Needs attention" list (pending applicants), button "Create event".
**Events `/org/events` (P0).** Table on laptop, cards on phone: title, city, date, spots (filled/headcount bar), status, actions (View, Edit, Applicants).
**Create / edit event `/org/events/new`, `/org/events/:id/edit` (P0).** Stepper: Basics (title, category, description), When and where (date, time, city dropdown of 4 cities, venue), Role and pay (role name, headcount, Free or Paid with amount, perks), Review. Live preview of the EventCard beside the form on desktop. Validation with inline errors.
**Applicants `/org/events/:id/applicants` (P0).** Filters (status), search by name. Table on laptop (photo, name, age, city, skills, score badge, status, Accept/Reject), cards on phone. Row click opens a profile drawer (bio, skills, score history summary). Accept disables when full, with explanation.
**Check-in `/org/events/:id/check-in` (P0).** Big counters (accepted, checked in, remaining). Two input modes: "Scan QR" (opens QrScannerDialog) and "Type code". Result feedback: green success card with the volunteer's name and photo, red error with the reason. Attendee list with search and per-person actions (Check in, Mark no-show, with confirmation). Last 5 scans list.
**Organizer Settings `/org/settings` (P1).** Organization name, description, contact email, logo (P2), appearance tab, sign-out.

### 7. Quality rules (apply to every screen)
- **Responsive:** no horizontal scrolling; test 360, 768, 1280 widths. Tap targets at least 44px. Tables become card lists on phones. Dialogs become bottom sheets on phones.
- **Accessibility:** WCAG AA contrast, visible focus ring, logical tab order, labels on every input, errors linked with `aria-describedby`, `aria-live` for toasts and scan results, alt text for meaningful images, heading levels in order, keyboard-operable everything, QR scanner offers a manual code fallback.
- **States:** every data view has loading (skeleton), empty, error (with retry) and success states. Buttons show a pending state and prevent double submit.
- **Forms:** react-hook-form + zod, same rules as the server; show errors on blur and submit; never lose typed data on error.
- **Performance:** lazy-load route pages, set image width and height, compress uploads, no layout shift.
- **Copy:** short, friendly, plain English; sentence case; no all-caps shouting; dates shown as "Sat, 24 Jan · 6:00 PM IST".
- **Consistency:** one primary button per screen; destructive actions are red and need confirmation; use the shared components from section 5 instead of repeating markup.
- **Security in UI:** never show other users' mobile numbers or emails; hide organizer-only controls from volunteers and vice versa (the server still enforces it).

### 8. Verification after every phase
1. `npm run build` passes with no warnings you cannot explain; no console errors.
2. Check each changed page at **360px light, 360px dark, 768px, 1280px light, 1280px dark** and with keyboard only.
3. Run a Lighthouse accessibility check; fix anything below 90.
4. Run server tests; confirm the full loop (register, onboarding, apply, accept, check-in, score) still works.
5. Save screenshots for the README into `docs/screenshots/` (phone volunteer screens, laptop organizer screens, one dark-mode pair).

### 9. Phases (one per prompt)
- **Phase 1 Foundation:** install HeroUI, remove shadcn, theme tokens, fonts, dark mode, `Logo`, `ThemeToggle`, `PageSeo`, shared components, the four layouts.
- **Phase 2 Public pages:** landing, events list, event detail, FAQ, how it works, for organizers, terms, privacy, 404, error page.
- **Phase 3 Auth and onboarding:** login, register, forgot/reset, onboarding stepper.
- **Phase 4 Volunteer area:** my events, ID card, score, profile, settings.
- **Phase 5 Organizer area:** overview, events, create/edit, applicants, check-in with scanner, settings.
- **Phase 6 Polish:** empty/error states, skeletons, graphics, reduced motion, accessibility pass, performance pass, README screenshots.
